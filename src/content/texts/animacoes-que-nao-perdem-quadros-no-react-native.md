> [!definicao]
>
> Uma animação é lisa quando **cada quadro** chega no prazo. O caminho seguro é deixar o movimento com a **thread da tela** e mexer só no que é barato: posição, escala, giro e transparência.

> [!analogia] A roda-gigante com motor próprio
>
> Na praça, há dois brinquedos. O carrossel gira porque um funcionário **empurra**. Se alguém o chama, o carrossel para. A roda-gigante tem **motor**: o funcionário aperta o botão, e ela gira sozinha enquanto ele vende ingresso. A animação com motor é a que você quer.

```animacao
roda-gigante-rn
```

## O funcionário que empurra

```tsx src/componentes/barra-empurrada.tsx
import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';

export function BarraEmpurrada({ children }: { children: ReactNode }) {
  const [x, setX] = useState(-100);

  useEffect(() => {
    if (x >= 0) return;
    const pedido = requestAnimationFrame(() => setX((atual) => Math.min(0, atual + 5)));
    return () => cancelAnimationFrame(pedido);
  }, [x]);

  return <View style={{ transform: [{ translateX: x }] }}>{children}</View>;
}
```

Funciona, e é frágil. Cada passo passa por: quadro, estado, React, comparação, lado nativo. Este movimento de 100 pontos fez o React desenhar **21 vezes**. Se o JavaScript estiver ocupado com a resposta da rede, a barra para no meio.

## O motor

```tsx src/componentes/barra-com-motor.tsx
import { useEffect, type ReactNode } from 'react';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export function BarraComMotor({ children }: { children: ReactNode }) {
  const x = useSharedValue(-100);

  useEffect(() => {
    x.set(withTiming(0, { duration: 330, reduceMotion: ReduceMotion.System }));
  }, [x]);

  const estilo = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return <Animated.View style={estilo}>{children}</Animated.View>;
}
```

O React desenhou **uma vez**. O resto acontece na thread da tela. Como o valor compartilhado funciona está em [Reanimated e worklets](/conceitos/reanimated-e-worklets-no-react-native). A mesma ideia, sem biblioteca, está em [Animated](/conceitos/animated-no-react-native), com `useNativeDriver: true`.

O `ReduceMotion.System` respeita quem pediu, no aparelho, para ver menos movimento.

## O que é barato mover

| Propriedade | O que a tela refaz | Custo |
| --- | --- | --- |
| `transform`, `opacity` | Só junta as camadas de novo | Baixo |
| Cores | Pinta de novo a peça | Médio |
| `width`, `height`, `margin`, `padding` | Recalcula a posição da peça **e das vizinhas** | Alto |

Quer que um cartão cresça? Em vez de mudar `width`, use `scale`. A documentação do React Native dá o mesmo conselho para imagens: no iOS, mudar a largura de uma `Image` obriga a recortar o original de novo a cada quadro.

O `scale` tem um efeito colateral: estica também o texto e as bordas. Para movimento rápido, ninguém percebe.

## Na hora de trocar de tela

O engasgo clássico: a tela nova entra deslizando e, no meio, começa a montar uma lista de produtos.

**Duas etapas**

```fluxo
A tela abre com o esqueleto
O movimento termina
A parte pesada é montada
O conteúdo aparece
```

O caminho para adiar está em [adiar o que não é urgente](/conceitos/adiar-o-que-nao-e-urgente-no-react-native). As transições da navegação em pilha já são nativas: elas continuam mesmo com o JavaScript ocupado.

## O toque que demora a acender

O botão deveria escurecer no toque e só escurece depois. O `onPress` começou a trabalhar **antes** de a cor chegar à tela. Deixe um quadro passar:

```tsx src/componentes/botao-que-acende.tsx
import { Pressable, Text } from 'react-native';

export function BotaoQueAcende({ titulo, aoTocar }: { titulo: string; aoTocar: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={() => requestAnimationFrame(aoTocar)}
      style={({ pressed }) => ({ padding: 12, opacity: pressed ? 0.5 : 1 })}
    >
      <Text>{titulo}</Text>
    </Pressable>
  );
}
```

## Conferir

Ligue o Performance Monitor e faça o gesto. A contagem `UI` tem de ficar perto do máximo da tela. A `JS` pode cair **sem estragar** a animação, se ela tiver motor próprio. É o melhor teste: prenda o JavaScript de propósito e veja se o movimento continua.

Não medimos quadros de animação em aparelho. A contagem de desenhos acima veio de teste automatizado.

> [!nao] Ler o valor compartilhado no desenho
>
> Usar `x.get()` direto no corpo do componente faz a thread do JavaScript buscar o valor e não atualiza a tela. Leia dentro de `useAnimatedStyle`.

> [!atencao] Muitas coisas ao mesmo tempo
>
> Animar 40 cartões entrando em fila parece bonito no aparelho novo. No fraco, são 40 estilos calculados por quadro. Anime os que a pessoa vê, e mostre os outros prontos.
