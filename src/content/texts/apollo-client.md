## O que é?

> [!definicao]
>
> O **Apollo Client** é uma biblioteca para consumir APIs **GraphQL**. Ele faz o pedido, guarda a resposta em cache e atualiza os componentes.

Em uma API REST, cada endereço devolve um formato fixo. No **GraphQL**, há um endereço só, e o cliente descreve **quais campos quer**.

```bash
npm install @apollo/client graphql rxjs
```

## Configuração

```tsx main.tsx
import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";
import { ApolloProvider } from "@apollo/client/react";

const cliente = new ApolloClient({
  link: new HttpLink({ uri: "/graphql" }),
  cache: new InMemoryCache(),
});

createRoot(document.getElementById("root")!).render(
  <ApolloProvider client={cliente}>
    <App />
  </ApolloProvider>,
);
```

> [!atencao] A versão 4 mudou os imports
>
> Hooks e o `ApolloProvider` agora vêm de `@apollo/client/react`. E o endereço vai em um `HttpLink`: a opção `uri` direto no cliente deixou de existir.

## Buscando

```tsx
import { gql } from "@apollo/client";
import { useQuery } from "@apollo/client/react";

const PRODUTOS = gql`
  query Produtos($categoria: String!) {
    produtos(categoria: $categoria) {
      id
      nome
    }
  }
`;

function Produtos({ categoria }: { categoria: string }) {
  const { data, loading, error } = useQuery<ProdutosData>(PRODUTOS, {
    variables: { categoria },
  });

  if (loading) return <p>Carregando…</p>;
  if (error) return <p role="alert">{error.message}</p>;

  return (
    <ul>
      {data?.produtos.map((p) => <li key={p.id}>{p.nome}</li>)}
    </ul>
  );
}
```

## Alterando

```tsx
const RENOMEAR = gql`
  mutation Renomear($id: ID!, $nome: String!) {
    renomearProduto(id: $id, nome: $nome) {
      id
      nome
    }
  }
`;

const [renomear, { loading }] = useMutation(RENOMEAR);

renomear({ variables: { id: "1", nome: "Caderno A4" } });
```

## O cache entende os objetos

O Apollo guarda cada objeto uma vez, pelo **tipo** e pelo **`id`**. Quando a mutation devolve o produto 1 com o nome novo, todas as telas que o mostram mudam sozinhas.

> [!sim] Peça sempre o id
>
> Sem o `id`, o cache não sabe que os dois objetos são o mesmo, e a atualização automática não acontece.

> [!nao] Item novo em uma lista
>
> O cache não adivinha que um produto criado entrou em certa lista. Peça para refazer a busca com `refetchQueries: [PRODUTOS]` ou altere o cache na opção `update`.

## Apollo ou TanStack Query?

- **API REST:** TanStack Query.
- **GraphQL, com muitos objetos repetidos entre telas:** Apollo.
- **GraphQL simples:** o TanStack Query com uma função que envia a query também resolve.
