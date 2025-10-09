import "@/global.css";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { ImageBackground } from "react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { appContext } from "@/src/context";

/**
 * Aplica o mascaramento em um endereço de email para atender a requisitos de privacidade (LGPD).
 * * Mantém o primeiro e o último caractere do nome de usuário e o domínio visíveis,
 * substituindo o meio por asteriscos.
 * * @param {string} email O endereço de email a ser mascarado (ex: "fulano.silva@exemplo.com").
 * @returns {string} O email mascarado (ex: "f***********a@exemplo.com").
 */
function maskEmail(email) {
  if (!email || typeof email !== "string") {
    return ""; // Retorna vazio se o email for inválido ou não for string
  }

  const parts = email.split("@");
  if (parts.length !== 2) {
    return email; // Retorna o original se não tiver um formato de email válido
  }

  const username = parts[0];
  const domain = parts[1];

  if (username.length <= 2) {
    // Para nomes de usuário muito curtos (ex: 'a', 'ab'), mostramos apenas o primeiro caractere
    const maskedUsername = username.charAt(0) + "*".repeat(username.length - 1);
    return maskedUsername + "@" + domain;
  }

  // Mantém o primeiro e o último caractere, mascarando o meio
  const firstChar = username.charAt(0);
  const lastChar = username.charAt(username.length - 1);

  // Calcula o número de caracteres a serem mascarados
  const maskedLength = username.length - 2;
  const maskedPart = "*".repeat(maskedLength);

  const maskedEmail = firstChar + maskedPart + lastChar + "@" + domain;
  return maskedEmail;
}

const image = require("@/assets/login.jpg"); // Caminho relativo da imagem

export default function AvisoCodeScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  const { urls, matricula, setCodigo, getVerificationCode } = appContext();

  /**
   * Wrapper assíncrono para chamar a função de obtenção de código.
   * * @param {string} email O email para o qual o código será solicitado.
   * @returns {Promise<string|null>} O código de 4 dígitos ou null em caso de falha.
   */
  const handleCode = async () => {
    setLoading(true);
    const _code = await getVerificationCode(matricula, urls.getCode);
    setCodigo(_code);
    console.log(_code);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate("EmailCodigo");
    }, 500);
  };

  return (
    <GluestackUIProvider mode='light'>
      <Box className='flex-1 bg-blue-950'>
        <Box className='flex-1 items-center justify-center z-20'>
          <Box className='w-full p-4' style={{ maxWidth: 400 }}>
            <VStack space='md'>
              <Text className='text-white text-xl font-bold text-center'>
                {`Um código de confirmação será enviado para:`}
              </Text>

              <Text className='text-white text-xl font-bold text-center'>
                {`${maskEmail(matricula)}`}
              </Text>

              <Button
                className='w-72 h-16 rounded-full bg-blue-100 self-center mt-8'
                onPress={async () => await handleCode()}
              >
                {!loading ? (
                  <ButtonText className='text-3xl text-blue-950'>OK</ButtonText>
                ) : (
                  <ButtonText className='text-3xl text-blue-950'>
                    <Spinner size='large' color='grey' />
                  </ButtonText>
                )}
              </Button>
            </VStack>
          </Box>
        </Box>
      </Box>
    </GluestackUIProvider>
  );
}
