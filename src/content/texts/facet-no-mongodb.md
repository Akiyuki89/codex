> [!definicao]
>
> `$facet` manda as mesmas fichas para **vários pipelines** ao mesmo tempo e devolve todos os resultados em **uma** ficha.

> [!analogia] Exame de sangue
>
> Uma coleta só, e o laboratório divide em **três tubos**: colesterol, açúcar e vitaminas. Você não toma três agulhadas. E o papel que volta traz os três resultados.

```animacao
exame-de-sangue-mongodb
```

## A página da loja

A lista, o total e os filtros da lateral:

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", categoria: "casa", preco: 30 },
  { _id: 2, nome: "Prato", categoria: "casa", preco: 25 },
  { _id: 3, nome: "Boné", categoria: "roupa", preco: 50 },
  { _id: 4, nome: "Camiseta", categoria: "roupa", preco: 60 },
  { _id: 5, nome: "Copo", categoria: "casa", preco: 12 }
]).acknowledged
db.produtos.aggregate([
  { $match: { preco: { $lte: 60 } } },
  { $facet: {
    pagina: [{ $sort: { preco: 1 } }, { $limit: 2 }, { $project: { nome: 1, preco: 1 } }],
    total: [{ $count: "n" }],
    categorias: [{ $sortByCount: "$categoria" }]
  } }
]).toArray()[0]
```

O resultado:

```text resposta
{
  pagina: [
    { _id: 5, nome: 'Copo', preco: 12 },
    { _id: 2, nome: 'Prato', preco: 25 }
  ],
  total: [ { n: 5 } ],
  categorias: [ { _id: 'casa', count: 3 }, { _id: 'roupa', count: 2 } ]
}
```

Uma ida ao banco, três respostas.

## Os cuidados

| Regra | Por quê |
| --- | --- |
| O `$match` comum vem **antes** do `$facet` | Dentro dele, nenhum índice é usado |
| Cada faceta devolve pouco | O resultado é **uma ficha**, com teto de 16 MB |
| Uma faceta não vê a outra | Todas partem das mesmas fichas |

## Quando duas consultas são melhores

O `$facet` lê **todas** as fichas que passaram no filtro, mesmo que a página mostre 20. Compare:

```ramos
Página e total
O filtro deixa poucas fichas, até alguns milhares -> $facet é prático
O filtro deixa milhões -> Faça separado: find com índice, e a contagem à parte
```

Separado, o `find` com `limit(20)` para nos 20 primeiros. E a contagem pode ficar guardada por um minuto, como em [contagens rápidas](/conceitos/contagens-rapidas-no-mongodb).

> [!nao] Tudo em um `$facet` gigante
>
> O painel do dono, com 15 facetas, demora o que demora a **mais lenta**. E, se uma falhar, nenhuma aparece. Separe as pesadas.

> [!atencao] Filtros da busca de texto
>
> Se a página usa o MongoDB Search, há uma [etapa própria para facetas](/conceitos/destaques-filtros-e-facetas), bem mais rápida, porque conta direto no índice.
