> [!definicao]
>
> O **schema** é o contrato da API: diz **o que existe** e **de que tipo é**. A **SDL** (*Schema Definition Language*) é a linguagem usada para escrevê-lo.

> [!analogia] O cardápio
>
> Ele mostra os pratos, o que vem em cada um e o que dá para escolher. Não diz **como** cozinhar. Quem cozinha são os [resolvers](/conceitos/resolvers-do-graphql).

## Um schema completo

```graphql schema.graphql
"Um livro à venda na loja."
type Livro {
  id: ID!
  titulo: String!
  paginas: Int
  autor: Autor!
}

type Autor {
  id: ID!
  nome: String!
  livros: [Livro!]!
}

type Query {
  livro(id: ID!): Livro
  livros: [Livro!]!
}

type Mutation {
  criarLivro(dados: CriarLivroInput!): Livro!
}

input CriarLivroInput {
  titulo: String!
  autorId: ID!
}
```

Leia assim: "um `Livro` tem um `titulo`, que é texto e **sempre existe** (`!`), e um `autor`, que é outro tipo".

## As palavras da SDL

| Palavra | Cria |
| --- | --- |
| `type` | Um objeto que sai na resposta |
| `input` | Um objeto que entra como argumento |
| `enum` | Uma lista fechada de valores |
| `interface` | Campos que vários tipos têm em comum |
| `union` | "Pode ser um destes tipos" |
| `scalar` | Um valor simples criado por você |
| `directive` | Uma marcação, como `@deprecated` |

## O "grafo" do nome

`Livro` aponta para `Autor`, que aponta de volta para `Livro`. Os tipos formam uma **rede**, e a consulta escolhe um caminho nela:

```fluxo
Query -> Livro -> Autor -> Livro
```

> [!sim] Documente no próprio schema
>
> Texto entre aspas antes de um tipo ou campo é uma **descrição**. Ela aparece no editor de quem consome a API. Já `#` é só comentário e não aparece.
