> [!definicao]
>
> O **Skia** é a biblioteca de desenho do Chrome e do Android. O **`@shopify/react-native-skia`** a traz para o React Native: um **`Canvas`**, onde você pinta linhas, curvas, sombras, degradês e efeitos, ponto por ponto.

> [!analogia] A lousa em branco
>
> Montar uma tela com `View` é como arrumar **móveis**: cada peça é uma coisa, com lugar, e dá para pegar. A **lousa** é diferente. Você desenha uma casa, e ali não há porta nem janela: há **giz**. Dá para desenhar **qualquer coisa**, e rápido. Mas, se alguém bate na porta desenhada, nada acontece, e quem não enxerga a lousa não sabe que há uma casa, a não ser que você **conte**.

```animacao
lousa-em-branco-rn
```

## O primeiro desenho

```bash
npx expo install @shopify/react-native-skia
```

As vendas da semana da Dona Cida, em uma curva. Primeiro a conta, que não depende de desenho nenhum:

```ts src/pontos.ts
export type Ponto = { x: number; y: number };

export function pontos(valores: number[], largura: number, altura: number, margem = 8): Ponto[] {
  const maior = Math.max(...valores, 1);
  const passo = valores.length > 1 ? (largura - margem * 2) / (valores.length - 1) : 0;
  return valores.map((valor, i) => ({
    x: margem + i * passo,
    y: altura - margem - (valor / maior) * (altura - margem * 2),
  }));
}
```

Na lousa, o **zero** fica em cima, à esquerda, e o `y` cresce **para baixo**. Por isso a subtração: valor alto, `y` pequeno.

```tsx curva-de-vendas.tsx
import { Canvas, Circle, LinearGradient, Path, Skia, vec } from '@shopify/react-native-skia';
import { useMemo } from 'react';
import { View } from 'react-native';
import { pontos } from '@/pontos';

const LARGURA = 320;
const ALTURA = 160;

export function CurvaDeVendas({ valores, resumo }: { valores: number[]; resumo: string }) {
  const { linha, area, marcas } = useMemo(() => {
    const marcas = pontos(valores, LARGURA, ALTURA);
    const caneta = Skia.PathBuilder.Make();
    marcas.forEach(({ x, y }, i) => (i === 0 ? caneta.moveTo(x, y) : caneta.lineTo(x, y)));
    const linha = caneta.build();

    const primeiro = marcas[0];
    const ultimo = marcas.at(-1);
    if (primeiro && ultimo) caneta.lineTo(ultimo.x, ALTURA).lineTo(primeiro.x, ALTURA).close();
    return { linha, area: caneta.build(), marcas };
  }, [valores]);

  return (
    <View accessible role="img" aria-label={resumo}>
      <Canvas style={{ width: LARGURA, height: ALTURA }}>
        <Path path={area}>
          <LinearGradient start={vec(0, 0)} end={vec(0, ALTURA)} colors={['#2f7d4f66', '#2f7d4f00']} />
        </Path>
        <Path path={linha} style="stroke" strokeWidth={3} strokeJoin="round" color="#2f7d4f" />
        {marcas.map(({ x, y }) => (
          <Circle key={x} cx={x} cy={y} r={4} color="#2f7d4f" />
        ))}
      </Canvas>
    </View>
  );
}
```

- **`Skia.PathBuilder`** é a caneta: `moveTo` levanta e muda de lugar, `lineTo` risca, `build` entrega o caminho.
- Quem vem **depois** pinta **por cima**. Primeiro a área, depois a linha, por fim os círculos.
- O `LinearGradient` é **filho** da forma: ele diz com que tinta pintar.
- O caminho é refeito só quando os `valores` mudam. Montar um a cada render é desperdício.

## Seguir o dedo

Um valor compartilhado vai **direto** na propriedade, sem `useAnimatedStyle`:

```tsx regua-do-dedo.tsx
import { Canvas, Circle, Line } from '@shopify/react-native-skia';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { View } from 'react-native';
import type { Ponto } from '@/pontos';

type Props = { marcas: Ponto[]; largura: number; altura: number };

export function ReguaDoDedo({ marcas, largura, altura }: Props) {
  const dedo = useSharedValue(0);

  const arrastar = usePanGesture({
    minDistance: 0,
    onUpdate: ({ x }) => {
      dedo.set(x);
    },
  });

  const perto = useDerivedValue(() =>
    marcas.reduce((a, b) => (Math.abs(b.x - dedo.get()) < Math.abs(a.x - dedo.get()) ? b : a), marcas[0] ?? { x: 0, y: 0 }),
  );
  const topo = useDerivedValue(() => ({ x: perto.get().x, y: 0 }));
  const base = useDerivedValue(() => ({ x: perto.get().x, y: altura }));

  return (
    <GestureDetector gesture={arrastar}>
      <View>
        <Canvas style={{ width: largura, height: altura }}>
          <Line p1={topo} p2={base} color="#0003" strokeWidth={1} />
          <Circle c={perto} r={7} color="#1d4d31" />
        </Canvas>
      </View>
    </GestureDetector>
  );
}
```

O círculo **gruda** no dia mais próximo, no mesmo quadro do dedo, sem renderizar nada no React.

## O que só ele faz

- **Desfoque e máscara** em qualquer forma, e não só em um retângulo.
- **Shaders**: um programinha que roda na placa de vídeo e calcula a cor de **cada ponto**. Água, papel, brilho que segue a inclinação do celular.
- **Milhares de formas** iguais, com o `Atlas`, em uma chamada só.
- **Guardar o desenho** como imagem, com `makeImageSnapshotAsync()`. É assim que se salva uma assinatura feita com o dedo na retirada.

## O que você perde

**Acessibilidade.** Para o leitor de tela, o `Canvas` é um buraco. Por isso o `role="img"` e o resumo: “Vendas da semana: sábado foi o melhor dia, com 42 pedidos”. Um gráfico importante leva também uma **tabela** ou uma lista com os números.

**Toque e texto.** Não há `onPress` em um círculo: você calcula onde o dedo caiu. Texto precisa da fonte carregada e não quebra linha sozinho.

**Tamanho.** A biblioteca acrescenta alguns megabytes ao aplicativo. Meça em [tamanho do aplicativo](/conceitos/tamanho-do-aplicativo-no-react-native).

> [!sim] Gráfico com interação, editor de foto, assinatura, efeito de marca
>
> É para isso.

> [!nao] Um ícone, um degradê, uma sombra
>
> `react-native-svg`, `expo-linear-gradient` e `boxShadow` resolvem com menos.

> [!sim] Uma biblioteca de gráficos por cima
>
> A `victory-native` usa o Skia por baixo e já traz eixos, legendas e toque. Comece por ela.

> [!atencao] Só pinte o que mudou
>
> Um `Canvas` animado repinta **inteiro** a cada quadro. Um gráfico parado com um ponto que se move fica melhor em dois, um sobre o outro: o de baixo não repinta. E lembre de cada desenho em um aparelho barato, com a tela no sol.
