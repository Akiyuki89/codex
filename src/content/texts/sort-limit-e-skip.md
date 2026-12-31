> [!definicao]
>
> `$sort` põe as fichas em ordem, `$limit` deixa passar só as primeiras e `$skip` pula algumas. São etapas, então **a ordem entre elas importa**.

> [!analogia] Fila da montanha-russa
>
> "Os três mais altos da fila" é ordenar e depois cortar. "Dos três primeiros da fila, do mais alto ao mais baixo" é **cortar e depois ordenar**. As mesmas palavras, e outras pessoas no carrinho.

```animacao
fila-da-montanha-russa-mongodb
```

## A ordem muda a resposta

```js mongosh
db.alunos.insertMany([
  { _id: 1, nome: "Ana", nota: 6 }, { _id: 2, nome: "Beto", nota: 9 },
  { _id: 3, nome: "Caio", nota: 7 }, { _id: 4, nome: "Duda", nota: 10 }, { _id: 5, nome: "Eva", nota: 9 }
]).acknowledged
const nomes = etapas => db.alunos.aggregate(etapas).toArray().map(a => `${a.nome} ${a.nota}`).join(", ")
nomes([{ $sort: { nota: -1, _id: 1 } }, { $limit: 3 }])
nomes([{ $limit: 3 }, { $sort: { nota: -1, _id: 1 } }])
```

O resultado:

```text resposta
Duda 10, Beto 9, Eva 9
Beto 9, Caio 7, Ana 6
```

O primeiro é o **top 3** da turma. O segundo pega três quaisquer e põe em ordem.

## O banco economiza

Quando `$limit` vem logo depois de `$sort`, o banco não guarda todas as fichas para ordenar. Ele mantém só as 3 melhores **até o momento** e descarta o resto. Com um milhão de fichas, a diferença é enorme.

## Segundo lugar por grupo

A posição de cada um dentro da turma pede outra ferramenta: as [funções de janela](/conceitos/funcoes-de-janela-no-mongodb). Para o melhor de cada grupo, `$topN`, do [`$group`](/conceitos/group-e-acumuladores).

## Paginar

```js mongosh
nomes([{ $sort: { nota: -1, _id: 1 } }, { $skip: 3 }, { $limit: 3 }])
```

O resultado:

```text resposta
Caio 7, Ana 6
```

O `$skip` **lê e joga fora**. Para páginas profundas, use o [cursor](/conceitos/paginacao-por-cursor-no-mongodb).

## Onde colocar o `$sort`

```ramos
O sort vem antes ou depois do group?
Quer ordenar o resultado, como as cidades que mais vendem -> Depois
Quer o primeiro ou o último de cada grupo -> Antes, ou use $top
Só quer ficha mais nova, sem agrupar -> Bem no começo, com índice
```

> [!nao] Contar com a ordem depois do `$group`
>
> O `$group` **embaralha** tudo. Se a ordem importa na resposta, o último `$sort` precisa vir depois dele.

> [!atencao] Empates
>
> Sem o `_id: 1` no fim, Beto e Eva, com 9, podem trocar de lugar de uma vez para outra. Em uma lista paginada, alguém some e outro aparece duas vezes.
