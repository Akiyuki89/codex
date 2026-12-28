> [!definicao]
>
> **Unistyles** é uma biblioteca com um `StyleSheet` no lugar do original. A escrita é a mesma, com poderes a mais: o estilo **conhece o tema**, a largura da tela e as bordas do sistema, e se refaz sozinho quando algo muda.

> [!analogia] A mesa de luz do teatro
>
> A cena passa do dia para a noite. Ninguém sobe ao palco para trocar a roupa de cada ator: o técnico **move uma alavanca**, e a luz muda em todos ao mesmo tempo. A peça nem para. Com um hook de tema, cada ator é avisado, sai, se troca e volta. O Unistyles é a mesa de luz.

```animacao
mesa-de-luz-rn
```

## O problema que ele resolve

No [jeito comum](/conceitos/tema-claro-e-escuro-no-react-native), cada componente chama um hook e mistura a cor no array de estilos. Funciona bem. Há dois incômodos:

- O estilo fica **partido**: metade no `StyleSheet`, metade dentro do componente.
- Trocar de tema **renderiza** todo mundo que usa cor, que é a tela inteira.

## Preparar

Ele tem [código nativo](/conceitos/expo-go-e-development-build), e por isso precisa de um development build:

```bash
npx expo install react-native-unistyles react-native-nitro-modules
```

```js metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const { withUnistylesConfig } = require('react-native-unistyles/metro');

module.exports = withUnistylesConfig(getDefaultConfig(__dirname));
```

Os temas são registrados **antes** de qualquer tela existir:

```ts unistyles.ts
import { StyleSheet } from 'react-native-unistyles';

const claro = { cor: { fundo: '#f6f4ee', cartao: '#ffffff', texto: '#1c2b22', acao: '#2f7d4f' }, espaco: { m: 8, g: 16 } };
const escuro: typeof claro = {
  cor: { fundo: '#101612', cartao: '#1b241e', texto: '#eef3ef', acao: '#7ccf9c' },
  espaco: claro.espaco,
};

const temas = { light: claro, dark: escuro };
const larguras = { estreita: 0, larga: 700 };

declare module 'react-native-unistyles' {
  export interface UnistylesThemes extends Record<keyof typeof temas, typeof claro> {}
  export interface UnistylesBreakpoints {
    estreita: number;
    larga: number;
  }
}

StyleSheet.configure({
  themes: temas,
  breakpoints: larguras,
  settings: { adaptiveThemes: true, nativeBreakpointsMode: 'points' },
});
```

- **`adaptiveThemes`** segue o celular. Para isso, os temas precisam se chamar exatamente `light` e `dark`.
- **`nativeBreakpointsMode: 'points'`** é importante. O padrão mede em **pixels**, e qualquer celular passa de 700 pixels.
- O `declare module` ensina ao TypeScript os nomes do seu tema.

No Expo Router, crie um `index.ts` que importa `expo-router/entry` e depois `./unistyles`, e aponte para ele o `main` do `package.json`.

## Escrever

```tsx botao.tsx
import { Pressable, Text } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import './unistyles';

type Props = { texto: string; aoTocar: () => void; variante?: 'principal' | 'discreto' };

export function Botao({ texto, aoTocar, variante = 'principal' }: Props) {
  const estilo = estilos.useVariants({ variante });

  return (
    <Pressable role="button" onPress={aoTocar} style={estilo.botao}>
      <Text style={estilo.texto}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create((tema) => ({
  botao: {
    borderRadius: 12,
    alignItems: 'center',
    padding: { estreita: tema.espaco.g, larga: tema.espaco.g * 1.5 },
    variants: {
      variante: {
        principal: { backgroundColor: tema.cor.acao },
        discreto: { backgroundColor: 'transparent' },
      },
    },
  },
  texto: {
    variants: {
      variante: {
        principal: { color: tema.cor.fundo },
        discreto: { color: tema.cor.acao },
      },
    },
  },
}));
```

Três coisas que o `StyleSheet` comum não faz:

- **O tema entra por parâmetro.** Nenhum hook no componente.
- **Um valor por largura.** O `padding` é 16 na estreita e 24 a partir de 700 pontos.
- **As variantes moram no estilo.** O componente só diz qual quer.

Há um segundo parâmetro, com dados do aparelho. A borda segura vira uma linha, sem hook:

```tsx tela.tsx
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

export const Tela = ({ children }: { children: ReactNode }) => <View style={estilos.tela}>{children}</View>;

const estilos = StyleSheet.create((tema, aparelho) => ({
  tela: { flex: 1, backgroundColor: tema.cor.fundo, paddingTop: aparelho.insets.top },
}));
```

## Qual ferramenta de estilo?

| | StyleSheet | NativeWind | Unistyles |
| --- | --- | --- | --- |
| Instalar | Nada | Quatro arquivos | Metro e código nativo |
| Expo Go | Sim | Sim | Não |
| Tema | Você monta | `dark:` | No próprio estilo |
| Variantes | Você monta | Você monta | Prontas |
| Quem já sabe | Todos | Quem vem do Tailwind | Quem sabe StyleSheet |

> [!sim] Muitos temas ou troca frequente
>
> Um aplicativo que veste a marca de cada cliente, por exemplo. É onde ele brilha.

> [!nao] Só para ter modo escuro
>
> Para um tema claro e um escuro, um hook de sete linhas resolve sem dependência nativa.

> [!atencao] Não espalhe o estilo
>
> Ele guarda a ligação com o tema **no objeto do estilo**. Um `{ ...estilos.botao, margin: 8 }` embaralha essa ligação: a peça aparece certa e, ao escurecer, pode continuar clara. Em desenvolvimento, ele avisa. Junte sempre com array: `[estilos.botao, outro]`.
