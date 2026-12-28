> [!definicao]
>
> O **Gesture Handler** reconhece **gestos**: arrastar, beliscar, girar, segurar, tocar duas vezes. O reconhecimento acontece no lado **nativo**, e a sua resposta roda na thread da interface, junto do [Reanimated](/conceitos/reanimated-e-worklets-no-react-native).

> [!analogia] O intérprete de sinais
>
> O dedo na tela só diz “estou aqui, agora aqui, agora ali”. São **pontos soltos**, dezenas por segundo. O intérprete olha as mãos e lhe entrega a **frase**: “está arrastando para baixo, depressa”. Ele espera um instante antes de falar, porque um começo de aceno pode ser **só um ajeitar de cabelo**. E, se percebe que se enganou, avisa: “esqueça”.

```animacao
interprete-de-sinais-rn
```

## Preparar

A biblioteca já vem no projeto do Expo. Falta só pôr o aplicativo inteiro dentro de um `GestureHandlerRootView`, com `flex: 1`, no layout da raiz. Fora dele, o gesto não funciona. Dentro de um [`Modal`](/conceitos/modal-no-react-native) do React Native, no Android, é preciso pôr outro, porque ele é uma janela à parte.

## Um painel que fecha arrastando

```tsx painel-que-arrasta.tsx
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { deveFechar } from '@/deve-fechar';

const ALTURA = 360;
type Props = { aoFechar: () => void; children: ReactNode };

export function PainelQueArrasta({ aoFechar, children }: Props) {
  const y = useSharedValue(0);

  const arrastar = usePanGesture({
    onUpdate: ({ translationY }) => {
      y.set(translationY > 0 ? translationY : translationY / 6);
    },
    onDeactivate: ({ translationY, velocityY, canceled }) => {
      if (!canceled && deveFechar(translationY, velocityY, ALTURA)) {
        y.set(withTiming(ALTURA, { duration: 180 }, (terminou) => {
          if (terminou) scheduleOnRN(aoFechar);
        }));
      } else {
        y.set(withSpring(0, { velocity: velocityY }));
      }
    },
  });

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));

  return (
    <GestureDetector gesture={arrastar}>
      <Animated.View style={[estilos.painel, estilo]}>
        <Pressable role="button" onPress={aoFechar}>
          <Text>Fechar</Text>
        </Pressable>
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

const estilos = StyleSheet.create({
  painel: { height: ALTURA, padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: '#fff' },
});
```

```ts src/deve-fechar.ts
export function deveFechar(distancia: number, velocidade: number, altura: number) {
  'worklet';
  const ondeIriaParar = distancia + velocidade * 0.15;
  return ondeIriaParar > altura * 0.4;
}
```

- **`usePanGesture`** é o gesto de arrastar. Suas funções rodam na thread da interface, sem você marcar nada.
- **`translationY`** é quanto andou **desde o começo** do gesto, e não a posição na tela.
- Para cima, o painel resiste: divide por 6. É o jeito de dizer “daqui não passa” sem travar.
- A resposta ao React sai uma vez só, no fim, com `scheduleOnRN`.

## Decidir pelo embalo

Olhar só a distância irrita. A pessoa dá um **peteleco** curto e rápido para baixo, e o painel volta. O `deveFechar` soma o **embalo**: onde o painel iria parar se continuasse por mais um instante.

E o `withSpring` recebe a **velocidade** do dedo. Sem ela, o painel para por um momento e então volta, e dá para sentir a emenda.

## A vida de um gesto

| Momento | Quando |
| --- | --- |
| `onBegin` | O dedo encostou. Ainda não se sabe se é este gesto |
| `onActivate` | É este mesmo |
| `onUpdate` | A cada movimento |
| `onDeactivate` | Acabou. Confira `canceled` |
| `onFinalize` | Sempre, tendo começado de verdade ou não |

Um visual ligado no `onBegin`, como escurecer o botão, desligue no **`onFinalize`**. Quem desliga no `onDeactivate` deixa o botão escuro quando o gesto não se confirma.

## Os outros gestos

`useTapGesture`, com `numberOfTaps: 2` para o toque duplo. `useLongPressGesture`, para segurar. `usePinchGesture`, para o zoom. `useRotationGesture` e `useFlingGesture`. Para dois ao mesmo tempo, veja [gestos combinados](/conceitos/gestos-combinados-no-react-native).

> [!nao] `Gesture.Pan().onUpdate(...)`
>
> É o jeito da versão 2, e está em quase todo tutorial. Na 3 ele ainda funciona, mas os hooks são o caminho atual.

> [!sim] Para um botão comum, o [Pressable](/conceitos/pressable-e-o-toque-no-react-native)
>
> Ele cuida de acessibilidade, folga do dedo e cancelamento.

## Quando reescrever não vale a pena

Lista que reordena, item que desliza, painel com paradas no meio: há bibliotecas prontas sobre esta, com anos de casos resolvidos. Duas já apareceram em [arrastar e deslizar itens](/conceitos/arrastar-reordenar-e-deslizar-itens-no-react-native). Para o painel, o próprio Expo Router tem o `presentation: 'formSheet'`, que é o do sistema.

> [!atencao] O gesto que ninguém descobre
>
> Nada na tela diz “arraste aqui”. E quem usa leitor de tela, teclado ou um dedo só **não consegue** beliscar. O botão “Fechar” do exemplo não é enfeite: é o caminho principal, e o gesto é o atalho.
