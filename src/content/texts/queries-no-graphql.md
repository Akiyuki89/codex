> [!definicao]
>
> Uma **query** lê dados. O trecho entre chaves é a **seleção** (*selection set*): a lista de campos que você quer de volta.

> [!analogia] Marcar com X
>
> O schema é a folha com todas as opções. A seleção são os **X que você marcou**. O que não foi marcado não volta.

## Anatomia

```graphql
query DetalheDoLivro {
  livro(id: "1") {
    titulo
    autor {
      nome
    }
  }
}
```

| Parte | O que é |
| --- | --- |
| `query` | O tipo da operação |
| `DetalheDoLivro` | O **nome**, escolhido por você |
| `livro` | O campo de entrada |
| `(id: "1")` | O argumento |
| `{ titulo autor { nome } }` | A seleção |

## Duas regras

- **Objeto precisa de seleção.** Pedir só `livro` dá erro: o servidor não adivinha quais campos.
- **Valor simples não tem seleção.** `titulo { … }` não existe, porque é um texto.

Não existe um `SELECT *`. É de propósito: campo novo no servidor não aumenta a sua resposta.

## Descendo pela rede

```graphql
query {
  autor(id: "7") {
    nome
    livros {
      titulo
      editora { cidade }
    }
  }
}
```

> [!sim] Sempre dê um nome
>
> `query DetalheDoLivro` em vez de só `{ … }`. Quando algo ficar lento em produção, "DetalheDoLivro" diz muito mais do que "anônima".

> [!atencao] Cada nível multiplica
>
> 10 autores, com 10 livros, com 10 avaliações: já são **1.000** avaliações. Peça só a profundidade que a tela mostra.
