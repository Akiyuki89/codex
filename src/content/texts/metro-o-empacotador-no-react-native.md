> [!definicao]
>
> O **Metro** é o **empacotador** (*bundler*) do React Native. Ele parte do primeiro arquivo, segue cada `import`, traduz TypeScript e JSX para JavaScript e escreve **um pacote só**, que o celular consegue carregar.

> [!analogia] A mala de viagem bem dobrada
>
> Para viajar, você não leva o guarda-roupa. Olha a lista, pega **o que está nela**, puxa o que cada peça pede (o sapato pede a meia), dobra e fecha **uma mala**. Na viagem seguinte, metade já está dobrada, e só troca o que mudou. O Metro faz a sua mala de código.

```animacao
mala-bem-dobrada-rn
```

## As três etapas

**O que o Metro faz**

```fluxo
Resolver: achar o arquivo de cada import
Transformar: virar JavaScript que o motor entende
Juntar: escrever tudo em ordem, em um arquivo
```

**Resolver.** Para `import { Cartao } from '@/components/cartao'`, ele procura `cartao.tsx`, `cartao.ts`, e assim por diante. Para um pacote, procura em `node_modules`.

**Transformar.** Os tipos somem, o JSX vira chamada de função, e plugins fazem trocas especiais, como os [worklets](/conceitos/reanimated-e-worklets-no-react-native) das animações.

**Juntar.** Cada arquivo ganha um número, e o pacote termina com “comece pelo número tal”.

No projeto novo do Expo, com duas telas, são mais de 1.600 arquivos. Os seus são meia dúzia. O resto são as bibliotecas.

## Um arquivo para cada plataforma

O Metro monta um pacote para o Android e outro para o iPhone. Se achar um final com o nome da plataforma, prefere ele:

```arvore
src/components/
├── seletor-de-data.tsx  # serve para todos
├── seletor-de-data.ios.tsx  # vence no iPhone
└── seletor-de-data.android.tsx  # vence no Android
```

Quem usa escreve só `'./seletor-de-data'`. O código do iPhone nem entra no pacote do Android. Há mais em [código por plataforma](/conceitos/codigo-por-plataforma-no-react-native).

## Imagens e outros arquivos

O Metro separa **código** de **anexos** (*assets*). Uma imagem não é traduzida: ela é copiada, e o `require` devolve um número que a representa.

```tsx logotipo.tsx
<Image source={require('@/assets/images/icon.png')} style={{ width: 96, height: 96 }} />
```

> [!nao] `require(` + variável + `)`
>
> O Metro monta a mala **antes** de o aplicativo rodar. Ele precisa ler o caminho escrito ali. Com `` require(`./frutas/${nome}.png`) ``, ele não tem como saber o que levar. Faça uma lista fixa: `{ morango: require('./morango.png'), uva: require('./uva.png') }`.

## Ajustar

Quase nunca é preciso. O arquivo só existe se você criar:

```bash
npx expo customize metro.config.js
```

O motivo mais comum é um tipo de arquivo que ele não conhece, como um banco de dados que vai junto com o aplicativo:

```js metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('db');

module.exports = config;
```

Parta sempre do `getDefaultConfig` do Expo. Um arquivo escrito do zero perde ajustes de que o Expo Router precisa.

## O cache

Traduzir mil arquivos leva segundos. O Metro **guarda** cada tradução e só refaz quando o arquivo muda. É por isso que a primeira partida demora e as outras não.

Às vezes, a cópia guardada fica velha: você trocou um plugin de tradução ou um pacote, e o erro de antes continua aparecendo. Mande esquecer:

```bash
npx expo start --clear
```

## O erro que todo mundo vê

```text Saída (trecho)
Android Bundling failed 532ms node_modules/expo-router/entry.js (1647 modules)
Unable to resolve "../componentes/sacola" from "src/app/index.tsx"
```

Leia assim: **em** `src/app/index.tsx`, há um `import` de `../componentes/sacola`, e nada foi encontrado ali. As causas, da mais comum à mais rara:

1. O caminho está errado, ou o arquivo tem outra grafia.
2. O pacote não foi instalado. Se o nome não começa com ponto, tente `npx expo install`.
3. O Metro estava ligado quando você instalou. Desligue e ligue.
4. Cache velho. Use `--clear`.

> [!sim] Meça antes de publicar
>
> O que você importa vai na mala. Uma biblioteca de datas pode pesar mais do que todas as suas telas. Veja [como analisar o pacote](/conceitos/analisar-o-pacote-javascript-no-react-native).

> [!atencao] O segredo que não é segredo
>
> Uma variável de ambiente que começa com `EXPO_PUBLIC_` é **escrita dentro do pacote**, em texto puro, na hora de juntar. Ela serve para o endereço da API. Uma [chave secreta](/conceitos/chaves-que-nao-podem-ir-no-aplicativo-no-react-native) ali fica à vista de quem baixar o aplicativo.
