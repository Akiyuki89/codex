> [!definicao]
>
> Os **sensores de movimento** medem o que acontece com o aparelho. O **acelerômetro** sente força e inclinação. O **giroscópio** sente giro. O **pedômetro** conta passos. O **`expo-sensors`** entrega esses números várias vezes por segundo.

> [!analogia] O copo d'água no painel
>
> Um copo d'água no painel do carro. Freou, a água vai **para a frente**. Curva à esquerda, vai para a direita. Subindo a ladeira, ela fica **inclinada**, mesmo com o carro parado. Olhando só para a água, dá para contar a viagem. Mas ela também **treme** o tempo todo, com o motor. Quem quer saber da curva precisa ignorar a tremedeira.

```animacao
copo-no-painel-rn
```

## O que cada um responde

| Sensor | Pergunta | Unidade |
| --- | --- | --- |
| `Accelerometer` | Para onde puxa? | *g*: 1 é o peso normal |
| `Gyroscope` | Com que rapidez gira? | radianos por segundo |
| `DeviceMotion` | Em que posição está? | Já combina os outros |
| `Pedometer` | Quantos passos? | Passos |

Com o celular **parado** na mesa, o acelerômetro marca `z` perto de **1**, e não zero. É a gravidade. O tamanho do vetor, `√(x² + y² + z²)`, vale mais ou menos 1 quando não há movimento. É dele que sai a detecção de sacudida.

## Sacudir para avisar um problema

A lógica fica fora do sensor, onde dá para testar com números escritos à mão:

```ts src/sacudida.ts
type Leitura = { x: number; y: number; z: number };

const FORCA = 1.8;
const JANELA_MS = 800;
const DESCANSO_MS = 2000;

export function detectorDeSacudida(aoSacudir: () => void) {
  let golpes: number[] = [];
  let ultimo = -Infinity;

  return ({ x, y, z }: Leitura, agora: number) => {
    if (Math.hypot(x, y, z) < FORCA) return;

    golpes = [...golpes.filter((quando) => agora - quando < JANELA_MS), agora];
    if (golpes.length < 3 || agora - ultimo < DESCANSO_MS) return;

    golpes = [];
    ultimo = agora;
    aoSacudir();
  };
}
```

```tsx src/use-sacudida.ts
import { useFocusEffect } from 'expo-router';
import { Accelerometer } from 'expo-sensors';
import { useCallback } from 'react';
import { detectorDeSacudida } from './sacudida';

export function useSacudida(aoSacudir: () => void) {
  useFocusEffect(
    useCallback(() => {
      const ler = detectorDeSacudida(aoSacudir);
      Accelerometer.setUpdateInterval(100);
      const escuta = Accelerometer.addListener((leitura) => ler(leitura, Date.now()));
      return () => escuta.remove();
    }, [aoSacudir]),
  );
}
```

- **Três golpes** em menos de um segundo: um só é o celular caindo na bolsa.
- O **descanso** evita disparar duas vezes na mesma sacudida.
- **`setUpdateInterval(100)`** pede dez leituras por segundo. É bastante para isso.

## Alisar a tremedeira

```ts src/alisar.ts
export function alisador(peso = 0.2) {
  let valor: number | null = null;
  return (novo: number) => {
    valor = valor === null ? novo : valor + (novo - valor) * peso;
    return valor;
  };
}
```

Cada leitura puxa o valor só **20%** do caminho. Um tremor sozinho quase não aparece, e um movimento de verdade chega em algumas leituras. É um filtro *passa-baixa*. Peso menor alisa mais e **demora** mais: é sempre essa troca.

## Quando o resultado é uma animação

Um cartão que inclina com a mão precisa de 60 leituras por segundo. Mandar isso para um `useState` é renderizar a tela 60 vezes por segundo, e ela engasga. O [Reanimated](/conceitos/reanimated-e-worklets-no-react-native) lê o sensor direto na thread da interface:

```tsx cartao-que-inclina.tsx
import type { ReactNode } from 'react';
import Animated, { SensorType, useAnimatedSensor, useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';

export function CartaoQueInclina({ children }: { children: ReactNode }) {
  const parado = useReducedMotion();
  const { sensor } = useAnimatedSensor(SensorType.ROTATION, { interval: 16 });

  const estilo = useAnimatedStyle(() => {
    if (parado) return {};
    const { pitch, roll } = sensor.get();
    return {
      transform: [
        { perspective: 600 },
        { rotateX: withSpring(`${-pitch * 6}deg`) },
        { rotateY: withSpring(`${roll * 6}deg`) },
      ],
    };
  });

  return <Animated.View style={estilo}>{children}</Animated.View>;
}
```

O `useReducedMotion` respeita quem desligou os movimentos no sistema. Para algumas pessoas, tela que balança dá **enjoo**.

## Contar passos

```tsx src/use-passos.ts
import { Pedometer } from 'expo-sensors';
import { useEffect, useState } from 'react';

export function usePassos() {
  const [passos, setPassos] = useState(0);

  useEffect(() => {
    let escuta: { remove: () => void } | undefined;
    let ligado = true;

    void (async () => {
      if (!(await Pedometer.isAvailableAsync())) return;
      const { granted } = await Pedometer.requestPermissionsAsync();
      if (granted && ligado) escuta = Pedometer.watchStepCount(({ steps }) => setPassos(steps));
    })();

    return () => {
      ligado = false;
      escuta?.remove();
    };
  }, []);

  return passos;
}
```

Conta só com o aplicativo **aberto**. No iPhone, `getStepCountAsync(inicio, fim)` devolve os passos do dia já contados pelo sistema. No Android, isso vem do **Health Connect**, com outra biblioteca.

> [!sim] Confira se existe
>
> `isAvailableAsync()` antes. Celular barato pode não ter giroscópio, e o simulador não tem nada.

> [!nao] Sacudir como único caminho
>
> Quem usa o celular preso em um suporte, ou não move as mãos com força, fica de fora. Ofereça também um botão.

> [!nao] Deixar ligado ao sair
>
> O ouvinte esquecido segue lendo e gastando. Ligue pelo foco da tela.

> [!atencao] Os eixos mudam com o celular deitado
>
> `x` e `y` são do **aparelho**, e não da tela. Ao girar, a esquerda vira cima. O `DeviceMotion` traz a `orientation` para você corrigir. Se nunca vai girar, trave a orientação e esqueça o assunto.
