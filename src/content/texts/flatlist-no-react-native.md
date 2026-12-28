> [!definicao]
>
> **`FlatList`** é a peça para mostrar **muitos itens** em uma lista que rola. Ela desenha só os que estão na tela e um pouco além. Os outros existem nos dados, mas ainda não viraram peça.

> [!analogia] A esteira de sushi
>
> A cozinha tem trezentos pratos no cardápio. Se pusesse todos no balcão ao mesmo tempo, não caberia ninguém. Na esteira passam **os que cabem à sua frente**. Os que já passaram são recolhidos, e os próximos entram pela outra ponta. Para você, parece que há comida sem fim. Para a cozinha, são **sempre os mesmos vinte pratos** em cima da esteira.

```animacao
esteira-de-sushi-rn
```

## Por que não um map

Dentro de uma [ScrollView](/conceitos/scrollview-no-react-native), um `map` cria **tudo de uma vez**. Com 10.000 produtos, contamos quantas linhas cada uma criou para mostrar a primeira tela:

| | Linhas criadas |
| --- | --- |
| `ScrollView` com `map` | 10.000 |
| `FlatList` | 10 |

O celular teria de montar 10.000 caixas e textos nativos antes de mostrar o primeiro. A tela congela, e a memória acaba.

## A primeira lista

```tsx lista-de-produtos.tsx
import { FlatList, StyleSheet, Text, View } from 'react-native';

export type Produto = { id: string; nome: string; centavos: number };

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function Linha({ produto }: { produto: Produto }) {
  return (
    <View style={estilos.linha}>
      <Text style={estilos.nome}>{produto.nome}</Text>
      <Text>{reais.format(produto.centavos / 100)}</Text>
    </View>
  );
}

export function ListaDeProdutos({ produtos }: { produtos: Produto[] }) {
  return (
    <FlatList
      data={produtos}
      keyExtractor={(produto) => produto.id}
      renderItem={({ item }) => <Linha produto={item} />}
      ItemSeparatorComponent={() => <View style={estilos.divisoria} />}
      ListHeaderComponent={<Text style={estilos.titulo}>Produtos de hoje</Text>}
      ListEmptyComponent={<Text>Nenhum produto por enquanto.</Text>}
      contentContainerStyle={estilos.conteudo}
    />
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: 16 },
  titulo: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  linha: { minHeight: 56, flexDirection: 'row', alignItems: 'center' },
  nome: { flex: 1, fontSize: 16 },
  divisoria: { height: StyleSheet.hairlineWidth, backgroundColor: '#cfd8d2' },
});
```

- **`data`** é a lista, sempre um array.
- **`renderItem`** recebe um objeto, e o seu produto está em **`item`**. Também vem o `index`.
- **`keyExtractor`** dá o [nome único](/conceitos/chaves-e-identidade-dos-itens-no-react-native) de cada linha.
- **`contentContainerStyle`** é o recheio de dentro, que rola junto. O `style` é a moldura, parada.

## O que fica em volta vai para dentro

O título da tela deve rolar junto com a lista? Então ele é o **`ListHeaderComponent`**. O botão “ver mais” é o `ListFooterComponent`.

> [!nao] Lista dentro de ScrollView
>
> A `ScrollView` dá altura infinita para o que está dentro. A `FlatList` acha que **tudo cabe na tela** e cria os 10.000 itens. O React Native avisa no terminal: `VirtualizedLists should never be nested inside plain ScrollViews`. Ponha o resto da tela no cabeçalho da lista.

Uma lista **deitada** dentro de uma em pé pode: os sentidos são diferentes. É o carrossel de ofertas no topo.

## Quando a linha depende de outra coisa

A lista só se refaz quando `data` muda. Se a linha usa um valor **de fora**, como o item escolhido, avise com `extraData`:

```tsx lista-com-escolha.tsx
import { useState } from 'react';
import { FlatList, Pressable, Text } from 'react-native';

export function ListaComEscolha({ horarios }: { horarios: string[] }) {
  const [escolhido, setEscolhido] = useState<string>();

  return (
    <FlatList
      data={horarios}
      extraData={escolhido}
      keyExtractor={(horario) => horario}
      renderItem={({ item }) => (
        <Pressable role="radio" aria-checked={item === escolhido} onPress={() => setEscolhido(item)}>
          <Text>
            {item === escolhido ? '●' : '○'} {item}
          </Text>
        </Pressable>
      )}
    />
  );
}
```

## Os botões de ajuste

O padrão serve para quase tudo. Quando não servir, mexa em **um** por vez e [meça](/conceitos/listas-que-nao-travam-no-react-native):

| Prop | Padrão | Aumentar | Diminuir |
| --- | --- | --- | --- |
| `initialNumToRender` | 10 | Preenche tela grande | Abre mais rápido |
| `windowSize` | 21 telas | Menos branco ao rolar | Menos memória |
| `maxToRenderPerBatch` | 10 | Menos branco | O toque responde melhor |

O 21 quer dizer: a tela atual, dez para cima e dez para baixo.

Se todas as linhas têm a **mesma altura**, conte isso à lista. Ela para de medir e consegue pular direto para o item 5.000:

```tsx altura-conhecida.tsx
import { FlatList, Text, View } from 'react-native';

const ALTURA = 56;

export function ListaQueJaSabeAAltura({ nomes, inicio }: { nomes: string[]; inicio: number }) {
  return (
    <FlatList
      data={nomes}
      initialScrollIndex={inicio}
      getItemLayout={(_dados, indice) => ({ length: ALTURA, offset: ALTURA * indice, index: indice })}
      renderItem={({ item }) => (
        <View style={{ height: ALTURA }}>
          <Text numberOfLines={1}>{item}</Text>
        </View>
      )}
    />
  );
}
```

> [!sim] Até umas vinte linhas, use o que preferir
>
> Uma tela de configurações com doze opções fica ótima com `ScrollView` e `map`. A `FlatList` paga quando a lista **cresce com os dados**.

> [!nao] Uma conta pesada dentro da linha
>
> Cada linha nasce no meio de uma rolagem. Formate, ordene e filtre **antes**, ao montar o `data`.

> [!atencao] Branco ao rolar depressa
>
> É o preço da economia: o dedo foi mais rápido do que a criação das linhas. Antes de mexer nos ajustes, deixe a linha mais leve. Se não bastar, a [FlashList](/conceitos/flashlist-no-react-native) reaproveita as linhas em vez de criar outras.
