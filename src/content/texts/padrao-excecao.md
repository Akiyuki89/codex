> [!definicao]
>
> No padrão **exceção**, o desenho atende ao **caso comum**. As poucas fichas que passam do limite recebem uma marca, e o que sobra vai para fichas extras.

> [!analogia] Mesa do restaurante
>
> As mesas têm quatro lugares, e quase todo grupo cabe. Chegou um de doze? Você **junta três mesas** naquela noite. Ninguém troca todas as mesas do salão por mesas de doze.

```animacao
mesa-do-restaurante-mongodb
```

## O caso

Um livro tem, quase sempre, menos de 50 compradores no mês. A lista cabe na ficha. Um vira sucesso e tem 40 mil.

```js mongosh
const LIMITE = 3
const comprar = (livro, quem) => {
  const r = db.livros.updateOne(
    { _id: livro, total: { $lt: LIMITE } },
    { $push: { compradores: quem }, $inc: { total: 1 } }
  )
  if (r.modifiedCount === 1) return "na ficha"
  db.livros.updateOne({ _id: livro }, { $set: { temExtra: true }, $inc: { total: 1 } })
  db.livrosExtra.updateOne(
    { livro, n: { $lt: LIMITE } }, { $push: { compradores: quem }, $inc: { n: 1 } }, { upsert: true }
  )
  return "na ficha extra"
}
db.livros.insertOne({ _id: "sucesso", compradores: [], total: 0 }).acknowledged
["Ana", "Beto", "Caio", "Duda", "Eva"].map(q => comprar("sucesso", q))
```

O resultado:

```text resposta
[
  'na ficha',
  'na ficha',
  'na ficha',
  'na ficha extra',
  'na ficha extra'
]
```

## Ler

```js mongosh
const compradores = livro => {
  const l = db.livros.findOne({ _id: livro })
  if (!l.temExtra) return l.compradores
  return [...l.compradores, ...db.livrosExtra.find({ livro }).toArray().flatMap(e => e.compradores)]
}
compradores("sucesso")
db.livros.findOne()
```

O resultado:

```text resposta
[ 'Ana', 'Beto', 'Caio', 'Duda', 'Eva' ]
{
  _id: 'sucesso',
  compradores: [ 'Ana', 'Beto', 'Caio' ],
  total: 5,
  temExtra: true
}
```

Os livros comuns continuam com uma leitura. Só os marcados fazem a segunda.

## Quando usar

| Situação | Exceção |
| --- | --- |
| Seguidores | A pessoa famosa |
| Itens do pedido | A empresa que compra 3 mil itens |
| Comentários | O post que viralizou |

O sinal: a média é pequena, e o máximo é **mil vezes** maior.

## Não é para todo mundo

Se 30% das fichas passam do limite, isso não é exceção. É o caso comum, e pede outro desenho: coleção separada ou [balde](/conceitos/padrao-balde).

> [!nao] Espalhar o "se" pelo sistema
>
> A conferência de `temExtra` precisa morar em **um** lugar. Se cada tela lembrar sozinha, uma vai esquecer, e a lista aparece cortada.

> [!atencao] Descubra o seu máximo
>
> Antes de decidir, meça: `db.livros.aggregate([{ $project: { n: { $size: "$compradores" } } }, { $sort: { n: -1 } }, { $limit: 5 }])`.
