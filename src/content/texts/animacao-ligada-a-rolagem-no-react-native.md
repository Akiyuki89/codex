> [!definicao]
>
> Na **animação ligada à rolagem**, o tempo não manda: quem manda é o **dedo**. A posição da rolagem é um número, e o efeito é uma **conta** sobre ele. Rolou de volta, a animação volta.

> [!analogia] A persiana e a cordinha
>
> Você puxa a cordinha, e a persiana sobe **junto com a sua mão**. Parou, ela para. Voltou, ela desce. Não há botão nem tempo de espera. Um palmo de corda pode levantar **dois** palmos de persiana, ou meio: isso é a **proporção**. E, chegando no alto, dá para continuar puxando, mas ela **não sai da janela**.

```animacao
persiana-e-cordinha-rn
```

## O cabeçalho que encolhe

```tsx barraca-com-capa.tsx
import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedRef,
  useAnimatedStyle,
  useScrollOffset,
} from 'react-native-reanimated';

const ALTA = 220;
const BAIXA = 90;
const CAMINHO = ALTA - BAIXA;

type Props = { nome: string; foto: string; children: ReactNode };

export function BarracaComCapa({ nome, foto, children }: Props) {
  const rolagem = useAnimatedRef<Animated.ScrollView>();
  const y = useScrollOffset(rolagem);

  const capa = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(y.get(), [0, CAMINHO], [0, -CAMINHO], Extrapolation.CLAMP) }],
  }));

  const imagem = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [0, CAMINHO], [1, 0.2], Extrapolation.CLAMP),
    transform: [
      { translateY: interpolate(y.get(), [0, CAMINHO], [0, CAMINHO / 2], Extrapolation.CLAMP) },
      { scale: interpolate(y.get(), [-150, 0], [1.6, 1], Extrapolation.CLAMP) },
    ],
  }));

  return (
    <>
      <Animated.ScrollView ref={rolagem} contentContainerStyle={{ paddingTop: ALTA }}>
        {children}
      </Animated.ScrollView>
      <Animated.View style={[estilos.capa, capa]}>
        <Animated.Image source={{ uri: foto }} style={[StyleSheet.absoluteFill, imagem]} />
        <Text role="heading" style={estilos.nome}>
          {nome}
        </Text>
      </Animated.View>
    </>
  );
}

const estilos = StyleSheet.create({
  capa: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: ALTA,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    pointerEvents: 'none',
    backgroundColor: '#1d4d31',
  },
  nome: { color: '#fff', fontSize: 24, padding: 16 },
});
```

- **`useScrollOffset`** é a cordinha: um valor que segue a rolagem, na thread da interface.
- **`interpolate`** é a proporção. “Quando `y` vai de 0 a 130, suba de 0 a -130.”
- **`Extrapolation.CLAMP`** é a janela. Sem ele, a conta continua além das pontas, e a capa vai embora da tela.
- A foto sobe pela **metade**. Ficando para trás, ela parece mais longe: é o *parallax*.
- Puxando para baixo no iPhone, o `y` fica **negativo**. O `scale` aproveita, e a foto cresce em vez de abrir um buraco.

## A armadilha da altura

A tentação é animar o `height` de 220 para 90. Funciona e **engasga**: cada quadro recalcula o layout da tela inteira. Aqui a altura nunca muda. A capa **sobe** para fora, com `transform`, e o conteúdo começa mais embaixo por causa do `paddingTop`.

## Esconder ao descer, mostrar ao subir

Aqui importa a **direção**, e não o lugar. O `useAnimatedScrollHandler` recebe o evento e deixa guardar o anterior:

```tsx src/use-barra-que-some.ts
import { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

export function useBarraQueSome(altura: number) {
  const escondida = useSharedValue(0);

  const aoRolar = useAnimatedScrollHandler<{ antes: number }>({
    onBeginDrag: ({ contentOffset }, contexto) => {
      contexto.antes = contentOffset.y;
    },
    onScroll: ({ contentOffset }, contexto) => {
      const andou = contentOffset.y - (contexto.antes ?? 0);
      if (contentOffset.y <= 0) escondida.set(withTiming(0));
      else if (Math.abs(andou) > 12) {
        escondida.set(withTiming(andou > 0 ? 1 : 0));
        contexto.antes = contentOffset.y;
      }
    },
  });

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateY: escondida.get() * altura }] }));
  return { aoRolar, estilo };
}
```

O **12** é a folga. Sem ela, um dedo trêmulo faz a barra piscar. Ligue em `<Animated.ScrollView onScroll={aoRolar}>`.

## Avisar o React na virada

Trocar o título do cabeçalho quando o nome some da tela pede `setState`. Uma vez só, e não a cada quadro:

```tsx src/use-passou-de.ts
import { useState } from 'react';
import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export function usePassouDe(y: SharedValue<number>, limite: number) {
  const [passou, setPassou] = useState(false);

  useAnimatedReaction(
    () => y.get() > limite,
    (agora, antes) => {
      if (agora !== antes) scheduleOnRN(setPassou, agora);
    },
  );
  return passou;
}
```

A comparação roda a cada quadro, no lugar certo. O aviso sai só quando o **sim** vira **não**.

> [!nao] `onScroll` com `setState`
>
> É o jeito antigo. Renderiza a tela dezenas de vezes por segundo, sempre um quadro atrás do dedo.

> [!sim] Com listas
>
> `Animated.FlatList` aceita os mesmos. Na [FlashList](/conceitos/flashlist-no-react-native), use `Animated.createAnimatedComponent`.

> [!atencao] Um efeito por tela
>
> Capa que encolhe, foto em parallax, cartões girando e botão que some, tudo junto, dão enjoo e escondem o conteúdo. Respeite `useReducedMotion()`: deixe a capa subir e desligue a foto. E teste com a letra do sistema no máximo, quando o nome ocupa três linhas.
