> [!definicao]
>
> O **`Animated`** é a biblioteca de animação que **vem com o React Native**. Você cria um **valor animado**, liga esse valor a um estilo e manda: “vá de 0 a 1 em 200 milissegundos”. A tela acompanha, sem renderizar a cada passo.

> [!analogia] O desenho no canto do caderno
>
> Um boneco desenhado no canto de cada folha. Passando as folhas rápido, ele **corre**. Há dois jeitos de fazer. Desenhar cada folha **na hora**, enquanto alguém folheia: se chamarem você para outra coisa, o boneco congela. Ou entregar o **caderno pronto** a um amigo, que só folheia. Você pode ir embora, e o boneco continua correndo.

```animacao
desenho-no-caderno-rn
```

## Aparecer aos poucos

```tsx aparecer.tsx
import { useEffect, type ReactNode } from 'react';
import { Animated, Easing, useAnimatedValue } from 'react-native';

export function Aparecer({ children }: { children: ReactNode }) {
  const passo = useAnimatedValue(0);

  useEffect(() => {
    const animacao = Animated.timing(passo, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animacao.start();
    return () => animacao.stop();
  }, [passo]);

  const subida = passo.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });

  return <Animated.View style={{ opacity: passo, transform: [{ translateY: subida }] }}>{children}</Animated.View>;
}
```

1. **`useAnimatedValue(0)`** cria o valor e o mantém entre os renders.
2. **`Animated.timing`** descreve a viagem: até onde, em quanto tempo e em que ritmo.
3. **`start()`** dá a partida.
4. **`Animated.View`** sabe ler um valor animado. A `View` comum não sabe.
5. **`interpolate`** converte: quando o passo vai de 0 a 1, a subida vai de 12 a 0. Um valor só move duas coisas juntas.

## A linha que faz a diferença

O **`useNativeDriver: true`** é o caderno entregue ao amigo. A animação inteira é descrita e mandada de uma vez para o lado nativo, que a executa sozinho.

Com `false`, é o JavaScript que calcula **cada folha**, 60 vezes por segundo. Se ele estiver ocupado montando uma lista, a animação engasga. Quem são essas partes está em [as threads do aplicativo](/conceitos/as-threads-do-aplicativo-no-react-native).

| Com o driver nativo | |
| --- | --- |
| Pode | `transform`, `opacity`, cores, raio da borda |
| Não pode | `width`, `height`, `margin`, `top`, `flex` |

O que não pode é tudo o que muda o **layout**: mexer na largura de um obriga a recalcular os vizinhos. A saída quase sempre existe. No lugar de `left`, use `translateX`. No lugar de crescer a largura, `scaleX`.

> [!nao] Misturar os dois no mesmo valor
>
> Um valor que já foi para o lado nativo não volta. O erro diz isso, e a cura é usar **dois** valores.

## Uma barra que enche

```tsx barra-de-envio.tsx
import { useEffect } from 'react';
import { Animated, useAnimatedValue, View } from 'react-native';

export function BarraDeEnvio({ parte }: { parte: number }) {
  const cheia = useAnimatedValue(0);

  useEffect(() => {
    Animated.spring(cheia, { toValue: parte, bounciness: 0, useNativeDriver: true }).start();
  }, [cheia, parte]);

  return (
    <View
      accessible
      role="progressbar"
      aria-valuenow={Math.round(parte * 100)}
      style={{ height: 6, backgroundColor: '#ddd', borderRadius: 3, overflow: 'hidden' }}>
      <Animated.View
        style={{ height: 6, backgroundColor: '#2f7d4f', transformOrigin: 'left', transform: [{ scaleX: cheia }] }}
      />
    </View>
  );
}
```

O **`spring`** é uma **mola**: não tem duração, e sim força. Se o destino muda no meio, ela segue dali, com a velocidade que tinha. Por isso, combina com valores que mudam toda hora.

O `transformOrigin: 'left'` faz a barra crescer a partir da esquerda, e não do meio.

## Juntar e repetir

- **`Animated.parallel([...])`**: todas ao mesmo tempo.
- **`Animated.sequence([...])`**: uma depois da outra.
- **`Animated.stagger(60, [...])`**: em fila, com um intervalo. É o efeito de cartões entrando um a um.
- **`Animated.loop(...)`**: sem fim.

```tsx esqueleto.tsx
import { useEffect } from 'react';
import { Animated, useAnimatedValue } from 'react-native';

export function Esqueleto({ altura = 20 }: { altura?: number }) {
  const brilho = useAnimatedValue(0.4);

  useEffect(() => {
    const ida = Animated.timing(brilho, { toValue: 1, duration: 700, useNativeDriver: true });
    const volta = Animated.timing(brilho, { toValue: 0.4, duration: 700, useNativeDriver: true });
    const pulsar = Animated.loop(Animated.sequence([ida, volta]));
    pulsar.start();
    return () => pulsar.stop();
  }, [brilho]);

  return <Animated.View aria-hidden style={{ height: altura, borderRadius: 4, backgroundColor: '#ccc', opacity: brilho }} />;
}
```

O **`stop()`** na limpeza é obrigatório aqui. Um laço esquecido roda para sempre, gastando bateria em uma tela que ninguém vê.

## Animated ou Reanimated

> [!sim] Aparecer, sumir, girar, pulsar
>
> O `Animated` resolve, sem instalar nada.

> [!nao] Seguir o dedo com regras, mudar layout, decidir algo no meio do movimento
>
> Isso é do [Reanimated](/conceitos/reanimated-e-worklets-no-react-native). Aqui, cada decisão teria de voltar ao JavaScript.

O projeto do Expo já vem com o Reanimated. Ainda assim, vale conhecer o `Animated`: muita biblioteca usa, e muito código que você vai encontrar também.

> [!atencao] Ler o valor não é tão direto
>
> `passo.value` não existe: quem sabe o número é o lado nativo. Dá para ouvir com `addListener`, mas aí cada quadro volta ao JavaScript, e você perde o que ganhou. Se precisa decidir pelo valor, é sinal de mudar de ferramenta.
