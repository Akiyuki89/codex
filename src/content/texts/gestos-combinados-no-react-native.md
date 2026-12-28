> [!definicao]
>
> **Gestos combinados** aparecem quando um mesmo dedo pode significar mais de uma coisa. É preciso dizer a **regra**: os dois valem **juntos**, um tem **preferência**, ou vence **o primeiro**.

> [!analogia] A preferência no cruzamento
>
> Dois carros chegam ao cruzamento. Se vão em sentidos que não se cruzam, passam **os dois**. Se um está na via principal, o outro **espera** até ter certeza de que ele não vem. E, sem placa nenhuma, passa **quem entrou primeiro**, e o outro freia. Sem regra, ou batem, ou ficam os dois parados, um olhando para o outro.

```animacao
preferencia-no-cruzamento-rn
```

## As três regras

| Regra | Hook | Exemplo |
| --- | --- | --- |
| Juntos | `useSimultaneousGestures` | Beliscar e arrastar a foto |
| Com preferência | `useExclusiveGestures` | Toque duplo antes do simples |
| O primeiro vence | `useCompetingGestures` | Arrastar ou segurar |

## Uma foto com zoom

```tsx foto-com-zoom.tsx
import { StyleSheet } from 'react-native';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { clamp, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { folga } from '@/folga';

type Props = { foto: string; descricao: string; largura: number; altura: number; aoTocar: () => void };

export function FotoComZoom({ foto, descricao, largura, altura, aoTocar }: Props) {
  const zoom = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const prender = () => {
    'worklet';
    const limiteX = folga(largura, zoom.get());
    const limiteY = folga(altura, zoom.get());
    x.set(withTiming(clamp(x.get(), -limiteX, limiteX)));
    y.set(withTiming(clamp(y.get(), -limiteY, limiteY)));
  };

  const beliscar = usePinchGesture({
    onUpdate: ({ scaleChange }) => {
      zoom.set(clamp(zoom.get() * scaleChange, 1, 4));
    },
    onDeactivate: prender,
  });

  const arrastar = usePanGesture({
    onUpdate: ({ changeX, changeY }) => {
      x.set(x.get() + changeX);
      y.set(y.get() + changeY);
    },
    onDeactivate: prender,
  });

  const duplo = useTapGesture({
    numberOfTaps: 2,
    onDeactivate: ({ canceled }) => {
      if (canceled) return;
      const novo = zoom.get() > 1 ? 1 : 2.5;
      zoom.set(withTiming(novo));
      x.set(withTiming(0));
      y.set(withTiming(0));
    },
  });

  const simples = useTapGesture({
    onDeactivate: ({ canceled }) => {
      if (!canceled) scheduleOnRN(aoTocar);
    },
  });

  const mover = useSimultaneousGestures(beliscar, arrastar);
  const toques = useExclusiveGestures(duplo, simples);
  const tudo = useSimultaneousGestures(mover, toques);

  const estilo = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: zoom.get() }],
  }));

  return (
    <GestureDetector gesture={tudo}>
      <Animated.View style={[estilos.moldura, { width: largura, height: altura }]}>
        <Animated.Image source={{ uri: foto }} accessible alt={descricao} style={[StyleSheet.absoluteFill, estilo]} />
      </Animated.View>
    </GestureDetector>
  );
}

const estilos = StyleSheet.create({ moldura: { overflow: 'hidden' } });
```

```ts src/folga.ts
export function folga(tamanho: number, zoom: number) {
  'worklet';
  return Math.max(0, (tamanho * (zoom - 1)) / 2);
}
```

- **`scaleChange`** e **`changeX`** são a diferença desde o **último** aviso. Somando aos poucos, um segundo gesto continua de onde o primeiro parou. Com `translationX`, a foto pularia de volta ao começo.
- A ordem no `transform` importa: **primeiro mover, depois ampliar**. Ao contrário, cada ponto do dedo andaria duas vezes e meia.
- O **`prender`** devolve a foto para dentro da moldura. Com zoom 2 em 300 pontos, sobram 150 de cada lado.

## O preço da preferência

No `useExclusiveGestures(duplo, simples)`, o toque **simples** só acontece depois de se ter certeza de que não vem o segundo. É uma espera de mais ou menos um quarto de segundo, e dá para sentir. Se o toque simples é a ação principal da tela, não ponha um duplo por cima.

## Contra a rolagem

Um cartão que desliza para o lado, dentro de uma lista que rola para baixo. Dedo humano não anda reto: quem rola para baixo vai um pouco para o lado, e o cartão rouba o gesto.

```tsx cartao-na-lista.tsx
import { Text } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export function CartaoNaLista({ nome }: { nome: string }) {
  const x = useSharedValue(0);

  const deslizar = usePanGesture({
    activeOffsetX: [-15, 15],
    failOffsetY: [-10, 10],
    onUpdate: ({ translationX }) => {
      x.set(translationX);
    },
    onDeactivate: () => {
      x.set(withSpring(0));
    },
  });

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <GestureDetector gesture={deslizar}>
      <Animated.View style={[{ padding: 16, backgroundColor: '#fff' }, estilo]}>
        <Text>{nome}</Text>
      </Animated.View>
    </GestureDetector>
  );
}
```

- **`activeOffsetX: [-15, 15]`**: só é meu se andar **15 pontos para o lado**.
- **`failOffsetY: [-10, 10]`**: se antes disso andar **10 para cima ou para baixo**, desisto, e a lista rola.

Essas duas linhas resolvem quase toda briga com rolagem.

## Quando os gestos estão em componentes diferentes

Os hooks de combinação servem para gestos do **mesmo** detector. Para um gesto do cartão e outro da tela, a relação vai na configuração: **`requireToFail`** espera o outro desistir, **`simultaneousWith`** aceita junto, e **`block`** faz o outro esperar.

> [!nao] O gesto da borda da tela
>
> Arrastar da esquerda é o **voltar** do iPhone e do Android. Um carrossel encostado na borda briga com ele, e a pessoa fica presa. Deixe uns 20 pontos livres.

> [!atencao] Teste com o polegar
>
> No simulador, o mouse anda reto e clica no pixel. No ônibus, com uma mão, o polegar faz um **arco**. Se der para usar assim, os números estão certos. E beliscar pede duas mãos: ofereça o toque duplo, ou um botão de ampliar.
