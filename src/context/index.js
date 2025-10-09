// src/context/AppContext.js
import React, { createContext, useState, useContext } from "react";
import useCurrentLocation from "@/src/hooks/location";
import axios from "axios";

/**
 * Envia uma requisição POST para a API e recupera o código de verificação.
 * Retorna APENAS o código de 4 dígitos ou null em caso de falha.
 * * @param {string} email O email do destinatário para quem o código será enviado.
 * @returns {Promise<string|null>} O código de 4 dígitos ou null em caso de falha.
 */
async function getVerificationCode(email, url) {
  // Constrói a URL com o email na query string e codifica o email
  const _url = `${url}?email=${encodeURIComponent(email)}`;

  try {
    // Realiza a requisição POST (o corpo é opcional, pois o email está na query)
    const response = await axios.post(_url);

    // Extrai o 'code' da resposta, conforme a estrutura esperada
    if (response.data && response.data.code) {
      console.log(`[API Sucesso] Código recebido: ${response.data.code}`);
      return response.data.code; // Retorna APENAS o código
    } else {
      console.error(
        "[API Erro] Resposta da API não contém o campo 'code' esperado.",
        response.data
      );
      return null;
    }
  } catch (error) {
    // Trata erros de rede, status HTTP 4xx/5xx, etc.
    console.error(
      "[API Falha] Erro ao consumir a API para obter o código:",
      error.message
    );
    if (error.response) {
      console.error("Detalhes do erro do servidor:", error.response.data);
    }
    return null;
  }
}

/**
 * Contexto global da aplicação.
 * Fornece acesso a estados compartilhados como fotos, matrícula e arquivos.
 * @type {React.Context<Object>}
 */
const AppContext = createContext({});

/**
 * Componente Provedor do AppContext.
 * Envolve componentes que precisam acessar estados globais da aplicação.
 *
 * @param {Object} props - Propriedades do componente.
 * @param {React.ReactNode} props.children - Elementos filhos que terão acesso ao contexto.
 * @returns {JSX.Element} O provedor com os valores do contexto.
 */
export const AppProvider = ({ children }) => {
  /** Caminho local da foto tirada pela câmera */
  const [photoPath, setPhotoPath] = useState(null);

  /** Caminho da foto armazenada no servidor (ex.: passaporte) */
  const [serverPhotoPath, setServerPhotoPath] = useState(null);

  /** Matrícula do usuário */
  const [matricula, setMatricula] = useState(null);

  /** Matrícula formatada para exibição */
  const [matriculFormatada, setMatriculaFormatada] = useState(null);

  const [isValidJPG, setIsValidJPG] = useState();

  const { location, errorMsg, loading } = useCurrentLocation();

  const [codigo, setCodigo] = useState(null);

  const urls = {
    cloudstorage: `https://frams-localstorage-api-399941762283.us-central1.run.app`,
    sqlserver: `https://frams-sqlserver-api-399941762283.us-central1.run.app`,
    getCode:
      "https://comlurbdev.rio.rj.gov.br/extranet/Fotos/fotoRecoginizer/code.php",
  };

  /**
   * Reseta todos os estados do contexto para seus valores iniciais.
   * @returns {void}
   */
  const resetaTudo = () => {
    setPhotoPath(null);
    setServerPhotoPath(null);
    setMatricula(null);
    setMatriculaFormatada(null);
  };

  /**
   * Wrapper assíncrono para chamar a função de obtenção de código.
   * * @param {function} setLoading define o estado de carregamento.
   * @returns {Promise<string|null>} O código de 4 dígitos ou null em caso de falha.
   */
  const handleCode = async (setLoading) => {
    setLoading(true);
    const _code = await getVerificationCode(matricula, urls.getCode);
    setCodigo(_code);
    console.log(_code);
    setTimeout(() => {
      setLoading(false);
      navigation.navigate("EmailCodigo");
    }, 500);
  };

  /** Valores e funções disponíveis no contexto */
  const AppContextValue = {
    photoPath,
    setPhotoPath,
    serverPhotoPath,
    setServerPhotoPath,
    matricula,
    setMatricula,
    matriculFormatada,
    setMatriculaFormatada,
    resetaTudo,
    location,
    urls,
    isValidJPG,
    setIsValidJPG,
    codigo,
    setCodigo,
    getVerificationCode,
  };

  return (
    <AppContext.Provider value={AppContextValue}>
      {children}
    </AppContext.Provider>
  );
};

/**
 * Hook personalizado para consumir o AppContext.
 * Facilita o acesso a estados globais dentro de componentes funcionais.
 *
 * @throws {Error} Lança erro se o hook for usado fora de um AppProvider.
 * @returns {Object} Objeto contendo estados e setters do contexto.
 */
export const appContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("appContext deve ser usado dentro de um AppProvider");
  }
  return context;
};
