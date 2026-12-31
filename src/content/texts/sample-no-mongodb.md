> [!definicao]
>
> `$sample` devolve um número de fichas **escolhidas ao acaso**.

> [!analogia] Provar a sopa
>
> Para saber se tem sal, você mexe a panela e prova **uma colher**. Não precisa tomar a panela inteira. Mas, se provar só o que está **em cima**, pode se enganar: é o que faz quem usa `limit(10)`.

```animacao
provar-a-sopa-mongodb
```

## Sortear

```js mongosh
db.frases.insertMany(Array.from({ length: 1000 }, (_, i) => ({ _id: i, tema: ["mar", "café"][i % 2] }))).acknowledged
const sorteio = db.frases.aggregate([{ $sample: { size: 3 } }]).toArray().map(f => f._id)
sorteio.length
const outro = db.frases.aggregate([{ $sample: { size: 3 } }]).toArray().map(f => f._id)
String(sorteio) !== String(outro)
```

O resultado:

```text resposta
3
true
```

Três fichas, e outras três na vez seguinte.

## Com filtro

```js mongosh
db.frases.aggregate([{ $match: { tema: "café" } }, { $sample: { size: 5 } }]).toArray().every(f => f.tema === "café")
```

O resultado:

```text resposta
true
```

O `$match` vem antes: sorteie **entre os que servem**.

## Rápido ou lento

| Situação | O banco faz |
| --- | --- |
| `$sample` é a primeira etapa, pede menos de 5% das fichas, e a coleção tem mais de 100 | Pula para pontos aleatórios. Rápido |
| Qualquer outro caso | Lê **todas**, dá um número a cada uma e ordena |

O segundo caso também usa memória, com o [limite de 100 MB](/conceitos/memoria-da-agregacao).

## Boas utilidades

```ramos
Para quê?
Conhecer uma coleção estranha -> $sample com 20 fichas
Montar um ambiente de testes -> $sample e $out
"Você também pode gostar" -> $match pela categoria, depois $sample
Uma pesquisa com 1% dos clientes -> $sample, e guarde quem saiu
```

É assim que o [Compass](/conceitos/compass-do-mongodb) mostra os campos e tipos de uma coleção: lendo uma amostra.

> [!nao] Sorteio de prêmio
>
> `$sample` serve para amostras, e não para algo que precise ser auditado. Se há dinheiro envolvido, gere e registre o sorteio no programa, com um gerador próprio para isso.

> [!atencao] Sempre a mesma amostra
>
> Para repetir o mesmo sorteio, grave um número aleatório em cada ficha, `sorte: Math.random()`, com índice. Depois filtre: `{ sorte: { $lt: 0.01 } }` dá 1%, e dá sempre os mesmos.
