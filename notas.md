# Erro ao instalar o pacote rn-fetch-blob

Unable to resolve "lodash" from "node_modules\rn-fetch-blob\index.js"

Solução:
yarn add lodash

# Gerar o apk android

yarn expo run:android --variant=release

# configuração do .env babel

module.exports = function(api) {
api.cache(true);
return {
presets: ['babel-preset-expo'],
plugins: [
['module:react-native-dotenv', {
'envFile': '.env',
'moduleName': '@env',
'path': '.env',
}],
],
};
};

# Forçar CMake a usar caminhos curtos
