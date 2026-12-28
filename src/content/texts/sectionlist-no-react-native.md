> [!definicao]
>
> **`SectionList`** é uma [FlatList](/conceitos/flatlist-no-react-native) com **divisões**. Em vez de uma fila de itens, você entrega **grupos**: cada um tem um título e os seus itens. Ela também desenha só o que está perto da tela.

> [!analogia] As placas nos corredores do mercado
>
> Sem placas, achar o café seria ler produto por produto. Com elas, você olha para cima: “Limpeza”, “Massas”, “Café”. E enquanto anda pelo corredor, a placa **continua acima da sua cabeça**, para lembrar onde você está. Só muda quando você entra no próximo.

```animacao
placas-do-mercado-rn
```

## O formato dos dados

O servidor quase sempre manda uma lista corrida. A `SectionList` quer grupos, e o campo com os itens precisa se chamar **`data`**:

```ts agrupar.ts
export type Produto = { id: string; nome: string; tipo: string };
export type Secao = { title: string; data: Produto[] };

export function agruparPorTipo(produtos: Produto[]): Secao[] {
  const grupos = new Map<string, Produto[]>();

  for (const produto of produtos) {
    const grupo = grupos.get(produto.tipo);
    if (grupo) grupo.push(produto);
    else grupos.set(produto.tipo, [produto]);
  }

  return [...grupos]
    .map(([title, data]) => ({ title, data: data.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) }))
    .sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'));
}
```

Com cinco produtos soltos, o resultado é:

```json Resultado
[
  { "title": "Frutas", "data": [{ "nome": "Banana" }, { "nome": "Morango" }] },
  { "title": "Verduras", "data": [{ "nome": "Agrião" }, { "nome": "Alface" }, { "nome": "Couve" }] }
]
```

(Os campos `id` e `tipo` foram tirados daqui para caber.) O `localeCompare` com `'pt-BR'` põe o “Á” junto do “A”. Uma comparação com `<` jogaria as palavras com acento no fim.

## A tela

```tsx catalogo.tsx
import { useMemo } from 'react';
import { SectionList, StyleSheet, Text } from 'react-native';
import { agruparPorTipo, type Produto } from './agrupar';

export function Catalogo({ produtos }: { produtos: Produto[] }) {
  const secoes = useMemo(() => agruparPorTipo(produtos), [produtos]);

  return (
    <SectionList
      sections={secoes}
      keyExtractor={(produto) => produto.id}
      stickySectionHeadersEnabled
      renderSectionHeader={({ section }) => (
        <Text role="heading" style={estilos.placa}>
          {section.title} ({section.data.length})
        </Text>
      )}
      renderItem={({ item }) => <Text style={estilos.item}>{item.nome}</Text>}
      ListEmptyComponent={<Text style={estilos.item}>Nada para mostrar.</Text>}
    />
  );
}

const estilos = StyleSheet.create({
  placa: { backgroundColor: '#f6f4ee', paddingHorizontal: 16, paddingVertical: 8, fontWeight: '700' },
  item: { padding: 16, fontSize: 16 },
});
```

- **`stickySectionHeadersEnabled`** faz a placa grudar no topo. No iPhone, já vem ligado; no Android, não. Escreva, e fica igual nos dois.
- A placa precisa de **cor de fundo**. Sem ela, os itens passam por trás da letra, e fica ilegível.
- O **`useMemo`** guarda o agrupamento. Ele só se refaz quando os produtos mudam.

## Pular para um grupo

Um índice de letras, como o da agenda de contatos:

```tsx com-atalhos.tsx
import { useRef } from 'react';
import { Pressable, SectionList, Text, View } from 'react-native';
import type { Produto, Secao } from './agrupar';

export function ComAtalhos({ secoes }: { secoes: Secao[] }) {
  const lista = useRef<SectionList<Produto, Secao>>(null);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {secoes.map(({ title }, sectionIndex) => (
          <Pressable
            key={title}
            role="button"
            onPress={() => lista.current?.scrollToLocation({ sectionIndex, itemIndex: 0 })}
          >
            <Text>{title}</Text>
          </Pressable>
        ))}
      </View>
      <SectionList
        ref={lista}
        sections={secoes}
        onScrollToIndexFailed={() => {}}
        renderSectionHeader={({ section }) => <Text>{section.title}</Text>}
        renderItem={({ item }) => <Text>{item.nome}</Text>}
      />
    </View>
  );
}
```

Pular longe tem um porém: a lista não sabe a altura do que ainda não desenhou. Sem um `getItemLayout`, o pulo pode falhar, e é o `onScrollToIndexFailed` que fica sabendo.

> [!sim] Bons grupos
>
> Data (“Hoje”, “Ontem”), letra, situação do pedido, tipo de produto.

> [!nao] Um item por grupo
>
> Trinta placas para trinta produtos. Se o grupo não junta nada, uma [FlatList](/conceitos/flatlist-no-react-native) com a informação na linha lê melhor.

> [!nao] FlatList dentro de cada seção
>
> Uma lista em pé dentro de outra perde a economia de desenhar só o que aparece. Para itens lado a lado em uma seção, agrupe-os de dois em dois nos dados.

> [!atencao] Quem lê com os ouvidos usa as placas
>
> Com `role="heading"`, quem usa leitor de tela pula de título em título, sem ouvir os 200 produtos do caminho. É a mesma vantagem de quem enxerga, por uma palavra a mais.
