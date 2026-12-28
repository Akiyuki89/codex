> [!definicao]
>
> **NativeWind** é uma biblioteca que leva as classes do [Tailwind](/tecnologias/tailwindcss) ao React Native. Você escreve `className="p-4 rounded-xl"`, e ela transforma isso em um estilo comum, daqueles do [StyleSheet](/conceitos/stylesheet-no-react-native).

> [!analogia] A cartela de adesivos prontos
>
> Para enfeitar o caderno, você pode desenhar cada estrela. Ou comprar uma **cartela**: estrela pequena, média, grande, azul. Destacou, colou. Fica rápido, e os cadernos da turma combinam, porque **os tamanhos da cartela são os mesmos**. O preço é decorar a cartela, e um caderno com quarenta adesivos na capa fica difícil de ler.

```animacao
cartela-de-adesivos-rn
```

## Instalar

São quatro arquivos. Na versão 4, a estável, com o Tailwind 3:

```bash
npx expo install nativewind react-native-reanimated react-native-worklets react-native-safe-area-context
npm install --save-dev tailwindcss@3
```

```js tailwind.config.js
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: { extend: { colors: { marca: '#2f7d4f' } } },
};
```

```js babel.config.js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
```

```js metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

module.exports = withNativeWind(getDefaultConfig(__dirname), { input: './global.css' });
```

```css global.css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

Importe o `global.css` uma vez, no `src/app/_layout.tsx`. Para o TypeScript aceitar `className`, é preciso este arquivo de tipos. O NativeWind o cria sozinho quando o projeto roda pela primeira vez:

```ts nativewind-env.d.ts
/// <reference types="nativewind/types" />
```

Agora, `npx expo start --clear`. Sem limpar a memória do [Metro](/conceitos/metro-o-empacotador-no-react-native), as classes não aparecem, e você caça um erro que não existe.

## Usar

```tsx linha-do-produto.tsx
import { Pressable, Text, View } from 'react-native';

export function LinhaDoProduto({ nome, aoPor }: { nome: string; aoPor: () => void }) {
  return (
    <View testID="linha" className="flex-row items-center gap-3 rounded-2xl bg-white p-4 dark:bg-zinc-900 md:p-8">
      <Text className="flex-1 text-lg font-bold text-zinc-900 dark:text-white">{nome}</Text>
      <Pressable role="button" onPress={aoPor} className="rounded-xl bg-marca px-4 py-3 active:opacity-70">
        <Text className="font-semibold text-white">Pôr na sacola</Text>
      </Pressable>
    </View>
  );
}
```

Quatro coisas vieram de graça:

- **`dark:`** segue o tema do celular.
- **`active:`** vale enquanto o dedo está no botão.
- **`md:`** vale a partir de 768 pontos de largura. No celular o recheio é 16; no tablet, 32.
- **`bg-marca`** saiu da sua configuração, com a cor da feira.

## O que muda em relação à web

| Hábito da web | No celular |
| --- | --- |
| `text-white` no pai pinta os filhos | Ponha a cor no próprio `Text` |
| `grid grid-cols-2` | Não há grid: use `flex-row flex-wrap` |
| `flex` para ligar o flexbox | Já está ligado, e em coluna |
| `hover:` | Não há mouse: use `active:` |
| `h-screen` | Prefira `flex-1` |

## A classe que some

```tsx montada.tsx
import { View } from 'react-native';

const fundos = { ok: 'bg-green-100', erro: 'bg-red-100' } as const;

export const Quebrado = ({ cor }: { cor: string }) => <View className={`bg-${cor}-100`} />;
export const Certo = ({ tom }: { tom: keyof typeof fundos }) => <View className={fundos[tom]} />;
```

O Tailwind **lê os arquivos como texto**, à procura de classes inteiras. Ele nunca encontra `bg-green-100` no primeiro caso, e por isso não a cria. Não há erro nenhum: a caixa só fica sem cor.

## Compensa?

> [!sim] O time já usa Tailwind na web
>
> A cartela é a mesma, e os [tokens](/conceitos/tokens-no-tailwind) também. É a maior vantagem.

> [!sim] Muitas telas, poucas pessoas
>
> Não há nome de estilo para inventar, e você não sai do lugar para ver como a peça é.

> [!nao] Primeira semana no React Native
>
> Aprenda antes o `StyleSheet` e o flexbox. O NativeWind é uma camada por cima, e quando algo falha é preciso saber o que há embaixo.

> [!nao] Vinte classes repetidas em dez telas
>
> O remédio é um [componente](/conceitos/componentes-proprios-e-props-no-react-native), igual a sempre.

> [!atencao] Versão 4 ou 5?
>
> Em dezembro de 2026, a versão 5 está em *release candidate*, usa o Tailwind 4 e troca a configuração em JavaScript por CSS. Para um aplicativo que vai para a loja agora, fique na 4. Um tutorial que fala em `@import "tailwindcss/theme.css"` é da 5: misturar os dois é a causa mais comum de “não funciona”. Se está começando do zero, olhe também o **Uniwind**, que já nasceu com o Tailwind 4.
