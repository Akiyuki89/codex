> [!definicao]
>
> A **chave** é o nome único de um item na lista. O React a usa para saber que **este** cartão de agora é **aquele** de antes, mesmo que tenha mudado de lugar. A [explicação completa](/conceitos/listas-e-chaves) está na trilha de React; aqui está o que muda no celular.

> [!analogia] A pulseira da maternidade
>
> No berçário há doze bebês. Se a enfermeira dissesse “a mamadeira das três é do **quarto berço**”, bastaria trocar um berço de lugar para o leite ir ao bebê errado. Por isso cada um tem uma **pulseira**, presa nele, que vai junto para onde for. A posição muda. A pulseira, não.

```animacao
pulseira-da-maternidade-rn
```

## O defeito, passo a passo

Uma lista de compras em que cada linha guarda a sua quantidade:

```tsx lista-de-compras.tsx
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

type Item = { id: string; nome: string };

function Linha({ nome, aoTirar }: { nome: string; aoTirar: () => void }) {
  const [quantos, setQuantos] = useState(1);

  return (
    <View>
      <Text>{`${nome}: ${quantos}`}</Text>
      <Pressable accessibilityLabel={`Mais ${nome}`} onPress={() => setQuantos(quantos + 1)}>
        <Text>+</Text>
      </Pressable>
      <Pressable accessibilityLabel={`Tirar ${nome}`} onPress={aoTirar}>
        <Text>Tirar</Text>
      </Pressable>
    </View>
  );
}

type Props = { inicial: Item[]; chave: (item: Item, indice: number) => string };

export function ListaDeCompras({ inicial, chave }: Props) {
  const [itens, setItens] = useState(inicial);

  return (
    <FlatList
      data={itens}
      keyExtractor={chave}
      renderItem={({ item }) => (
        <Linha nome={item.nome} aoTirar={() => setItens(itens.filter(({ id }) => id !== item.id))} />
      )}
    />
  );
}
```

Aumentamos os tomates para 5 e depois **tiramos** os tomates:

| | Com `(item) => item.id` | Com `(_, indice) => String(indice)` |
| --- | --- | --- |
| Antes | Tomate: 5, Alface: 1, Ovos: 1 | Tomate: 5, Alface: 1, Ovos: 1 |
| Depois | Alface: 1, Ovos: 1 | **Alface: 5**, Ovos: 1 |

Com o índice, a chave `0` continuou existindo. Para o React, a linha zero só **mudou de nome**. Ela herdou o 5, e a pessoa vai comprar cinco alfaces.

## De onde vem a chave

1. **Do servidor**: `produto.id`. É a melhor.
2. **De quando o item nasce no celular**: gere uma vez e guarde junto do item.
3. **De uma mistura estável**: `${barraca}-${produto}`, quando o mesmo produto aparece em duas barracas.

```ts novo-item.ts
import { randomUUID } from 'expo-crypto';

export function novoItem(nome: string) {
  return { id: randomUUID(), nome };
}
```

> [!nao] Sortear a chave no render
>
> `keyExtractor={() => randomUUID()}` dá um nome novo a cada desenho. Todas as linhas são destruídas e refeitas: o campo perde o foco, e a lista pisca.

Sem o `keyExtractor`, a `FlatList` procura sozinha um campo `key`, depois um `id`, e só então cai no **índice**. Se os seus itens têm `id`, já está certo, e escrever deixa isso claro para quem lê.

## O que só acontece no celular

A `FlatList` **desmonta** as linhas que ficam longe da tela. E uma linha desmontada **perde o estado**, mesmo com a chave perfeita. A pessoa digita uma observação no terceiro item, rola até o centésimo, volta, e o campo está vazio.

O remédio é guardar **fora da linha** o que não pode sumir:

```tsx observacoes.tsx
import { useState } from 'react';
import { FlatList, TextInput } from 'react-native';

export function Observacoes({ produtos }: { produtos: { id: string; nome: string }[] }) {
  const [textos, setTextos] = useState<Record<string, string>>({});

  return (
    <FlatList
      data={produtos}
      extraData={textos}
      renderItem={({ item }) => (
        <TextInput
          accessibilityLabel={`Observação de ${item.nome}`}
          value={textos[item.id] ?? ''}
          onChangeText={(texto) => setTextos((antes) => ({ ...antes, [item.id]: texto }))}
        />
      )}
    />
  );
}
```

Agora o texto mora na tela, com a chave do item. A linha pode ir e voltar.

> [!sim] Pergunte “isso pode sumir?”
>
> O brilho do botão enquanto o dedo aperta pode ficar na linha. A quantidade, o texto e a marcação, não.

> [!nao] Dois itens com a mesma chave
>
> A lista avisa `Encountered two children with the same key`, e um deles pode sumir ou repetir. Costuma acontecer na [rolagem infinita](/conceitos/puxar-para-atualizar-e-rolagem-infinita-no-react-native), quando a página 2 traz de novo um item da 1.

> [!atencao] A chave também serve para recomeçar
>
> Trocar a `key` de um componente joga fora o estado dele de propósito. Um formulário com `key={produto.id}` volta limpo ao mudar de produto, sem nenhum efeito para apagar campo por campo.
