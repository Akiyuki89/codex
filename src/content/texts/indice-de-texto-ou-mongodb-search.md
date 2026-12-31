> [!definicao]
>
> O MongoDB tem **duas** buscas por texto. O **índice de texto** (`$text`) é simples e mora no próprio banco. O **MongoDB Search** (`$search`) usa um motor de busca de verdade, o Lucene, em um programa ao lado.

> [!analogia] Índice do livro ou bibliotecário
>
> O índice no fim do livro acha "caneca" se você escrever **"caneca"**. O bibliotecário entende "canecca", sugere "copo" e traz primeiro o que parece mais útil. Só que ele precisa de uma **mesa** e de um salário.

```animacao
indice-ou-bibliotecario-mongodb
```

## A mesma busca, nos dois

```js mongosh
db.produtos.insertMany([
  { nome: "Caneca azul de porcelana" },
  { nome: "Canecas do Brasil, jogo com 4" },
  { nome: "Copo térmico" }
]).acknowledged
db.produtos.createIndex({ nome: "text" }, { default_language: "portuguese" })
db.produtos.createSearchIndex("default", { mappings: { dynamic: true } })
```

O resultado:

```text resposta
true
nome_text
default
```

Alguém digita com pressa, com uma letra a mais:

```js mongosh
db.produtos.find({ $text: { $search: "canecca" } }).toArray().length + " com $text"
db.produtos.aggregate([
  { $search: { text: { query: "canecca", path: "nome", fuzzy: {} } } },
  { $project: { _id: 0, nome: 1 } }
])
```

O resultado:

```text resposta
0 com $text
[
  { nome: 'Caneca azul de porcelana' },
  { nome: 'Canecas do Brasil, jogo com 4' }
]
```

O `$text` não achou nada. O `$search`, com `fuzzy`, perdoou o erro. A segunda ficha, "Canecas", não veio: ela está a **duas** trocas de "canecca" e mais uma do plural. Quem cuida do plural é o [analisador](/conceitos/analisadores-de-busca-em-portugues).

## Lado a lado

| | `$text` | `$search` |
| --- | --- | --- |
| Precisa de outro programa | Não | Sim, o `mongot` (no Atlas, já vem) |
| Índices por coleção | Um só | Vários |
| Erro de digitação | Não | Sim |
| Completar enquanto digita | Não | Sim |
| Contar por categoria junto | Não | Sim |
| Vê a gravação na hora | Sim | Quase: um instante depois |

## Escolher

```ramos
Qual usar?
Busca por palavra inteira em um sistema interno -> Índice de texto
Barra de busca de um site -> MongoDB Search
Começo do texto, como um código -> Expressão regular com âncora e índice comum
Buscar pelo sentido, e não pela palavra -> Busca vetorial
```

E o Elasticsearch? Com o MongoDB Search, os dados **não precisam ser copiados** para outro sistema, e a busca é uma etapa da agregação. O Elasticsearch ainda faz sentido quando a busca é o produto, ou quando os dados vêm de vários lugares.

> [!nao] O dado novo que não aparece
>
> O índice de busca é atualizado **depois** da gravação, em geral em menos de um segundo. Logo após cadastrar, uma busca pode não achar a ficha. Para a tela que confirma o cadastro, use um `find` comum.

> [!atencao] O nome mudou
>
> Atlas Search virou **MongoDB Search**, porque deixou de ser só do Atlas. Textos antigos com o nome velho continuam valendo.
