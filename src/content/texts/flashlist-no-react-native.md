> [!definicao]
>
> **`FlashList`** é uma lista da Shopify com a mesma cara da [FlatList](/conceitos/flatlist-no-react-native), e outro motor. Quando uma linha sai da tela, ela **não é destruída**: recebe os dados do próximo item e volta pelo outro lado. O nome disso é **reciclagem**.

> [!analogia] Os pratos lavados e reutilizados
>
> Um restaurante pode usar pratos de papel: serviu, joga fora, abre outro pacote. Ou ter vinte pratos de louça, que saem da mesa, passam pela pia e **voltam com outra comida**. É bem mais rápido do que fabricar prato no meio do almoço. Com uma condição: **lavar direito**. Se ficou molho do cliente anterior, o próximo percebe.

```animacao
pratos-lavados-rn
```

## Trocar

```bash
npx expo install @shopify/flash-list
```

```tsx lista-de-produtos.tsx
import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { Text, View } from 'react-native';

type Produto = { id: string; nome: string };

const desenhar: ListRenderItem<Produto> = ({ item }) => (
  <View style={{ minHeight: 56, justifyContent: 'center' }}>
    <Text>{item.nome}</Text>
  </View>
);

export function ListaDeProdutos({ produtos }: { produtos: Produto[] }) {
  return <FlashList data={produtos} keyExtractor={(produto) => produto.id} renderItem={desenhar} />;
}
```

As props são as que você já conhece. A versão **2**, a atual, mede as linhas sozinha. Se um tutorial manda preencher `estimatedItemSize`, ele é da versão 1: apague.

Repare que `desenhar` está **fora** do componente. A FlashList refaz as linhas quando a função muda, e uma função criada a cada render muda sempre.

## O molho do cliente anterior

Uma linha que abre para mostrar detalhes:

```tsx linha-que-abre.tsx
import { useRecyclingState } from '@shopify/flash-list';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

type Produto = { id: string; nome: string; sobre: string };

export function LinhaSuja({ produto }: { produto: Produto }) {
  const [aberta, setAberta] = useState(false);
  return <Conteudo produto={produto} aberta={aberta} alternar={() => setAberta(!aberta)} />;
}

export function LinhaLimpa({ produto }: { produto: Produto }) {
  const [aberta, setAberta] = useRecyclingState(false, [produto.id]);
  return <Conteudo produto={produto} aberta={aberta} alternar={() => setAberta(!aberta)} />;
}

function Conteudo({ produto, aberta, alternar }: { produto: Produto; aberta: boolean; alternar: () => void }) {
  return (
    <Pressable role="button" aria-expanded={aberta} onPress={alternar}>
      <Text>{produto.nome}</Text>
      {aberta && <Text>{produto.sobre}</Text>}
    </Pressable>
  );
}
```

Com a `LinhaSuja`, você abre o morango, rola, e **o queijo aparece aberto**. A linha é a mesma peça, com outro produto, e o `useState` continuou `true`.

O **`useRecyclingState`** é um `useState` que **se lava**: volta ao valor inicial sempre que o que está na lista entre colchetes muda. Aqui, o `id` do produto.

Isso não substitui guardar fora da linha [o que não pode sumir](/conceitos/chaves-e-identidade-dos-itens-no-react-native). Se o queijo precisa lembrar que foi aberto, o lugar é a tela.

## Pratos fundos e rasos

Se a lista mistura títulos, produtos e anúncios, reciclar um título para virar anúncio desmonta quase tudo. Separe as pilhas:

```tsx lista-mista.tsx
import { FlashList } from '@shopify/flash-list';
import { Text } from 'react-native';

type Linha = { tipo: 'titulo'; texto: string } | { tipo: 'produto'; nome: string };

export function ListaMista({ linhas }: { linhas: Linha[] }) {
  return (
    <FlashList
      data={linhas}
      getItemType={(linha) => linha.tipo}
      keyExtractor={(linha) => (linha.tipo === 'titulo' ? `t-${linha.texto}` : `p-${linha.nome}`)}
      renderItem={({ item }) =>
        item.tipo === 'titulo' ? <Text role="heading">{item.texto}</Text> : <Text>{item.nome}</Text>
      }
    />
  );
}
```

O `getItemType` faz título virar título, e produto virar produto. Com ele, a FlashList também cobre o papel da [SectionList](/conceitos/sectionlist-no-react-native).

> [!nao] key dentro da linha
>
> Uma `key={produto.id}` em uma peça de dentro força o React a **destruí-la** a cada troca, e a reciclagem deixa de existir. Se a linha tem um `map`, use o `useMappingHelper` da própria biblioteca para dar as chaves.

## Vale a troca?

| Situação | Escolha |
| --- | --- |
| Lista curta, linhas leves | `FlatList`: já vem no React Native |
| Centenas de itens, com fotos, e aparece branco ao rolar | `FlashList` |
| Tijolos desencontrados (*masonry*) | `FlashList`, com `masonry` |
| Conversa, com a última mensagem embaixo | `FlashList`, com `maintainVisibleContentPosition` |

> [!sim] Meça antes e depois
>
> Em um Android barato, com o aplicativo em [modo de produção](/conceitos/medir-em-aparelho-fraco-e-em-modo-de-producao-no-react-native). Em desenvolvimento, a FlashList parece **mais lenta** do que é.

> [!nao] Trocar a lista para consertar a linha
>
> Uma linha com foto de 4 MB e três sombras engasga nas duas.

> [!atencao] Há outra na praça
>
> A **Legend List** segue a mesma ideia de reciclar, é escrita só em TypeScript e vai bem em conversas. A escolha entre ela e a FlashList é um teste de uma hora com a sua lista de verdade. O que você aprendeu sobre estado e chaves vale para as duas.
