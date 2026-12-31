> [!definicao]
>
> Em um pipeline, cada etapa trabalha sobre o que a anterior deixou passar. **Diminuir cedo** deixa todo o resto mais leve.

> [!analogia] Mudança de casa
>
> Você pode embalar tudo, carregar tudo e **depois** jogar fora o que não quer. Ou escolher **antes** de embalar. As tarefas são as mesmas. As suas costas notam a diferença.

```animacao
mudanca-de-casa-mongodb
```

## Medir

```js mongosh
db.pedidos.insertMany(Array.from({ length: 20000 }, (_, i) => ({
  _id: i, estado: i % 100 === 0 ? "aberto" : "pago", clienteId: i % 50, itens: [{ p: i % 7 }, { p: i % 11 }]
}))).acknowledged
db.pedidos.createIndex({ estado: 1 })
const lidas = etapas => {
  const e = db.pedidos.explain("executionStats").aggregate(etapas)
  const s = e.executionStats ?? e.stages[0].$cursor.executionStats
  return `leu ${s.totalDocsExamined} fichas`
}
lidas([{ $match: { estado: "aberto" } }, { $unwind: "$itens" }, { $group: { _id: "$itens.p", n: { $sum: 1 } } }])
lidas([{ $set: { situacao: { $toUpper: "$estado" } } }, { $match: { situacao: "ABERTO" } }, { $unwind: "$itens" }, { $group: { _id: "$itens.p", n: { $sum: 1 } } }])
```

O resultado:

```text resposta
leu 200 fichas
leu 20000 fichas
```

As duas respondem "o que há nos pedidos abertos". A primeira usou o índice e leu 200 fichas. A segunda filtrou por um campo que **ainda não existia** na coleção, então leu todas.

## Só o começo usa índice

| Etapa | Usa índice se… |
| --- | --- |
| `$match` | For a primeira, ou puder ser levada para lá |
| `$sort` | Vier antes de `$group`, `$unwind` e de campos calculados |
| `$group` | Vier logo após um `$sort` pelo mesmo campo, e só pegar `$first` ou `$last` |
| `$lookup` | Sempre, na **outra** coleção |

## O que o banco faz por você

Ele adianta `$match` quando pode, junta `$sort` com `$limit` e carrega só os campos usados. Estes dois filtros, escritos no fim, foram levados para o começo:

```js mongosh
lidas([{ $set: { dobro: { $multiply: ["$clienteId", 2] } } }, { $match: { estado: "aberto" } }])
lidas([{ $group: { _id: { e: "$estado", c: "$clienteId" }, n: { $sum: 1 } } }, { $match: { "_id.e": "aberto" } }])
```

O resultado:

```text resposta
leu 200 fichas
leu 200 fichas
```

No segundo, passou até por cima de um `$group`, porque `estado` faz parte do `_id` do grupo. Versões antigas não fazem tudo isso. Escreva na ordem boa e não dependa da sorte.

## A ordem de partida

**Uma ordem que costuma funcionar**

```fluxo
$match, com os filtros que têm índice
$sort e $limit, se só interessa o topo
$lookup, já com poucas fichas
$unwind e $group
$sort do resultado
$project, para montar a resposta
```

## Ler o plano

`db.pedidos.explain("executionStats").aggregate([...])`. Procure o primeiro bloco: `IXSCAN` ou `COLLSCAN`, e quantas fichas saíram dele.

> [!nao] `$match` depois do `$lookup`, sem precisar
>
> Filtrar pedidos por um campo **do pedido** depois de juntar os clientes faz o banco buscar cliente para pedido que será jogado fora. Traga o filtro para cima.

> [!atencao] Precisa ler tudo mesmo?
>
> Um total do ano lê o ano inteiro, com qualquer ordem. Aí não há índice que salve: guarde o resultado em uma [view materializada](/conceitos/views-materializadas-no-mongodb).
