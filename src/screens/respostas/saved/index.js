import "react-native-reanimated"; // Mantido para consistência com seu modelo
import "@/global.css"; // Mantido para consistência com seu modelo
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { Text } from "@/components/ui/text";
import { Button, ButtonText } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { VStack } from "@/components/ui/vstack";
import { useNavigation } from "@react-navigation/native";
import { appContext } from "@/src/context";

export default function SavedScreen() {
  const navigation = useNavigation();
  const {
    serverPhotoPath,
    setServerPhotoPath,
    urls,
    matriculFormatada,
    location,
  } = appContext();

  /**
   * Função assíncrona para atualizar dados de localização do usuário.
   * Ela aceita o ID, latitude e longitude como parâmetros separados.
   * * @param {string} id - O identificador único do evento.
   * @param {number} lat - A latitude do evento.
   * @param {number} lng - A longitude do evento.
   * @returns {Promise<object|null>} Retorna os dados de resposta em caso de sucesso ou null em caso de falha.
   */
  async function atualizarDadosUsuario(id, lat, lng) {
    // Constrói o objeto de dados com base nos parâmetros
    const data = {
      id: id,
      lat: lat,
      lng: lng,
    };

    try {
      const response = await axios.post(
        `${urls.sqlserver}/location-data`,
        data,
        {
          // Opcional: Você pode incluir cabeçalhos adicionais aqui, como um token de autorização.
          // headers: {
          //     'Authorization': 'Bearer YOUR_TOKEN_HERE',
          //     'Content-Type': 'application/json'
          // }
        }
      );

      console.log("Dados enviados com sucesso:", response.data);
      return response.data; // Retorna os dados da resposta do servidor
    } catch (error) {
      // Manipula erros da requisição
      if (error.response) {
        // O servidor respondeu com um status de erro (ex: 404, 500)
        console.error(
          "Erro na resposta do servidor:",
          error.response.status,
          error.response.data
        );
      } else if (error.request) {
        // A requisição foi feita, mas não houve resposta
        console.error("Nenhuma resposta recebida do servidor.");
      } else {
        // Algum outro erro aconteceu
        console.error("Erro ao configurar a requisição:", error.message);
      }
      return null; // Retorna nulo em caso de falha
    }
  }

  // --- Exemplo de uso ---
  // É necessário incluir a biblioteca Axios no seu HTML, por exemplo:
  // <script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>

  // Chame a nova função com os atributos separados
  const userId = "user-001";
  const userLat = -23.55052;
  const userLng = -46.633308;

  // Descomente a linha abaixo para testar o envio
  // atualizarDadosUsuario(userId, userLat, userLng);

  const handleOK = async () => {
    const { latitude, longitude } = location;
    await atualizarDadosUsuario(matriculFormatada, latitude, longitude);
    setServerPhotoPath(null);
    navigation.navigate("AvisoBiometria");
  };

  return (
    <GluestackUIProvider mode='light'>
      {/* VStack para centralizar o conteúdo verticalmente e horizontalmente */}
      <VStack className='flex-1 justify-center items-center p-5'>
        <Text
          // Usando classes NativeWind para estilizar o texto
          // text-green-500 para a cor verde (você pode ajustar a tonalidade)
          // text-2xl para o tamanho da fonte (ajuste conforme preferência)
          // font-bold para negrito
          // mb-2 para uma pequena margem inferior entre as duas linhas
          className='text-green-500 text-2xl font-bold mb-2 text-center'
        >
          SUCESSO
        </Text>
        <Text
          // Estilizando a segunda linha
          className='text-green-500 text-xl text-center'
        >
          Foto Localizada
        </Text>
        <Text
          // Estilizando a segunda linha
          className='text-green-500 text-xl text-center'
        >
          Prossiga com seu acesso ao local
        </Text>

        <Image
          // Classes NativeWind para ocupar 100% da largura e altura do seu contêiner pai (o Box)
          className='w-60 h-96'
          source={{
            uri: `file://${serverPhotoPath}`, // Mantido o prefixo 'file://' conforme discutido
          }}
          alt='Imagem capturada' // Melhor descrição para alt
          resizeMode='contain' // Ou 'cover', dependendo de como você quer que a imagem se ajuste
        />

        <Button
          className='h-32 w-32 bg-green-800 rounded-full mt-6'
          onPress={handleOK}
        >
          <ButtonText className='text-2xl text-center'>
            liberar acesso
          </ButtonText>
        </Button>
      </VStack>
    </GluestackUIProvider>
  );
}
