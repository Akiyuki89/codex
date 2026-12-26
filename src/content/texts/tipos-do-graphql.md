> [!definicao]
>
> O GraphQL traz cinco **scalars**, os valores simples. A partir deles você monta os outros tipos.

| Tipo | Guarda | Cuidado |
| --- | --- | --- |
| `Int` | Inteiro | Só 32 bits: até 2.147.483.647 |
| `Float` | Número com casas decimais | Não use para [dinheiro](/conceitos/scalars-personalizados) |
| `String` | Texto | |
| `Boolean` | `true` ou `false` | |
| `ID` | Identificador | Sempre chega como **texto**, mesmo que você mande número |

## A exclamação

> [!analogia] O formulário
>
> A exclamação é o **asterisco vermelho** do formulário: campo obrigatório. Sem ela, pode vir em branco.

```graphql
type Livro {
  titulo: String!   # sempre vem
  subtitulo: String # pode ser null
}
```

Na **saída**, `!` é uma promessa do servidor: "nunca devolvo nulo". Na **entrada**, é uma exigência ao cliente: "você precisa mandar".

## Listas

| Escrita | Lista pode ser nula? | Item pode ser nulo? |
| --- | --- | --- |
| `[Livro]` | Sim | Sim |
| `[Livro!]` | Sim | Não |
| `[Livro]!` | Não | Sim |
| `[Livro!]!` | Não | Não |

`[Livro!]!` é a forma mais usada. Se não há livros, volta `[]`, e não `null`.

> [!atencao] Obrigatório demais também atrapalha
>
> Se um campo com `!` falhar, o erro **derruba o objeto inteiro** em volta dele. Veja [null e non-null](/conceitos/null-e-non-null-no-graphql). E tirar o `!` depois quebra quem confiou nele.
