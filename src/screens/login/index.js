import "@/global.css";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { ImageBackground } from "react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Input, InputField } from "@/components/ui/input";
import { useNavigation } from "@react-navigation/native";
import RNFetchBlob from "rn-fetch-blob";
import { useEffect } from "react";
import { appContext } from "@/src/context";
import { Buffer } from "buffer";
import axios from "axios";

const image = require("@/assets/login.jpg");

/**
 * Verifica se um arquivo é um JPEG válido lendo seu cabeçalho (número mágico).
 * @param {string} filePath - O caminho do arquivo a ser verificado.
 * @returns {Promise<boolean>} - Verdadeiro se for um JPG válido, caso contrário, falso.
 */
const isJpgByMagicNumber = async (filePath) => {
  try {
    const magicNumbers = "FFD8FFE0";

    // Lê os primeiros 4 bytes do arquivo em formato hexadecimal
    // A opção 'base64' permite ler os bytes brutos
    const data = await RNFetchBlob.fs.readFile(filePath, "base64");

    if (data.length < 4) {
      // O arquivo é muito pequeno para ser um JPG
      return false;
    }

    // Pega os primeiros 4 bytes e converte para uma string hexadecimal
    const hexString = Buffer.from(data, "base64")
      .toString("hex")
      .substring(0, 8)
      .toUpperCase();

    // Compara com os números mágicos do JPEG
    return hexString === magicNumbers;
  } catch (error) {
    console.error("Erro ao verificar o arquivo:", error);
    return false;
  }
};

export default function LoginScreen() {
  const navigation = useNavigation();
  const {
    setServerPhotoPath,
    matricula,
    setMatricula,
    resetaTudo,
    urls,
    setIsValidJPG,
  } = appContext();

  // Resetar estados e listar imagens do servidor ao montar componente
  useEffect(() => {
    resetaTudo();
  }, []);

  /**
   * Realiza o download de uma imagem do servidor baseado na matrícula.
   * Se a URL da imagem não for encontrada, o processo continua sem erro.
   * @param {string} matricula - Matrícula do usuário
   */
  const downloadImage = async (matricula) => {
    console.log("cliquei");

    if (!matricula) {
      return;
    }

    let _primeiroCaracter = matricula.substring(0, 1);
    let _matricula;

    if (matricula.length <= 6) {
      _matricula = "014" + matricula.padStart(6, "0");
    } else if (_primeiroCaracter === "8") {
      _matricula = "0" + matricula.padStart(6, "0");
    } else {
      _matricula = matricula.padStart(6, "0");
    }

    setMatricula(_matricula);

    const imageUrl = `${urls.cloudstorage}/images/${_matricula}/url`;

    console.log("url", imageUrl);

    try {
      const res = await axios(imageUrl);
      const { url } = res.data;

      const imageRes = await RNFetchBlob.config({
        fileCache: true,
        appendExt: "jpg",
      }).fetch("GET", url);

      const localPath = imageRes.path();

      const isValidJPG = await isJpgByMagicNumber(localPath);

      setIsValidJPG();

      if (isValidJPG) {
        setServerPhotoPath(localPath);
        navigation.navigate("EmailCodigo");
        return;
      }
    } catch (error) {
      // Se o erro for um "404 Not Found", ignora e continua o fluxo.
      if (error.response && error.response.status === 404) {
        navigation.navigate("EmailCodigo");
        return;
      }

      // Se for outro tipo de erro, navega para a tela de erro.
      console.log("Ocorreu um erro ao baixar a imagem:", error.message);
      navigation.navigate("ErrorPhoto");
    }
  };

  return (
    <GluestackUIProvider mode='light'>
      <Box className='flex-1'>
        <ImageBackground
          style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
          source={image}
          resizeMode='cover'
          className='absolute inset-0 z-10'
        />
        <Box className='flex-1 items-center justify-center z-20'>
          <Box className='w-full p-4' style={{ maxWidth: 400 }}>
            <VStack space='md'>
              <Text className='text-blue-950 text-3xl font-bold text-center'>
                Matrícula
              </Text>
              <Input className='bg-white opacity-35'>
                <InputField
                  placeholder='Entre com sua matrícula...'
                  className='text-black font-bold text-xl'
                  keyboardType='email'
                  onChangeText={(value) => {
                    setMatricula(value);
                  }}
                />
              </Input>
              <Button
                className='w-72 h-16 rounded-full bg-blue-100 self-center'
                onPress={async () =>
                  matricula
                    ? navigation.navigate("AvisoCodigo")
                    : console.log("digite uma matricula")
                } //await downloadImage(matricula)
              >
                <ButtonText className='text-3xl text-blue-950'>
                  acessar
                </ButtonText>
              </Button>
            </VStack>
          </Box>
        </Box>
      </Box>
    </GluestackUIProvider>
  );
}
