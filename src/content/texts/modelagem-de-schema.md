> [!definicao]
>
> Além de `type`, a SDL tem quatro peças para modelar: **input**, **enum**, **interface** e **union**.

> [!analogia] A papelaria
>
> `input` é o **formulário** que você preenche. `enum` são as **opções para marcar**. `interface` é o **cabeçalho padrão** que vários documentos têm. `union` é a **caixa de correio**: pode sair uma carta ou uma conta, e você olha para saber.

## Input: o que entra

```graphql
input CriarUsuarioInput {
  nome: String!
  email: String!
}

type Usuario {
  id: ID!
  nome: String!
  email: String!
  criadoEm: DateTime!
}
```

São separados porque **não são iguais**: quem cria não escolhe o `id` nem a data. A linguagem também obriga: um argumento não aceita um `type`.

## Enum: estados

```graphql
enum StatusPedido {
  AGUARDANDO_PAGAMENTO
  PAGO
  ENVIADO
}
```

Na consulta, o valor vai **sem aspas**: `pedidos(status: PAGO)`. Nas variáveis em JSON, vai com aspas, como texto.

## Interface: campos em comum

```graphql
interface Conteudo {
  id: ID!
  titulo: String!
}

type Video implements Conteudo {
  id: ID!
  titulo: String!
  duracao: Int!
}

type Artigo implements Conteudo {
  id: ID!
  titulo: String!
  texto: String!
}
```

## Union: um destes

```graphql
union ResultadoDaBusca = Livro | Autor | Editora
```

## Consultando os dois

O que é comum se pede direto. O resto usa `... on Tipo`:

```graphql
query {
  feed {
    __typename
    titulo
    ... on Video { duracao }
    ... on Artigo { texto }
  }
}
```

`__typename` diz **qual tipo** veio. Ele existe em todo objeto, sem você declarar.

> [!atencao] O servidor precisa saber o tipo
>
> Com interface ou union, escreva um `__resolveType` que olhe o objeto e devolva o nome, como `"Video"`. Sem isso, o motor não sabe escolher e o campo falha.
