> [!definicao]
>
> **`$slice`**, dentro do `$push`, corta a lista depois de acrescentar. `$slice: -5` guarda só os **5 últimos**.

> [!analogia] Porta-retratos digital
>
> Cabem cinco fotos. Entrou uma nova, a mais velha sai da tela. As antigas continuam no **álbum**, mas o porta-retratos está sempre leve e atual.

```animacao
porta-retratos-mongodb
```

## Últimos acessos

```js mongosh
db.usuarios.insertOne({ _id: "Bia", acessos: [] }).acknowledged
for (let dia = 1; dia <= 6; dia++) db.usuarios.updateOne(
  { _id: "Bia" },
  { $push: { acessos: { $each: [`dia ${dia}`], $slice: -3 } } }
)
db.usuarios.findOne()
```

O resultado:

```text resposta
{ _id: 'Bia', acessos: [ 'dia 4', 'dia 5', 'dia 6' ] }
```

Foram seis acessos. A lista guarda três. Um comando só acrescenta e corta.

## Um ranking que se cuida

```js mongosh
const pontuar = (quem, pontos) => db.jogos.updateOne(
  { _id: "corrida" },
  { $push: { top3: { $each: [{ quem, pontos }], $sort: { pontos: -1 }, $slice: 3 } } },
  { upsert: true }
)
pontuar("Ana", 50).acknowledged
pontuar("Beto", 80).acknowledged
pontuar("Caio", 20).acknowledged
pontuar("Duda", 65).acknowledged
db.jogos.findOne().top3
```

O resultado:

```text resposta
[
  { quem: 'Beto', pontos: 80 },
  { quem: 'Duda', pontos: 65 },
  { quem: 'Ana', pontos: 50 }
]
```

Ele acrescenta, ordena do maior para o menor e fica com os três primeiros. O Caio saiu sozinho.

## Os números

| Escrita | Fica com |
| --- | --- |
| `$slice: -10` | Os 10 últimos |
| `$slice: 10` | Os 10 primeiros |
| `$slice: 0` | Nenhum: limpa a lista |

## Outro `$slice`, na leitura

Existe um com o mesmo nome para **buscar** só um pedaço da lista, sem mudar nada:

```js mongosh
db.usuarios.findOne({ _id: "Bia" }, { acessos: { $slice: -1 } })
```

O resultado:

```text resposta
{ _id: 'Bia', acessos: [ 'dia 6' ] }
```

## Onde usar

- Últimos 5 comentários, para mostrar na capa. Todos ficam em [outra coleção](/conceitos/padrao-subconjunto).
- Últimos preços de um produto.
- Últimas pesquisas de uma pessoa.

> [!nao] Cortar o que precisava ficar
>
> O que sai da lista **some**. Se alguém vai pedir o histórico completo, guarde também em uma coleção separada, na mesma hora.

> [!atencao] `$slice` sem `$each`
>
> Dá erro: ele é um ajudante do `$push` com `$each`. Para só cortar, sem acrescentar nada, use `$each: []`.
