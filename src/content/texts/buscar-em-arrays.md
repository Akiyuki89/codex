> [!definicao]
>
> Quando o campo é uma lista, buscar por um **valor** traz as fichas em que **algum item** combina.

> [!analogia] Lista de compras no bolso
>
> "Quem vai comprar leite?" Cada um olha a própria lista. Basta **um item** ser leite para a pessoa levantar a mão. Ninguém precisa ter uma lista só com leite.

```animacao
lista-no-bolso-mongodb
```

## Contém

```js mongosh
db.receitas.insertMany([
  { nome: "Bolo", marcas: ["doce", "forno"], tempos: [10, 40] },
  { nome: "Pudim", marcas: ["doce"], tempos: [15, 60] },
  { nome: "Torta", marcas: ["salgado", "forno"], tempos: [30, 35] }
]).acknowledged
const nomes = f => db.receitas.find(f).toArray().map(r => r.nome).join(", ") || "ninguém"
nomes({ marcas: "doce" })
nomes({ marcas: ["doce"] })
nomes({ marcas: { $in: ["salgado", "doce"] } })
```

O resultado:

```text resposta
Bolo, Pudim
Pudim
Bolo, Pudim, Torta
```

| Busca | Pergunta |
| --- | --- |
| `"doce"` | A lista **contém** doce? |
| `["doce"]` | A lista é **exatamente** essa? |
| `{ $in: [...] }` | Contém pelo menos um destes? |
| [`{ $all: [...] }`](/conceitos/all-e-size) | Contém todos estes? |

## Pela posição

```js mongosh
nomes({ "marcas.0": "doce" })
```

O resultado:

```text resposta
Bolo, Pudim
```

`"marcas.0"` é o primeiro item. A contagem parte do zero.

## A pegadinha da faixa

"Alguma etapa entre 20 e 30 minutos?"

```js mongosh
nomes({ tempos: { $gt: 20, $lt: 30 } })
nomes({ tempos: { $elemMatch: { $gt: 20, $lt: 30 } } })
```

O resultado:

```text resposta
Bolo, Pudim
ninguém
```

O primeiro trouxe o Bolo e o Pudim, e **nenhum** deles tem etapa nessa faixa! No Bolo, o 40 atendeu ao "maior que 20" e o 10 atendeu ao "menor que 30". Dois itens, cada um cumprindo metade.

O [`$elemMatch`](/conceitos/elemmatch) exige que **o mesmo** item cumpra as duas.

## Trazer só o item que combinou

```js mongosh
db.receitas.find({ marcas: "forno" }, { _id: 0, nome: 1, "marcas.$": 1 })
```

O resultado:

```text resposta
[
  { nome: 'Bolo', marcas: [ 'forno' ] },
  { nome: 'Torta', marcas: [ 'forno' ] }
]
```

O `$` na projeção devolve só o **primeiro** item encontrado, em vez da lista toda.

> [!nao] Negar em lista
>
> `{ marcas: { $ne: "doce" } }` traz quem **não tem doce em lugar nenhum** da lista. Não é "tem algum item diferente de doce". Costuma ser o que você quer, mas confirme.

> [!atencao] Um índice serve para a lista inteira
>
> `createIndex({ marcas: 1 })` cria uma entrada para cada item. É o [índice multikey](/conceitos/indice-multikey), e a busca por "contém" fica tão rápida quanto a de um campo comum.
