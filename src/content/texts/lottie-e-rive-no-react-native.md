> [!definicao]
>
> **Lottie** e **Rive** tocam desenhos animados feitos por **quem desenha**, em um programa próprio. O arquivo guarda as formas e os movimentos, e a biblioteca os redesenha no aparelho. A Lottie **toca**. O Rive **responde**.

> [!analogia] A caixinha de música e a marionete
>
> A **caixinha de música** toca sempre a mesma melodia. Dá para começar, parar e mudar a velocidade, e só. A **marionete** tem fios: você puxa um, ela acena; puxa outro, ela senta. Quem a construiu já decidiu quais são os movimentos e como passar de um para o outro. Você só mexe nos **fios**.

```animacao
caixinha-e-marionete-rn
```

## Lado a lado

| | Lottie | Rive |
| --- | --- | --- |
| Feito em | After Effects, com exportador, e outros | Editor do Rive |
| Arquivo | `.json` ou `.lottie` | `.riv` |
| Reage ao toque e aos dados | Quase nada: você controla o ponto | Sim, com uma máquina de estados |
| Acervo pronto | Enorme | Menor |
| Bom para | “Pedido feito!”, tela vazia | Mascote, botão com vários estados, avaliação |

## Tocar uma Lottie

```bash
npx expo install lottie-react-native
```

```tsx pedido-feito.tsx
import LottieView, { type AnimationObject } from 'lottie-react-native';
import { Text, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

export function PedidoFeito({ animacao, aoTerminar }: { animacao: AnimationObject; aoTerminar: () => void }) {
  const parado = useReducedMotion();

  return (
    <View style={{ alignItems: 'center', gap: 16 }}>
      <View aria-hidden>
        <LottieView
          source={animacao}
          loop={false}
          style={{ width: 160, height: 160 }}
          {...(parado ? { progress: 1 } : { autoPlay: true, onAnimationFinish: aoTerminar })}
        />
      </View>
      <Text role="heading">Pedido feito!</Text>
    </View>
  );
}
```

Quem usa a tela passa o arquivo: `animacao={require('./assets/pedido-feito.json')}`.

- **Dê um tamanho.** Sem `width` e `height`, a animação tem zero pontos e não aparece. É o tropeço mais comum.
- **`loop={false}`** em comemoração. Um confete que não para vira irritação.
- **`progress`** vai de 0 a 1 e escolhe um quadro. Com movimento reduzido, `1` mostra o final, parado.
- O **texto existe fora** do desenho. O que está dentro da animação não é lido por ninguém.

## Ligada a um valor

O `progress` também deixa a animação seguir a sua lógica. No “puxar para atualizar”, a cenoura cresce conforme o dedo desce:

```tsx cenoura-que-cresce.tsx
import LottieView, { type AnimationObject } from 'lottie-react-native';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';

const LottieAnimada = Animated.createAnimatedComponent(LottieView);

export function CenouraQueCresce({ animacao, puxou }: { animacao: AnimationObject; puxou: SharedValue<number> }) {
  const propriedades = useAnimatedProps(() => ({ progress: Math.min(1, Math.max(0, puxou.get() / 120)) }));
  return <LottieAnimada source={animacao} animatedProps={propriedades} style={{ width: 60, height: 60 }} />;
}
```

## Conferir o arquivo

A Lottie não entende **tudo** o que o After Effects faz. Efeitos, sombras e algumas expressões somem ou aparecem diferentes no iPhone e no Android. Combine com quem desenha:

- Mostrar no **aparelho**, e não só na prévia do programa.
- Nada de **imagem** embutida. Um `.json` de 3 MB costuma ser uma foto escondida dentro.
- Fontes convertidas em **formas**.
- Poucas camadas. Cada uma é redesenhada a cada quadro.

## O Rive, com seus fios

O pacote atual é o **`@rive-app/react-native`**, feito sobre os [Nitro Modules](/conceitos/nitro-modules-no-react-native). Ele ainda está em versão `0.x`, tem código nativo e não roda no Expo Go. Este trecho segue a documentação deles:

```tsx mascote.tsx
import { Fit, RiveView, useRiveFile } from '@rive-app/react-native';

export function Mascote({ endereco }: { endereco: string }) {
  const { riveFile } = useRiveFile({ url: endereco });
  if (!riveFile) return null;

  return <RiveView file={riveFile} autoPlay fit={Fit.Contain} style={{ width: 200, height: 200 }} />;
}
```

A **máquina de estados** vem dentro do arquivo: parado, feliz, triste, e como passar de um para outro. O seu código só muda uma entrada, como `nota = 5`, e o mascote sabe o que fazer. Isso tira de você dezenas de condições, e a pessoa de design ajusta sem pedir um build.

Antes de decidir, veja a **licença** do editor: o plano grátis põe uma tela do Rive na abertura da animação.

> [!nao] Uma animação para cada ícone
>
> Um coração que enche são duas linhas de [Reanimated](/conceitos/reanimated-e-worklets-no-react-native).

> [!sim] O desenho é o conteúdo
>
> Boas-vindas, tela vazia, uma conquista. É ali que ele muda o clima.

> [!atencao] Uma tela de espera bonita continua sendo espera
>
> A animação de carregar distrai por uns três segundos. Depois, só chama a atenção para a demora. Antes de encomendar uma, veja se dá para mostrar o conteúdo [mais cedo](/conceitos/tempo-de-abertura-no-react-native). E pause o que saiu da tela: em laço, ela gasta bateria sem ninguém ver.
