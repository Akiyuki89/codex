> [!definicao]
>
> A **Feirinha** é o aplicativo de encomendas que acompanhou esta trilha. Agora ele vira um projeto completo. A pessoa escolhe entre **cinco mil produtos**, fecha a encomenda no meio da feira, onde o sinal some, e guarda o celular. O resto é problema nosso.

> [!analogia] A mercearia na ilha sem telefone
>
> A ilha tem uma mercearia, e o barco do continente passa **quando o mar deixa**. O dono não para de atender por isso. Ele olha a tabela de preços que tem ali, anota o pedido no caderno e diz “está anotado”. Quando o barco vem, leva as anotações e traz a tabela nova. Às vezes traz também um recado: “só havia três caixas”. Aí ele chama o freguês e pergunta.

```animacao
ilha-sem-telefone-rn
```

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Falta de sinal | A encomenda some quando o aplicativo fecha | Encomenda e carta para o servidor gravadas juntas |
| Resposta perdida | O servidor aceitou, o “ok” não chegou, e o pedido vai de novo | Uma chave por pedido: a segunda vez recebe a mesma resposta |
| Estoque disputado | Duas pessoas compram as últimas três caixas | O servidor decide, e a pessoa já disse o que aceita |
| Morte no meio | O sistema encerra o aplicativo durante o envio | Cada carta é emprestada com prazo de devolução |
| Volume | Cinco mil produtos travam a lista e a sincronização | Páginas de quarenta e só o que mudou |

Quase todas essas ideias já apareceram sozinhas na trilha. O difícil é fazer as cinco **ao mesmo tempo**, sem uma atrapalhar a outra.

## O caminho de uma encomenda

**Do toque à banca**

```fluxo
A pessoa toca em “Fechar encomenda”
O aparelho grava a encomenda e a carta, juntas
A tela já mostra “Guardada no aparelho”
O carteiro tenta entregar, agora ou daqui a três horas
O servidor confirma, propõe uma troca ou recusa
A tela muda sozinha
```

## As pastas

```arvore
feirinha/
├── src/
│   ├── dominio/  # as regras, em TypeScript puro
│   ├── aplicacao/  # encomendar, entregar, atualizar
│   ├── infra/  # SQLite, rede, relógio
│   ├── ui/  # as telas
│   ├── app/  # as rotas do Expo Router
│   ├── contrato.ts  # o que viaja na rede
│   ├── montagem.ts  # encaixa as peças
│   └── tarefa.ts  # segundo plano
├── servidor/  # uma feira de mentira, em Node.js
├── testes/
└── medir/  # antes e depois
```

## Preparar

Testamos com o Node.js 26. Se nunca criou um projeto, comece por [Expo e o primeiro projeto](/conceitos/expo-e-o-primeiro-projeto). Crie as pastas e estes quatro arquivos:

```json package.json
{
  "name": "feirinha-sem-internet",
  "version": "1.0.0",
  "private": true,
  "main": "expo-router/entry",
  "scripts": {
    "servidor": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON servidor/main.ts",
    "web": "expo start --web",
    "tipos": "tsc --noEmit",
    "lint": "eslint . --max-warnings 0",
    "test": "jest",
    "empacotar": "expo export --platform android",
    "conferir": "npm run tipos && npm run lint && npm test && npm run empacotar",
    "empacotar:web": "expo export --platform web --output-dir dist-web",
    "test:web": "npm run empacotar:web && node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON testes/navegador.ts",
    "empacotar:medir": "cp medir/ingenua.tsx src/app/ && expo export --platform web --output-dir dist-medir; rm src/app/ingenua.tsx",
    "medir": "npm run empacotar:medir && node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON medir/navegador.ts"
  },
  "dependencies": {
    "@react-native-community/netinfo": "12.0.1",
    "@shopify/flash-list": "~2.3.2",
    "expo": "~58.1.5",
    "expo-background-task": "~58.0.16",
    "expo-constants": "~58.0.16",
    "expo-crypto": "~58.0.9",
    "expo-linking": "~58.0.18",
    "expo-router": "~58.1.2",
    "expo-sqlite": "~58.0.20",
    "expo-status-bar": "~58.0.6",
    "expo-task-manager": "~58.0.17",
    "react": "19.3.0",
    "react-dom": "19.3.0",
    "react-native": "0.88.2",
    "react-native-safe-area-context": "~5.11.1",
    "react-native-screens": "~4.31.0",
    "react-native-web": "~0.21.4",
    "zod": "^4.6.7"
  },
  "devDependencies": {
    "@react-native/jest-preset": "^0.88.2",
    "@testing-library/react-native": "^14.1.1",
    "@types/jest": "30.0.0",
    "@types/node": "^26.0.0",
    "@types/react": "~19.3.0",
    "eslint": "^9.39.5",
    "eslint-config-expo": "~58.0.4",
    "jest": "~30.5.2",
    "jest-expo": "~58.0.18",
    "playwright": "^1.62.1",
    "test-renderer": "^1.3.4",
    "typescript": "~6.0.3"
  }
}
```

```json app.json
{
  "expo": {
    "name": "Feirinha",
    "slug": "feirinha-sem-internet",
    "version": "1.0.0",
    "scheme": "feirinha",
    "android": { "package": "app.feirinha.semrede" },
    "ios": { "bundleIdentifier": "app.feirinha.semrede" },
    "web": { "output": "single" },
    "plugins": ["expo-router", "expo-sqlite", "expo-background-task"],
    "experiments": { "typedRoutes": true, "reactCompiler": true }
  }
}
```

```json tsconfig.json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "allowImportingTsExtensions": true,
    "types": ["jest", "node"],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

```js metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Só a versão web precisa disto: lá o SQLite é um arquivo WebAssembly, e o navegador exige os dois cabeçalhos.
config.resolver.assetExts.push('wasm');
config.server.enhanceMiddleware = (seguir) => (pedido, resposta, proximo) => {
  resposta.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  resposta.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  seguir(pedido, resposta, proximo);
};

module.exports = config;
```

O `allowImportingTsExtensions` existe por causa do servidor. O Node roda TypeScript direto, mas exige o `.ts` no fim do nome. Como o servidor importa as nossas regras, elas usam essa forma.

## A feira de mentira

O servidor cabe em quatro arquivos pequenos. Dois já dá para escrever:

```ts servidor/feira.ts
const alimentos = [
  'Tomate',
  'Maçã',
  'Pêssego',
  'Queijo',
  'Mandioca',
  'Alface',
  'Mel',
  'Ovos',
  'Banana',
  'Pão',
];
const tipos = ['da serra', 'orgânico', 'miúdo', 'do sítio', 'especial'];
const bancas = ['Zuleide', 'Cida', 'Ademar', 'Lurdes', 'Tião', 'Neusa', 'Jonas', 'Ivone', 'Raul', 'Dalva'];

/** Uma feira inventada e sempre igual: cinco mil produtos em cem bancas. */
export const inventarFeira = (quantos = 5000) =>
  Array.from({ length: quantos }, (_, i) => ({
    id: `p${i}`,
    nome: `${alimentos[i % 10]} ${tipos[Math.floor(i / 10) % 5]}`,
    banca: `Banca ${bancas[Math.floor(i / 50) % 10]} ${Math.floor(i / 500) + 1}`,
    centavos: 200 + ((i * 37) % 3000),
    estoque: (i * 7) % 40,
  }));
```

```ts servidor/main.ts
import { criarBanca } from './banca.ts';
import { inventarFeira } from './feira.ts';
import { criarServidor } from './servidor.ts';

const porta = Number(process.env.PORTA ?? 30480);
const servidor = criarServidor(criarBanca(inventarFeira()), { atraso: Number(process.env.ATRASO ?? 0) });
servidor.listen(porta, '127.0.0.1', () => console.log(`Feira aberta em http://127.0.0.1:${porta}`));
```

Os produtos são inventados por uma conta, e não por sorteio. Assim a feira é igual em todo computador, e os testes também.

Quando todos os arquivos estiverem no lugar, use dois terminais:

```bash
npm install
npm run servidor
npm run web
```

Para ver no celular, o endereço `127.0.0.1` não serve: nele, o celular fala consigo mesmo. Troque-o por `0.0.0.0` no `main.ts`, para o servidor escutar na sua rede, e passe o endereço do computador em `EXPO_PUBLIC_API`.

## Aonde queremos chegar

Medimos esta versão contra outra, escrita do jeito que quase todo mundo começa. Foi no **Chromium**, com a página quatro vezes mais lenta. Não são números de celular:

| Situação | Ingênua | Nossa |
| --- | --- | --- |
| Primeira abertura, com cinco mil produtos para gravar | 6,7 s | 1,2 s |
| Trabalho quando 200 preços mudam | 1.765 ms | 47 ms |
| Trabalho a cada toque no “+” | 37 ms | 20 ms |
| Dados baixados quando 200 preços mudam | 456 KB | 18 KB |

[O artigo de desempenho](/conceitos/feirinha-sem-internet-com-react-native-desempenho) mostra como medir e o que **não** melhorou.

> [!nao] Começar pela tela
>
> A tela fica bonita em um dia, com dados de mentira. Depois entram a fila, o conflito e o aplicativo que morreu no meio, e ela precisa ser refeita. Aqui a tela é a última, e a menor parte.

> [!atencao] Leia na ordem
>
> Cada artigo resolve um perigo e mostra os arquivos inteiros. O aplicativo só abre quando todos estiverem no lugar. Rodamos o projeto em Node, no Jest e no Chromium. Em celular, não.
