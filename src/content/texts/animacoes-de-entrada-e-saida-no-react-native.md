> [!definicao]
>
> Uma **animação de entrada** toca quando o componente **aparece**. A de **saída** toca quando ele **some**. No Reanimated, são três propriedades da `Animated.View`: **`entering`**, **`exiting`** e **`layout`**, para os que ficaram e mudaram de lugar.

> [!analogia] A cortina do teatro
>
> O ator entra, e a cortina **abre**. Isso é a parte tranquila. Difícil é a saída: a cena acabou, e ele já foi avisado de que pode ir. Se ele **sumir na hora**, o público vê um palco vazio de repente. Alguém precisa **segurar o ator** no palco por mais um segundo, até a cortina fechar. Enquanto isso, os outros já vão se ajeitando.

```animacao
cortina-do-teatro-rn
```

## Por que a saída é difícil

```tsx so-aparece.tsx
{aviso && <Aviso texto={aviso} />}
```

Quando `aviso` vira `null`, o React **remove** o componente na mesma hora. Não sobra nada para animar. O Reanimated resolve segurando a **view nativa** na tela por mais alguns quadros, depois de o React já a ter esquecido.

## As três propriedades

```tsx src/sacola-animada.tsx
import { Pressable, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutLeft, LinearTransition } from 'react-native-reanimated';

type Item = { id: number; nome: string };

export function SacolaAnimada({ itens, aoTirar }: { itens: Item[]; aoTirar: (id: number) => void }) {
  return (
    <Animated.View layout={LinearTransition}>
      {itens.map(({ id, nome }) => (
        <Animated.View
          key={id}
          entering={FadeInDown.duration(200)}
          exiting={FadeOutLeft.duration(160)}
          layout={LinearTransition.springify()}
          style={{ flexDirection: 'row', justifyContent: 'space-between', padding: 12 }}>
          <Text>{nome}</Text>
          <Pressable role="button" aria-label={`Tirar ${nome}`} onPress={() => aoTirar(id)}>
            <Text>Tirar</Text>
          </Pressable>
        </Animated.View>
      ))}
    </Animated.View>
  );
}
```

1. **`exiting`**: o item sai para a esquerda, sumindo.
2. **`layout`**: os de baixo **sobem deslizando** para ocupar o lugar.
3. **`entering`**: um item novo desce até o seu lugar.

Os nomes são combinações: `Fade`, `Slide`, `Zoom`, `Bounce`, `Flip`, com `In` ou `Out`, e a direção. Cada um aceita `.duration()`, `.delay()`, `.springify()` e `.easing()`.

## Três motivos para o `exiting` não tocar

**A chave muda.** Com `key={indice}`, tirar o primeiro item faz o React achar que quem saiu foi o **último**. Some o errado. Use o `id`: está em [chaves e identidade](/conceitos/chaves-e-identidade-dos-itens-no-react-native).

**Quem saiu foi o pai.** Se a `View` comum em volta foi removida, ela leva os filhos junto. O `exiting` toca no componente que **sai**, e não nos que estão dentro.

**A tela inteira foi embora.** A troca de tela tem a sua [própria transição](/conceitos/transicoes-entre-telas-no-react-native).

## A abertura não é uma entrada

Com vinte itens na tela, o `entering` toca **vinte vezes** ao abrir. Quase sempre é demais. O `LayoutAnimationConfig` pula a primeira:

```tsx sem-animar-na-abertura.tsx
import { LayoutAnimationConfig } from 'react-native-reanimated';
import { SacolaAnimada } from '@/sacola-animada';

export function Sacola(props: Parameters<typeof SacolaAnimada>[0]) {
  return (
    <LayoutAnimationConfig skipEntering>
      <SacolaAnimada {...props} />
    </LayoutAnimationConfig>
  );
}
```

Dali em diante, só o que for **acrescentado** anima.

## Em uma lista longa

A `Animated.FlatList` tem uma propriedade para isso, a **`itemLayoutAnimation`**:

```tsx lista-animada.tsx
import { Text } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

export function ListaAnimada({ nomes }: { nomes: string[] }) {
  return (
    <Animated.FlatList
      data={nomes}
      keyExtractor={(nome) => nome}
      itemLayoutAnimation={LinearTransition}
      renderItem={({ item }) => <Text style={{ padding: 12 }}>{item}</Text>}
    />
  );
}
```

Só em lista de **uma coluna**. E cuidado com o `entering` no item: ele toca de novo cada vez que a linha volta à tela na rolagem.

## A sua própria entrada

Quando nenhuma pronta serve, descreva os quadros:

```ts src/carimbo.ts
import { Easing, Keyframe } from 'react-native-reanimated';

export const Carimbo = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 2 }, { rotate: '-12deg' }] },
  70: { opacity: 1, transform: [{ scale: 0.95 }, { rotate: '-6deg' }], easing: Easing.out(Easing.quad) },
  100: { opacity: 1, transform: [{ scale: 1 }, { rotate: '-6deg' }] },
}).duration(260);
```

É o “Pago” batendo no pedido: `entering={Carimbo}`. Todos os quadros precisam citar as **mesmas** propriedades, na mesma ordem.

> [!nao] Animar e pedir confirmação ao mesmo tempo
>
> O item saiu da tela, e o servidor recusou. Ele volta com a animação de entrada, o que parece um item novo. Diga em texto o que houve.

> [!sim] Saída mais rápida que a entrada
>
> Quem mandou embora já decidiu. Uns 150 milissegundos bastam.

> [!atencao] Não use a animação para contar uma novidade
>
> Quem usa leitor de tela não vê nada deslizar, e quem ligou **reduzir movimento** vê a troca direta. Item removido precisa de um anúncio e, se der, de um “Desfazer”.
