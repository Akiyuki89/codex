> [!definicao]
>
> Uma lista **trava** quando montar as linhas demora mais que o prazo do quadro. O remédio é montar **poucas linhas por vez** e fazer com que cada uma seja **barata**.

> [!analogia] O malabarista
>
> Ele mantém no ar vinte bolas? Não. São **cinco**, e parecem muitas porque nunca param. A bola que desce volta a subir. Se alguém jogar cem de uma vez, caem todas. E, se cada bola pesar três quilos, nem cinco ele aguenta. O segredo tem duas partes: **poucas** e **leves**.

```animacao
malabarista-rn
```

## O erro que custa mais

Mostrar 1.000 produtos com `ScrollView` e `map`. Medimos a montagem no Chromium, com linhas de dois textos e uma tela de 640 pontos:

| | Linhas montadas logo após abrir | Tempo | Com processador 6 vezes mais lento |
| --- | --- | --- | --- |
| `ScrollView` com `map` | 1.000 | 32 ms | 283 ms |
| `FlatList` | cerca de 70 | 5 ms | 62 ms |
| `FlashList` | 29 | 8 ms | 61 ms |

O tempo vai do toque até o React entregar a primeira montagem, mediana de sete aberturas. Depois de rolar, a FlatList tinha 138 linhas montadas, e a FlashList continuava com 30: ela **reaproveita** as que saíram. Com o processador lento, as duas empataram no tempo. No celular, onde cada linha vira peças nativas, os números serão outros.

Não há ajuste que salve a primeira linha da tabela. Se a lista pode crescer, troque o componente. Como usar cada uma está em [FlatList](/conceitos/flatlist-no-react-native) e [FlashList](/conceitos/flashlist-no-react-native).

## A linha leve

A linha aparece dezenas de vezes. Um milissegundo a mais nela vira dezenas.

- **Menos caixas.** Três `View` uma dentro da outra só para espaçar podem virar uma, com `gap` e `padding`.
- **Foto do tamanho certo.** Uma miniatura, e não a foto da câmera: veja [imagens no tamanho certo](/conceitos/imagens-no-tamanho-certo-no-react-native).
- **Conta pronta.** Formate preço e data antes, ao receber os dados, e não a cada desenho.
- **Nada que dispare na montagem.** Um `useEffect` com pedido de rede em cada linha vira cinquenta pedidos.

## Altura conhecida

A FlatList precisa saber a posição de cada linha. Sem ajuda, ela **mede** uma por uma. Se todas têm a mesma altura, conte:

```tsx src/telas/produtos.tsx
import { useCallback } from 'react';
import { FlatList, Text, View, type ListRenderItem } from 'react-native';

export type Produto = { id: string; nome: string; preco: string };

const ALTURA = 56;

export function posicaoDaLinha(_: unknown, index: number) {
  return { length: ALTURA, offset: ALTURA * index, index };
}

export function Produtos({ produtos }: { produtos: Produto[] }) {
  const desenhar = useCallback<ListRenderItem<Produto>>(
    ({ item }) => (
      <View style={{ height: ALTURA, justifyContent: 'center', paddingHorizontal: 16 }}>
        <Text numberOfLines={1}>{item.nome}</Text>
        <Text>{item.preco}</Text>
      </View>
    ),
    [],
  );

  return (
    <FlatList
      data={produtos}
      keyExtractor={(p) => p.id}
      renderItem={desenhar}
      getItemLayout={posicaoDaLinha}
    />
  );
}
```

Cada linha tem 56 pontos de altura, e a de número 10 começa em 560. Com isso, `scrollToIndex` também pula direto para um item distante.

> [!nao] Altura fixa com letra grande
>
> Quem usa letra aumentada no aparelho pode ter o texto cortado em 56 pontos. Teste com a [fonte no máximo](/conceitos/tamanho-de-fonte-e-contraste-no-react-native). Se cortar, desista do `getItemLayout`, e não da pessoa.

## Os botões de ajuste

| Prop da FlatList | Padrão | Aumentar | Diminuir |
| --- | --- | --- | --- |
| `initialNumToRender` | 10 | Abre mais devagar | Pode abrir com um vazio |
| `maxToRenderPerBatch` | 10 | Menos vazio ao rolar | Toques respondem melhor |
| `windowSize` | 21 | Menos vazio, mais memória | Menos memória, mais vazio |

O `windowSize` conta em alturas de tela: 21 são dez acima, a atual e dez abaixo. Para uma linha leve, 11 costuma ser um bom teste. Mude **um** por vez, no aparelho fraco.

Na FlashList esses três não são o caminho. Ela reaproveita as linhas que saíram, e o ajuste principal é o `getItemType`, quando há linhas de formatos diferentes.

## O espaço em branco

Rolou rápido e apareceu um vazio? A lista pediu linhas, e o JavaScript não as entregou a tempo. A ordem para investigar:

**Do mais comum ao mais raro**

```fluxo
Está em modo de produção?
A linha é leve?
As fotos têm tamanho de miniatura?
A linha redesenha à toa?
Só então ajuste as props
```

> [!sim] Marque a linha com memo
>
> Quando a tela muda por outro motivo, a linha memorizada fica quieta. O cuidado com a função recebida está em [memo, useMemo e useCallback](/conceitos/memo-usememo-e-usecallback-no-react-native).

> [!atencao] Lista dentro de rolagem
>
> Uma FlatList dentro de um `ScrollView` do mesmo sentido não sabe o tamanho da janela, e **monta tudo**. Some a vantagem. Ponha o que vem antes no `ListHeaderComponent`.
