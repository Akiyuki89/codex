> [!definicao]
>
> O **`$indexStats`** diz quantas vezes cada índice foi **usado** desde que o servidor ligou. Zero, depois de semanas, é sinal de índice sobrando.

> [!analogia] Chaves no chaveiro
>
> Doze chaves no bolso, e você usa quatro. As outras pesam todo dia. Antes de jogar fora, veja se alguma é a do **cofre**, que só abre uma vez por ano.

```animacao
chaves-no-chaveiro-mongodb
```

## Contar os usos

```js mongosh
db.pedidos.insertMany(Array.from({ length: 2000 }, (_, i) => ({ cliente: i % 100, estado: "pago", total: i }))).acknowledged
db.pedidos.createIndexes([{ cliente: 1 }, { cliente: 1, total: -1 }, { estado: 1 }]).length
for (let i = 0; i < 5; i++) db.pedidos.find({ cliente: i }).sort({ total: -1 }).toArray()
db.pedidos.aggregate([
  { $indexStats: {} },
  { $project: { _id: 0, name: 1, usos: { $toInt: "$accesses.ops" } } },
  { $sort: { name: 1 } }
])
```

O resultado:

```text resposta
[
  { name: '_id_', usos: 0 },
  { name: 'cliente_1', usos: 0 },
  { name: 'cliente_1_total_-1', usos: 5 },
  { name: 'estado_1', usos: 0 }
]
```

- `cliente_1_total_-1`: cinco usos.
- `cliente_1`: nenhum. O outro já começa por `cliente` e faz o serviço dos dois.
- `estado_1`: nenhum. Todas as fichas são "pago", então ele não separa nada.

## Antes de confiar no número

| Cuidado | Por quê |
| --- | --- |
| Zera quando o servidor reinicia | Veja o campo `accesses.since` |
| É por servidor | Um relatório pode rodar só na réplica |
| Uso raro não é inútil | O fechamento do ano usa uma vez |
| O índice único tem outra função | Ele protege mesmo sem buscas |

## Achar os redundantes

Um índice sobra quando é o **começo** de outro:

```js mongosh
const lista = db.pedidos.getIndexes().filter(i => i.name !== "_id_")
const campos = i => JSON.stringify(Object.entries(i.key)).slice(1, -1)
lista.flatMap(a => lista
  .filter(b => a !== b && campos(b).startsWith(campos(a)) && !a.unique && !a.partialFilterExpression)
  .map(b => `${a.name} está dentro de ${b.name}`))
```

O resultado:

```text resposta
[ 'cliente_1 está dentro de cliente_1_total_-1' ]
```

## O que fazer com eles

```ramos
O índice tem zero usos
Faz mais de um mês, em todos os servidores -> Esconda e observe
O servidor reiniciou ontem -> Espere
É único ou TTL -> Não mexa
```

O caminho seguro está em [esconder antes de apagar](/conceitos/esconder-indice-antes-de-apagar).

> [!nao] Apagar cinco de uma vez
>
> Se algo piorar, você não sabe qual fazia falta. Um por vez, com alguns dias entre eles.

> [!atencao] O Atlas avisa
>
> O [Performance Advisor](/conceitos/performance-advisor) lista os índices sem uso e os redundantes. Mesmo assim, a decisão continua sua: ele não sabe do relatório de dezembro.
