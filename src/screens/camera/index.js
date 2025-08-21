import "react-native-reanimated";
import "@/global.css";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { Alert, StyleSheet, ImageBackground } from "react-native";
import { useEffect, useState, useRef, useCallback } from "react";
import {
  Camera,
  useCameraDevice,
  useFrameProcessor,
} from "react-native-vision-camera";
import { useFaceDetector } from "react-native-vision-camera-face-detector";
import { Worklets } from "react-native-worklets-core";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { Spinner } from "@/components/ui/spinner";
import colors from "tailwindcss/colors";
import { appContext } from "@/src/context";
import { useNavigation } from "@react-navigation/native";
import RNFetchBlob from "rn-fetch-blob";
import ImageResizer from "react-native-image-resizer";

const image = require("../../../assets/fundo3.png"); // Caminho relativo para a imagem

/**
 * Verifica se o rosto está olhando para frente com ambos os olhos abertos.
 *
 * @param {object} rosto - Dados de detecção do rosto
 * @param {number} rosto.pitchAngle - Inclinação vertical
 * @param {number} rosto.rollAngle - Inclinação lateral
 * @param {number} rosto.yawAngle - Rotação esquerda/direita
 * @param {number} rosto.leftEyeOpenProbability - Probabilidade do olho esquerdo estar aberto
 * @param {number} rosto.rightEyeOpenProbability - Probabilidade do olho direito estar aberto
 * @returns {boolean} true se o rosto estiver olhando para frente e olhos abertos
 */
function estaOlhandoParaFrente(rosto) {
  const LIMITE_PITCH = 3;
  const LIMITE_ROLL = 10;
  const LIMITE_YAW = 10;
  const PROBABILIDADE_OLHO_ABERTO = 0.95;

  const {
    pitchAngle,
    rollAngle,
    yawAngle,
    leftEyeOpenProbability,
    rightEyeOpenProbability,
  } = rosto;

  const angulosValidos =
    Math.abs(pitchAngle) <= LIMITE_PITCH &&
    Math.abs(rollAngle) <= LIMITE_ROLL &&
    Math.abs(yawAngle) <= LIMITE_YAW;

  const olhosAbertos =
    leftEyeOpenProbability >= PROBABILIDADE_OLHO_ABERTO &&
    rightEyeOpenProbability >= PROBABILIDADE_OLHO_ABERTO;

  return angulosValidos && olhosAbertos;
}

/**
 * Redimensiona e faz o upload de uma imagem para o servidor.
 * @param {string} matricula - O ID do usuário para nomear o arquivo.
 * @param {string} imagePath - O caminho local da imagem original.
 */
const uploadResizedImageWithRNFetchBlob = async (matricula, imagePath) => {
  const uploadUrl =
    "https://frmas-localstorage-api-958161977853.us-central1.run.app/images/upload";

  try {
    // Redimensiona a imagem usando o ImageResizer
    const { uri: resizedUri } = await ImageResizer.createResizedImage(
      imagePath.replace("file://", ""),
      224, // largura
      224, // altura
      "JPEG",
      80, // qualidade (0-100)
      0 // rotação (0)
    );

    const res = await RNFetchBlob.fetch(
      "POST",
      uploadUrl,
      {
        "Content-Type": "multipart/form-data",
      },
      [
        { name: "id", data: matricula },
        {
          name: "file",
          filename: `${matricula}.jpg`,
          type: "image/jpeg",
          data: RNFetchBlob.wrap(resizedUri), // Usa a URI da imagem redimensionada
        },
      ]
    );

    const data = JSON.parse(res.data);
    console.log("Upload bem-sucedido!", data);
    return data;
  } catch (error) {
    console.log("Erro no upload da imagem:", error);
    throw error;
  }
};

export default function CameraScreen() {
  const faceDetectionOptions = useRef({
    landmarkMode: "all",
    classificationMode: "all",
  }).current;

  const device = useCameraDevice("front");
  const { detectFaces } = useFaceDetector(faceDetectionOptions);
  const [detectedFaces, setDetectedFaces] = useState([]);
  const [hasPermission, setHasPermission] = useState(false);
  const [isGazing, setIsGazing] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false); // Novo estado para processamento
  const [isCameraReady, setIsCameraReady] = useState(false);

  const { setServerPhotoPath, matricula, setMatriculaFormatada } = appContext();
  const camera = useRef(null);
  const navigation = useNavigation();

  // Solicita permissão da câmera ao montar o componente
  useEffect(() => {
    (async () => {
      const status = await Camera.requestCameraPermission();
      setHasPermission(status === "granted");
      if (status !== "granted") {
        Alert.alert(
          "Permissão necessária",
          "Por favor, permita o acesso à câmera nas configurações do dispositivo"
        );
      }
    })();
  }, []);

  // Use useCallback para a função takePhoto para evitar recriação desnecessária
  const handleTakePhoto = useCallback(async () => {
    if (isProcessing || !isCameraReady) return; // impede erro
    setIsProcessing(true);

    try {
      const photo = await camera.current.takePhoto();
      console.log("📷 Foto capturada:", photo.path);

      // resto do código...
    } catch (error) {
      console.error("Erro ao tirar foto:", error);
      Alert.alert("Erro", "Não foi possível capturar a foto.");
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, isCameraReady]);

  // Dispara a foto quando o usuário estiver olhando para a câmera
  useEffect(() => {
    if (isGazing && !isProcessing) {
      // Verifica o novo estado de processamento
      handleTakePhoto();
    }
  }, [isGazing, isProcessing, handleTakePhoto]);

  // Atualiza estado do olhar do usuário
  const handleDetectedFaces = useCallback(
    Worklets.createRunOnJS((facesJson) => {
      try {
        const faces = JSON.parse(facesJson);
        if (Array.isArray(faces) && faces.length > 0) {
          setIsGazing(estaOlhandoParaFrente(faces[0]));
        }
        setDetectedFaces(faces);
      } catch (error) {
        console.error("Erro ao parsear JSON dos rostos:", error);
      }
    }),
    []
  );

  const frameProcessor = useFrameProcessor(
    (frame) => {
      "worklet";
      const faces = detectFaces(frame);
      handleDetectedFaces(JSON.stringify(faces));
    },
    [handleDetectedFaces]
  );

  if (!device) {
    return (
      <GluestackUIProvider mode='light'>
        <Box className='flex-1 bg-black justify-center items-center'>
          <Text className='text-white text-lg'>
            Nenhuma câmera frontal encontrada
          </Text>
        </Box>
      </GluestackUIProvider>
    );
  }

  if (!hasPermission) {
    return (
      <GluestackUIProvider mode='light'>
        <Box className='flex-1 bg-black justify-center items-center'>
          <Text className='text-white text-lg text-center p-4'>
            Aguardando permissão da câmera... Por favor, conceda a permissão nas
            configurações do aplicativo.
          </Text>
        </Box>
      </GluestackUIProvider>
    );
  }

  return (
    <GluestackUIProvider mode='light'>
      {isProcessing ? ( // Altera o render para o novo estado de processamento
        <Box className='flex-1 bg-black justify-center items-center'>
          <Spinner size='large' className='text-green-50' />
        </Box>
      ) : (
        <Box className='flex-1'>
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={!isProcessing} // Mantém a câmera ativa durante o processamento
            frameProcessor={frameProcessor}
            frameProcessorFps={5}
            orientation='portrait'
            photo={true}
            ref={camera}
            zoom={device.maxZoom}
            onInitialized={() => {
              console.log("📸 Camera pronta!");
              setIsCameraReady(true);
            }}
          />
          <ImageBackground
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
            source={image}
            resizeMode='cover'
            className='absolute inset-0 z-10'
          />
          <Box className='absolute bottom-20 w-full bg-blue-500 p-4 items-center z-20'>
            <Text className='text-white text-3xl'>
              {isGazing ? "Olhando para a câmera" : "Olhe para a câmera"}
            </Text>
          </Box>
        </Box>
      )}
    </GluestackUIProvider>
  );
}
