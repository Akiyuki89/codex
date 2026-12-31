> [!definicao]
>
> **`sort`** define a ordem, **`skip`** pula fichas e **`limit`** corta a quantidade.

> [!analogia] Pódio
>
> Primeiro você coloca todos em ordem de chegada. **Depois** chama os três primeiros. Se chamasse três quaisquer e só então ordenasse, o pódio seria uma mentira.

```animacao
podio-mongodb
```

## Os três mais caros

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", preco: 30 }, { _id: 2, nome: "Boné", preco: 50 },
  { _id: 3, nome: "Mochila", preco: 180 }, { _id: 4, nome: "Garrafa", preco: 50 },
  { _id: 5, nome: "Tênis", preco: 250 }
]).acknowledged
db.produtos.find().sort({ preco: -1 }).limit(3)
```

O resultado:

```text resposta
[
  { _id: 5, nome: 'Tênis', preco: 250 },
  { _id: 3, nome: 'Mochila', preco: 180 },
  { _id: 4, nome: 'Garrafa', preco: 50 }
]
```

`-1` é do maior para o menor; `1`, do menor para o maior. Em datas, `-1` traz as mais novas.

## Empate

Boné e Garrafa custam 50. Quem vem primeiro? Sem mais regras, o banco pode responder **diferente** a cada vez. Diga o desempate:

```js mongosh
db.produtos.find({}, { nome: 1, preco: 1 }).sort({ preco: 1, _id: 1 }).skip(1).limit(2)
```

O resultado:

```text resposta
[
  { _id: 2, nome: 'Boné', preco: 50 },
  { _id: 4, nome: 'Garrafa', preco: 50 }
]
```

Lê-se: por preço; no empate, por `_id`; pule um; traga dois.

## A ordem em que você escreve não importa

`find().limit(3).sort(…)` e `find().sort(…).limit(3)` dão o mesmo resultado. O banco sempre faz: ordena, pula, limita.

Na [agregação](/conceitos/sort-limit-e-skip) é diferente: lá, a ordem das etapas **vale**.

## O custo

Para ordenar sem um índice, o banco junta todas as fichas na memória. O teto é de 100 MB. Passou disso, ele usa o disco e fica lento. Com um [índice](/conceitos/indice-composto-no-mongodb) no campo da ordem, as fichas já saem arrumadas.

```ramos
O sort está lento?
Não há índice no campo da ordem -> Crie um
Há filtro e ordem juntos -> Índice composto, na regra ESR
Só quero os primeiros -> Sempre use limit
Estou na página 5.000 -> Troque o skip por paginação por cursor
```

> [!nao] Confiar na "ordem natural"
>
> Sem `sort`, as fichas costumam vir na ordem em que entraram, e parece que está tudo certo. Um dia o banco escolhe outro caminho, e a lista embaralha. Se a ordem importa, peça.

> [!atencao] Acentos e maiúsculas
>
> Na ordem padrão, `Zebra` vem antes de `abacate`, e `Água` vai para o fim. Para uma lista de nomes em português, use [collation](/conceitos/collation-no-mongodb).
