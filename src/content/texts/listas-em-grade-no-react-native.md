> [!definicao]
>
> Uma **grade** mostra itens lado a lado, em colunas. Ela combina com o que se escolhe **pela foto**: frutas, roupas, álbuns. Para o que se escolhe **lendo**, uma coluna ainda ganha.

> [!analogia] A forma de gelo
>
> Cada cubinho tem o mesmo tamanho, e a paredinha entre eles tem sempre a mesma grossura. Se só sobrou água para um cubo na última fileira, ele **não cresce** até ocupar a fileira inteira: fica do tamanho dos outros, com um vazio ao lado. É a parte que a grade do celular erra, se você deixar.

```animacao
forma-de-gelo-rn
```

## A grade direta, e o defeito

```tsx grade-ingenua.tsx
import { FlatList, Text, View } from 'react-native';

export function GradeIngenua({ nomes }: { nomes: string[] }) {
  return (
    <FlatList
      data={nomes}
      numColumns={2}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ gap: 12, padding: 12 }}
      renderItem={({ item }) => (
        <View style={{ flex: 1, padding: 12 }}>
          <Text>{item}</Text>
        </View>
      )}
    />
  );
}
```

- **`numColumns`** diz quantos por linha.
- **`columnWrapperStyle`** veste cada **linha**: o `gap` dela é o espaço entre as colunas.
- **`contentContainerStyle`** veste o conjunto: o `gap` dele é o espaço entre as linhas.

Com cinco itens em uma tela de 390 pontos, estas são as larguras medidas:

| Item | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Largura | 177 | 177 | 177 | 177 | **366** |

O quinto está sozinho na linha, e o `flex: 1` manda ocupar a sobra. Ele virou um cartaz.

## Calcular a largura

```tsx grade.tsx
import { FlatList, Text, useWindowDimensions, View } from 'react-native';

const ESPACO = 12;

export function larguraDoCartao(tela: number, colunas: number) {
  return Math.floor((tela - ESPACO * (colunas + 1)) / colunas);
}

export function Grade({ nomes }: { nomes: string[] }) {
  const { width } = useWindowDimensions();
  const colunas = Math.max(2, Math.floor(width / 200));
  const largura = larguraDoCartao(width, colunas);

  return (
    <FlatList
      key={colunas}
      data={nomes}
      numColumns={colunas}
      columnWrapperStyle={{ gap: ESPACO }}
      contentContainerStyle={{ gap: ESPACO, padding: ESPACO }}
      renderItem={({ item }) => (
        <View testID="cartao" style={{ width: largura }}>
          <View style={{ width: '100%', aspectRatio: 1, borderRadius: 12, backgroundColor: '#dfe5e1' }} />
          <Text numberOfLines={2}>{item}</Text>
        </View>
      )}
    />
  );
}
```

A conta: em 390 pontos com 2 colunas, há **três** espaços (as duas bordas e o meio). Sobram 390 − 36 = 354, e cada cartão tem **177**. O quinto fica com 177 também.

- O **`aspectRatio: 1`** mantém o espaço da foto quadrado, antes mesmo de ela chegar. A grade não pula.
- A largura serve ainda para pedir ao servidor uma foto [do tamanho certo](/conceitos/imagens-no-tamanho-certo-no-react-native).
- O **`key={colunas}`** recria a lista ao girar a tela. Sem ele, o React Native para com um erro, que pede exatamente isso.

## Alturas diferentes

Um texto de duas linhas ao lado de um de uma deixa um degrau. As saídas, da mais comum para a mais rara:

1. **Limitar o texto**, com `numberOfLines={2}` e uma altura mínima para ele.
2. **Aceitar o degrau** e alinhar pelo topo. É o que acontece se você não fizer nada.
3. **Encaixar**, como tijolos desencontrados, o *masonry*. A `FlatList` não faz. A [FlashList](/conceitos/flashlist-no-react-native) faz, com a prop `masonry`.

> [!sim] Duas colunas no celular em pé
>
> O nome do produto cabe, e o dedo acerta. Três só para fotos sem texto.

> [!nao] Grade de coisas que se comparam
>
> Preço, peso e prazo lado a lado em cartões obrigam o olho a pular em zigue-zague. Uma lista deixa os preços na mesma coluna.

> [!atencao] Um item que ocupa a linha inteira
>
> Um anúncio no meio da grade não é possível com `numColumns` na `FlatList`. Na FlashList existe o `overrideItemLayout`, que diz quantas colunas o item ocupa. Se é um caso só, ponha o anúncio no cabeçalho.
