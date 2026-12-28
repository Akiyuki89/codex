> [!definicao]
>
> **GraphQL** é um jeito de conversar com o servidor em que **a tela escreve a lista** do que precisa, e recebe exatamente aquilo. No celular isso importa por dois motivos: menos viagens e menos bytes.

> [!analogia] A lista de compras para o vizinho
>
> O vizinho vai ao mercado. Você pode pedir “traz coisas de café da manhã” e receber três sacolas, com metade sobrando. Depois lembrar do açúcar e pedir **outra** viagem. Ou entregar uma **lista**: 1 pão, 200 g de queijo, 1 kg de açúcar. Ele vai **uma** vez e traz só aquilo. O preço é que alguém precisa escrever a lista direito.

```animacao
lista-para-o-vizinho-rn
```

O que é uma query, um schema e uma mutation está na trilha, a partir de [o que é GraphQL](/conceitos/o-que-e-graphql).

## Uma tela, três viagens

A tela da barraca mostra o nome, três produtos e a nota. Em uma API [REST](/conceitos/graphql-ou-rest) comum, são três endereços, e cada um traz o que tem. No nosso teste, com os mesmos dados:

| | Pedidos | Bytes recebidos |
| --- | --- | --- |
| REST, três endereços inteiros | 3 | 1.135 |
| GraphQL, só os campos da tela | 1 | 284 |

O número exato depende da sua API. Uma rota REST feita **para aquela tela** empataria. O ganho do GraphQL aparece quando há muitas telas diferentes, e ninguém quer criar uma rota para cada uma.

No 4G ruim, a **viagem** pesa mais do que os bytes: três idas em sequência são três esperas.

## Montar o Apollo

```bash
npm install @apollo/client graphql rxjs
```

```ts src/apollo.ts
import {
  ApolloClient,
  HttpLink,
  InMemoryCache,
  Observable,
  RefetchEventManager,
} from '@apollo/client';
import { AppState } from 'react-native';

declare module '@apollo/client' {
  interface RefetchEvents {
    voltou: void;
  }
}

export const criarApollo = (uri: string) =>
  new ApolloClient({
    link: new HttpLink({ uri }),
    cache: new InMemoryCache(),
    refetchEventManager: new RefetchEventManager({
      sources: {
        voltou: () =>
          new Observable<void>((avisar) => {
            const escuta = AppState.addEventListener('change', (estado) => {
              if (estado === 'active') avisar.next();
            });
            return () => escuta.remove();
          }),
      },
    }),
  });
```

O bloco do meio é a parte do celular. O Apollo traz prontos os avisos de foco e de rede do **navegador**, que aqui não existem. Criamos o nosso, com o [`AppState`](/conceitos/hooks-proprios-no-react-native): a pessoa voltou, as telas abertas buscam de novo.

Na raiz, o provider vem de `@apollo/client/react`, e não de `@apollo/client`. Mudou na versão 4, e os tutoriais antigos erram aqui.

## A lista de compras

```tsx tela-da-barraca.tsx
import { gql, type TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { Text, View } from 'react-native';

type Dados = {
  barraca: {
    __typename: 'Barraca';
    id: string;
    nome: string;
    nota: number;
    produtos: { __typename: 'Produto'; id: string; nome: string; preco: number }[];
  } | null;
};

export const BARRACA: TypedDocumentNode<Dados, { id: string }> = gql`
  query Barraca($id: ID!) {
    barraca(id: $id) {
      id
      nome
      nota
      produtos(primeiros: 3) {
        id
        nome
        preco
      }
    }
  }
`;

export function TelaDaBarraca({ id }: { id: string }) {
  const { data, error } = useQuery(BARRACA, { variables: { id }, fetchPolicy: 'cache-and-network' });

  if (error && !data) return <Text role="alert">Não conseguimos abrir a barraca.</Text>;
  if (!data) return <Text>Carregando…</Text>;
  if (!data.barraca) return <Text>Esta barraca não existe mais.</Text>;

  return (
    <View>
      <Text role="heading">{data.barraca.nome}</Text>
      {data.barraca.produtos.map((produto) => (
        <Text key={produto.id}>{produto.nome}</Text>
      ))}
    </View>
  );
}
```

- **`cache-and-network`** mostra o que está guardado e confere por trás. O padrão, `cache-first`, não confere: bom para o que quase não muda.
- O tipo `Dados` foi escrito à mão para caber aqui. No projeto, a ferramenta **GraphQL Code Generator** o escreve a partir do schema, e ele nunca fica para trás.

## Um objeto, uma ficha

O Apollo separa a resposta em **fichas**, pelo `__typename` e pelo `id`. Depois dessa tela, a memória dele tem isto:

```json As chaves do cache
["Produto:t", "Produto:q", "Produto:b", "Barraca:7", "ROOT_QUERY"]
```

Se uma mutação devolve `Produto:t` com outro preço, **todas** as telas que mostram o tomate mudam, sem você mandar. É a diferença para o [TanStack Query](/conceitos/tanstack-query-no-react-native), que guarda respostas inteiras.

Esqueceu o `id` na query? Não há ficha, e a mágica some em silêncio. Peça `id` em todo objeto.

## Meio certo é uma resposta

O GraphQL responde 200 mesmo com problema. As notas falharam, mas o nome e os produtos vieram:

```json Resposta parcial
{
  "data": { "barraca": { "id": "7", "nome": "Dona Cida", "nota": null } },
  "errors": [{ "message": "O serviço de notas está fora.", "path": ["barraca", "nota"] }]
}
```

Por padrão, o Apollo joga fora o `data` e devolve só o erro. Com **`errorPolicy: 'all'`**, você recebe os dois e mostra a barraca sem a nota. No celular, onde tudo falha um pouco, costuma ser o melhor.

> [!sim] O servidor já fala GraphQL, ou há várias telas e vários aplicativos
>
> Um schema serve a todos.

> [!nao] Três telas e uma API REST pronta
>
> Trocar tudo por GraphQL é trabalho sem retorno. Fique no `fetch` com TanStack Query.

> [!sim] Poucas queries e nenhuma vontade de um cache tão esperto
>
> O TanStack Query também busca GraphQL. É um `POST` com um texto dentro.

> [!atencao] Um campo publicado não morre
>
> A pessoa que não atualiza há um ano continua pedindo `precoAntigo`. Apague-o do servidor, e a tela dela quebra **inteira**: um campo desconhecido invalida a query toda. Marque com `@deprecated`, meça quem ainda usa e só remova quando for ninguém.
