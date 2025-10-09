import "@/global.css";
import { GluestackUIProvider } from "@/components/ui/gluestack-ui-provider";
import { ImageBackground } from "react-native";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Button, ButtonText } from "@/components/ui/button";
import { Input, InputField } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
import { appContext } from "@/src/context";

const image = require("@/assets/login.jpg"); // Caminho relativo da imagem

export default function EmailCodeScreen() {
  const navigation = useNavigation();
  const [_codigo, set_Codigo] = useState(null);
  const [confere, setConfere] = useState(true);
  const [loading, setLoading] = useState(false);
  const { urls, codigo, getVerificationCode, setCodigo, matricula } =
    appContext();

  const handleConfere = () => {
    if (codigo === _codigo) {
      navigation.navigate("Luz");
      return;
    } else {
      setConfere(false);
    }
  };

  /**
   * Wrapper assíncrono para chamar a função de obtenção de código.
   * * @param {string} email O email para o qual o código será solicitado.
   * @returns {Promise<string|null>} O código de 4 dígitos ou null em caso de falha.
   */
  const handleCode = async () => {
    setLoading(true);
    console.log(matricula);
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
              <Text className='text-white text-3xl font-bold text-center'>
                Código
              </Text>
              <Input className='bg-white opacity-35'>
                <InputField
                  value={_codigo}
                  placeholder='Entre com sua matrícula...'
                  className='text-black font-bold text-xl'
                  keyboardType='numeric'
                  onPressIn={() => {
                    set_Codigo(null);
                    setConfere(true);
                  }}
                  onChangeText={(value) => {
                    setConfere(true);
                    set_Codigo(value);
                  }}
                />
              </Input>

              {confere && (
                <Button
                  className='w-72 h-16 rounded-full bg-blue-100 self-center'
                  onPress={async () => {
                    handleConfere();
                  }}
                >
                  <ButtonText className='text-3xl text-blue-950'>
                    acessar
                  </ButtonText>
                </Button>
              )}

              {!confere && (
                <Box>
                  <Text className='text-center text-xl text-red-500'>
                    código inválido
                  </Text>
                  <Button className='w-72 h-16 rounded-full self-center bg-transparent'>
                    <ButtonText
                      className='text-xl text-blue-400 active:text-yellow-300'
                      onPress={async () => {
                        const code = await handleCode();
                      }}
                    >
                      {!loading ? (
                        <ButtonText className='text-xl text-blue-400'>
                          reenviar código
                        </ButtonText>
                      ) : (
                        <ButtonText className='text-xl text-blue-400'>
                          <Spinner size='large' color='grey' />
                        </ButtonText>
                      )}
                    </ButtonText>
                  </Button>
                </Box>
              )}
            </VStack>
          </Box>
        </Box>
      </Box>
    </GluestackUIProvider>
  );
}
