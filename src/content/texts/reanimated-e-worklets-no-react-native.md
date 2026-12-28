> [!definicao]
>
> O **Reanimated** é a biblioteca de animação mais usada no React Native. A ideia central é o **worklet**: uma função **sua**, em TypeScript, que roda na **thread da interface**, ao lado de quem desenha. Ela pode ler, calcular e decidir **a cada quadro**, sem esperar o React.

> [!analogia] A jogada ensaiada
>
> Durante a partida, o técnico não pode gritar cada passo: até a ordem chegar, a bola já passou. Por isso, ele **ensaia a jogada** antes. Em campo, os jogadores a executam sozinhos e até **mudam no meio**, conforme o adversário. No campo há um **placar** que os dois lados veem. Se algo importante acontece, um jogador **acena** para o banco.

```animacao
jogada-ensaiada-rn
```

## Primeiro, o jeito curto

Do Reanimated 4 em diante, a maior parte das animações não precisa de worklet. São as **transições de CSS**, com os mesmos nomes da web:

```tsx botao-favorito.tsx
import { Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

export function BotaoFavorito({ marcado, aoTocar }: { marcado: boolean; aoTocar: () => void }) {
  return (
    <Pressable role="switch" aria-checked={marcado} aria-label="Favorita" onPress={aoTocar}>
      <Animated.View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: marcado ? '#2f7d4f' : '#ccc',
          transform: [{ scale: marcado ? 1.15 : 1 }],
          transitionProperty: ['backgroundColor', 'transform'],
          transitionDuration: 180,
        }}
      />
    </Pressable>
  );
}
```

O estado muda, o estilo muda, e a `Animated.View` faz o caminho. Se a animação é “de um estado para outro”, pare aqui.

## Quando o valor muda a cada quadro

```tsx botao-que-afunda.tsx
import type { ReactNode } from 'react';
import { Pressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

type Props = { aoTocar: () => void; children: ReactNode };

export function BotaoQueAfunda({ aoTocar, children }: Props) {
  const apertado = useSharedValue(0);

  const estilo = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - apertado.get() * 0.05 }],
    opacity: 1 - apertado.get() * 0.2,
  }));

  return (
    <Pressable
      role="button"
      onPressIn={() => apertado.set(withSpring(1))}
      onPressOut={() => apertado.set(withSpring(0))}
      onPress={aoTocar}>
      <Animated.View style={estilo}>{children}</Animated.View>
    </Pressable>
  );
}
```

- **`useSharedValue`** é o placar: um valor que **os dois lados** leem e escrevem. Mudar não renderiza o componente.
- **`useAnimatedStyle`** recebe um **worklet**. Ele roda de novo, na thread da interface, toda vez que um valor lido ali dentro muda.
- **`withSpring(1)`** não é o número 1. É “vá até 1, como uma mola”. Há também `withTiming`, com duração, e `withDelay`, `withSequence` e `withRepeat`, que se encaixam uns nos outros.

Em muito código você verá `apertado.value`. É o mesmo. O `.get()` e o `.set()` existem por causa do [React Compiler](/conceitos/react-compiler-no-react-native), que não aceita mudar propriedade de um valor de hook.

> [!nao] Ler o valor durante o render
>
> `if (apertado.get() > 0)` no corpo do componente lê uma vez só, e a tela não acompanha. Leia dentro de um worklet.

## O que um worklet enxerga

A função é **copiada** para o outro lado, junto com as variáveis que usa. Daí saem as surpresas:

- Ela recebe uma **foto** das variáveis comuns. Mudar um objeto depois não muda a cópia.
- Uma função **sua**, chamada de dentro dela, também precisa ser worklet. Marque com `'worklet'` na primeira linha.
- `setState`, `router.push` e `fetch` **não existem** lá.

```ts src/elastico.ts
export function elastico(distancia: number, limite: number) {
  'worklet';
  if (Math.abs(distancia) <= limite) return distancia;
  const passou = Math.abs(distancia) - limite;
  return Math.sign(distancia) * (limite + passou / 4);
}
```

É a regra do **elástico**: passou do limite, anda só um quarto. Por ser uma função pura, dá para testar sem celular.

Dentro de `useAnimatedStyle` e dos hooks de gesto, a marca é posta sozinha, por um plugin do Babel. O `babel-preset-expo` já o inclui.

## Acenar para o banco

O cartão saiu da tela, e agora é preciso apagar do estado do React:

```tsx cartao-que-sai.tsx
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export function CartaoQueSai({ texto, aoSair }: { texto: string; aoSair: () => void }) {
  const x = useSharedValue(0);
  const [saindo, setSaindo] = useState(false);
  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const sair = () => {
    setSaindo(true);
    x.set(
      withTiming(-500, { duration: 200 }, (terminou) => {
        if (terminou) scheduleOnRN(aoSair);
      }),
    );
  };

  return (
    <Animated.View style={estilo}>
      <Text>{texto}</Text>
      <Pressable role="button" disabled={saindo} onPress={sair}>
        <Text>Remover</Text>
      </Pressable>
    </Animated.View>
  );
}
```

O terceiro argumento é um worklet, chamado no fim. O **`scheduleOnRN(funcao, ...argumentos)`** pede que a função rode **do lado do React**. Ele substituiu o `runOnJS(funcao)(argumentos)`, que você ainda vai ver.

O `terminou` vem `false` quando outra animação tomou o lugar. Sem conferir, apagaria um cartão que voltou.

> [!sim] Chame pouco
>
> Um aceno no fim é ótimo. Um a cada quadro devolve ao JavaScript o trabalho que você tirou dele.

## Quem pediu menos movimento

O Reanimated já respeita a opção **reduzir movimento** do sistema: `withTiming` e `withSpring` vão direto ao destino. Para trocar a animação por outra mais discreta, use `useReducedMotion()`.

> [!atencao] O worklet também trava
>
> Fora do JavaScript, mas **dentro** de quem desenha. Um laço pesado ali atrasa o próprio quadro e a rolagem junto, o que é pior. Worklet faz conta curta. O trabalho longo vai para [outra thread](/conceitos/trabalho-pesado-fora-da-thread-do-javascript-no-react-native).
