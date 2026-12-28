> [!definicao]
>
> O **tema** é o conjunto de cores do aplicativo. O celular tem um **claro** e um **escuro**, e a pessoa já escolheu um deles. O seu aplicativo deve seguir essa escolha, sem perguntar.

> [!analogia] Os óculos que escurecem ao sol
>
> A lente é clara dentro de casa. Você sai, bate sol, e ela **escurece sozinha**. Ninguém tira um par e põe outro, e a paisagem é a mesma. As telas do aplicativo são a paisagem. Quem muda é a **lente**: a tabela de cores por onde tudo passa.

```animacao
oculos-ao-sol-rn
```

## Ligar

No `app.json`, `"userInterfaceStyle": "automatic"`. O projeto novo já vem assim. Sem isso, o celular escurece e o aplicativo continua claro.

## Uma tabela, dois valores

```ts src/tema/cores.ts
export const temas = {
  light: { fundo: '#f6f4ee', cartao: '#ffffff', texto: '#1c2b22', apagado: '#55605a', marca: '#2f7d4f' },
  dark: { fundo: '#101612', cartao: '#1b241e', texto: '#eef3ef', apagado: '#a5b3aa', marca: '#7ccf9c' },
} as const;

export type Cores = Record<keyof (typeof temas)['light'], string>;
```

Os nomes dizem **para que serve** a cor: `fundo`, `cartao`, `texto`. Um nome como `branco` ficaria mentindo no tema escuro.

O verde da marca também mudou. O escuro `#2f7d4f` some sobre um fundo quase preto, e um tom mais claro mantém o [contraste](/conceitos/acessibilidade-visual).

```ts src/tema/use-cores.ts
import { useColorScheme } from 'react-native';
import { temas, type Cores } from './cores';

export function useCores(): Cores {
  return temas[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
```

A comparação com `'dark'` é de propósito. O hook pode devolver `null`, e nesse caso caímos no claro.

```tsx src/components/cartao.tsx
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useCores } from '@/tema/use-cores';

export function Cartao({ children }: { children: ReactNode }) {
  const cores = useCores();
  return (
    <View testID="cartao" style={[estilos.cartao, { backgroundColor: cores.cartao }]}>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { borderRadius: 12, padding: 16 },
});
```

O que não muda fica no `StyleSheet`. O que depende do tema entra pelo array. Quando o sol se põe e o celular troca de tema, o hook renderiza de novo, e o cartão escurece.

## Deixar escolher

Tem gente que usa o celular escuro e quer ler o seu aplicativo claro. Ofereça **três** opções, e não duas:

```tsx src/components/escolha-de-tema.tsx
import { useState } from 'react';
import { Appearance, Pressable, Text, View } from 'react-native';

const opcoes = [
  { valor: 'auto', nome: 'Igual ao celular' },
  { valor: 'light', nome: 'Claro' },
  { valor: 'dark', nome: 'Escuro' },
] as const;

type Escolha = (typeof opcoes)[number]['valor'];
type Props = { inicial: Escolha; aoEscolher: (escolha: Escolha) => void };

export function EscolhaDeTema({ inicial, aoEscolher }: Props) {
  const [escolha, setEscolha] = useState(inicial);

  const escolher = (nova: Escolha) => {
    setEscolha(nova);
    Appearance.setColorScheme(nova);
    aoEscolher(nova);
  };

  return (
    <View role="radiogroup">
      {opcoes.map(({ valor, nome }) => (
        <Pressable key={valor} role="radio" aria-checked={escolha === valor} onPress={() => escolher(valor)}>
          <Text>{nome}</Text>
        </Pressable>
      ))}
    </View>
  );
}
```

O **`Appearance.setColorScheme`** muda o tema **só do seu aplicativo**. Todo `useColorScheme` percebe na hora, e também o que é do sistema: teclado, caixa de alerta, seletor de data. Com `'auto'`, ele volta a seguir o celular. Nenhum contexto foi necessário.

O `aoEscolher` serve para **guardar** a decisão [no aparelho](/conceitos/asyncstorage-e-mmkv-no-react-native). Na abertura seguinte, leia e aplique antes de soltar a splash. Se não, a pessoa vê um clarão branco às onze da noite.

## Os cantos esquecidos

- [ ] O **fundo atrás da navegação**. Ao trocar de tela, aparece por um instante. O `ThemeProvider` do `expo-router`, com `DarkTheme`, cuida dele.
- [ ] A [barra de status](/conceitos/statusbar-no-react-native), com `style="auto"`.
- [ ] **Sombras**, que não aparecem no escuro. Ali, a profundidade vem de um cartão **mais claro** que o fundo.
- [ ] Logotipo preto em PNG transparente, que some.
- [ ] O ícone e a splash, que têm versão escura no `app.json`.

> [!sim] Cinza muito escuro no lugar do preto
>
> O preto puro com letra branca cansa e deixa rastro ao rolar em telas OLED. Um `#101612` resolve.

> [!nao] Inverter as cores
>
> Trocar cada cor pela oposta estraga a foto do morango e deixa o vermelho de erro azulado. São duas tabelas, pensadas uma a uma.

> [!atencao] O aplicativo montado, e não o Expo Go
>
> No Android, o `userInterfaceStyle` só é obedecido no aplicativo montado se o pacote `expo-system-ui` estiver instalado. Funcionou no Expo Go e não no arquivo final? Comece por aí.
