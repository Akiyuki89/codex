> [!definicao]
>
> A resposta de uma mutation serve para **duas coisas**: atualizar a tela e contar o que aconteceu.

> [!analogia] O comprovante
>
> Depois de pagar, você não quer ouvir só "ok". Quer o **comprovante** com valor e saldo, ou o **motivo** da recusa: "saldo insuficiente", e não "erro 7".

## Três formatos

| Retorno | Bom para |
| --- | --- |
| `Boolean!` | Quase nunca: a tela fica sem dados |
| O objeto, `Pedido!` | Casos simples |
| Uma **union** de resultados | Quando há erros que a pessoa pode corrigir |

## Union: sucesso ou motivo

```graphql
interface Erro {
  mensagem: String!
}

type EmailEmUso implements Erro {
  mensagem: String!
  sugestao: String
}

type SenhaFraca implements Erro {
  mensagem: String!
  tamanhoMinimo: Int!
}

type UsuarioCriado {
  usuario: Usuario!
}

union CriarUsuarioResultado = UsuarioCriado | EmailEmUso | SenhaFraca

type Mutation {
  criarUsuario(dados: CriarUsuarioInput!): CriarUsuarioResultado!
}
```

O cliente trata cada caso, com autocompletar:

```graphql
mutation Criar($dados: CriarUsuarioInput!) {
  criarUsuario(dados: $dados) {
    __typename
    ... on UsuarioCriado { usuario { id nome } }
    ... on EmailEmUso { sugestao }
    ... on Erro { mensagem }
  }
}
```

> [!sim] A última linha é o seguro
>
> `... on Erro` pega **qualquer** erro, até um tipo criado depois. Quem não atualizou o aplicativo ainda mostra a mensagem.

No servidor, basta devolver com o nome do tipo:

```ts
return { __typename: "EmailEmUso", mensagem: "Este e-mail já tem conta", sugestao: "Entrar" };
```

> [!atencao] Nem tudo vira union
>
> Banco fora do ar não é um resultado do negócio. Falha **inesperada** continua em `errors`. Veja [a estratégia de erros](/conceitos/estrategia-de-erros-no-graphql).
