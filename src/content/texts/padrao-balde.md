> [!definicao]
>
> No padrão **balde**, várias informações pequenas do mesmo assunto ficam juntas em uma ficha com **limite**: por hora, por dia ou por quantidade.

> [!analogia] Moedas em potes
>
> Mil moedas soltas na gaveta são difíceis de contar. Em **potes de 50**, você conta potes. Encheu um, começa outro.

```animacao
moedas-em-potes-mongodb
```

## Guardar em baldes

Mensagens de um chat, em baldes de 3 (na vida real, use uns 50 a 100):

```js mongosh
const enviar = (sala, texto) => db.conversas.updateOne(
  { sala, total: { $lt: 3 } },
  { $push: { mensagens: texto }, $inc: { total: 1 }, $setOnInsert: { criadoEm: new Date() } },
  { upsert: true }
)
for (let i = 1; i <= 7; i++) enviar("geral", `msg ${i}`)
db.conversas.find({}, { _id: 0, total: 1, mensagens: 1 })
```

O resultado:

```text resposta
[
  { mensagens: [ 'msg 1', 'msg 2', 'msg 3' ], total: 3 },
  { mensagens: [ 'msg 4', 'msg 5', 'msg 6' ], total: 3 },
  { mensagens: [ 'msg 7' ], total: 1 }
]
```

O filtro procura um balde da sala **que ainda não encheu**. Se não há, o [upsert](/conceitos/upsert-no-mongodb) cria outro. Sete mensagens viraram três fichas.

## O ganho

| | Uma ficha por mensagem | Baldes de 100 |
| --- | --- | --- |
| Fichas para 1 milhão de mensagens | 1.000.000 | 10.000 |
| Entradas no índice | 1.000.000 | 10.000 |
| Abrir as últimas 50 | 50 fichas | 1 ficha |

Um índice 100 vezes menor cabe na memória, e isso muda tudo em um sistema grande.

## Baldes por tempo

Para medições, o balde costuma ser a hora, com um resumo pronto:

```js mongosh
const medir = (sensor, hora, valor) => db.leituras.updateOne(
  { _id: `${sensor}:${hora}` },
  { $push: { v: valor }, $inc: { n: 1, soma: valor }, $max: { max: valor }, $min: { min: valor } },
  { upsert: true }
)
medir("s1", "2026-08-10T14", 21.5).acknowledged
medir("s1", "2026-08-10T14", 23.1).acknowledged
db.leituras.findOne()
```

O resultado:

```text resposta
{
  _id: 's1:2026-08-10T14',
  max: 23.1,
  min: 21.5,
  n: 2,
  soma: 44.6,
  v: [ 21.5, 23.1 ]
}
```

A média da hora sai de `soma / n`, sem abrir a lista.

## Antes de fazer na mão

```ramos
O que você está guardando?
Medições com data -> Séries temporais, o banco faz os baldes
Mensagens, eventos, itens de uma lista longa -> Balde feito por você
Coisas que são editadas uma a uma -> Fichas separadas
```

As [séries temporais](/conceitos/series-temporais-no-mongodb) usam esta mesma ideia por dentro, e você grava uma ficha por medição, como se nada fosse.

> [!nao] Balde sem fundo
>
> Esquecer o limite no filtro traz de volta a [lista sem fim](/conceitos/arrays-sem-limite). O `total: { $lt: 100 }` é o que faz o balde ser um balde.

> [!atencao] Editar fica mais trabalhoso
>
> Para corrigir uma mensagem, você precisa achar o balde e o item dentro dele. Se as pessoas editam muito, prefira fichas separadas.
