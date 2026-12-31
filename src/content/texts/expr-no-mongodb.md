> [!definicao]
>
> **`$expr`** permite usar expressões de agregação dentro de um filtro. Serve para comparar **dois campos da mesma ficha**.

> [!analogia] Gastei mais do que ganhei?
>
> Olhar "gastei mais de mil reais" compara com um número fixo. "Gastei mais do que **ganhei**" compara duas linhas do **mesmo** caderno, e o limite é diferente para cada pessoa.

```animacao
gastei-mais-mongodb
```

## Dois campos

```js mongosh
db.meses.insertMany([
  { _id: "jan", ganhou: 3000, gastou: 2500 },
  { _id: "fev", ganhou: 3000, gastou: 3400 },
  { _id: "mar", ganhou: 4000, gastou: 3900 }
]).acknowledged
db.meses.find({ $expr: { $gt: ["$gastou", "$ganhou"] } })
```

O resultado:

```text resposta
[ { _id: 'fev', ganhou: 3000, gastou: 3400 } ]
```

Aqui o `$gt` tem outro formato: recebe uma **lista** com os dois lados. E os campos levam cifrão, entre aspas.

## Com conta no meio

"Sobrou menos de 10% do que ganhou":

```js mongosh
db.meses.find({ $expr: { $lt: [
  { $subtract: ["$ganhou", "$gastou"] },
  { $multiply: ["$ganhou", 0.1] }
] } }, { _id: 1 })
```

O resultado:

```text resposta
[ { _id: 'fev' }, { _id: 'mar' } ]
```

## Os dois jeitos de escrever

| | Filtro comum | Dentro do `$expr` |
| --- | --- | --- |
| Maior que 10 | `{ preco: { $gt: 10 } }` | `{ $gt: ["$preco", 10] }` |
| Compara com | Um valor | Um valor, um campo ou uma conta |
| Olha dentro de listas | Sim | Não |
| Usa índice | Sim | Só em comparações com valor fixo |

## Ajude com um filtro comum

O `$expr` entre campos lê a coleção inteira. Diminua antes:

```js exemplo
db.meses.find({
  ano: 2026,
  $expr: { $gt: ["$gastou", "$ganhou"] }
})
```

O banco usa o índice de `ano` e só faz a conta no que sobrou.

## Se a pergunta é frequente

Grave a resposta junto, no momento da escrita: `noVermelho: true`. É o padrão do [valor calculado](/conceitos/padrao-valor-calculado). A busca vira uma igualdade, com índice.

> [!nao] Esquecer o cifrão
>
> `{ $gt: ["gastou", "ganhou"] }` compara as **palavras** "gastou" e "ganhou", que são sempre as mesmas. O resultado vem errado, sem mensagem.

> [!atencao] Campo ausente vale como o menor de todos
>
> No `$expr`, uma ficha sem `ganhou` conta como "menor que qualquer número", e entra em "gastou mais do que ganhou". Se isso atrapalha, some `ganhou: { $exists: true }`.
