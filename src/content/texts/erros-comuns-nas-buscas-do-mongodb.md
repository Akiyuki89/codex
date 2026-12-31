> [!definicao]
>
> Uma busca errada quase nunca dá mensagem de erro. Ela só volta **sem nada**, ou com fichas a mais. Este é o roteiro para descobrir por quê.

> [!analogia] Chave que não abre
>
> Você culpa a fechadura. Mas pode ser a porta errada, a chave de outro molho ou a chave **de cabeça para baixo**. Confira uma coisa por vez, da mais boba para a mais rara.

```animacao
chave-que-nao-abre-mongodb
```

## Voltou sem nada

```ramos
Por onde começar?
db e show collections mostram o esperado? -> Banco ou coleção com nome errado
findOne() sem filtro traz algo? -> A coleção não tem fichas
O campo tem esse nome exato? -> Maiúscula, acento, espaço
O valor tem esse tipo? -> Texto no lugar de número ou de ObjectId
Tirei uma condição e apareceu? -> É ela
```

## Vendo cada um

```js mongosh
db.pedidos.insertMany([
  { _id: ObjectId("6a4f2c108b3e5d71aa04c9f2"), clienteId: 7, total: "120", criadoEm: new Date("2026-08-10T23:30:00-03:00") },
  { clienteId: 8, total: 300, criadoEm: new Date("2026-08-11T09:00:00-03:00") }
]).acknowledged
const n = f => db.pedidos.countDocuments(f)
n({ clienteID: 7 })
n({ clienteId: "7" })
n({ _id: "6a4f2c108b3e5d71aa04c9f2" })
n({ total: { $gt: 100 } })
n({ criadoEm: new Date("2026-08-11") })
```

O resultado:

```text resposta
0
0
0
1
0
```

| Busca | Resultado | O motivo |
| --- | --- | --- |
| `clienteID` | 0 | O campo é `clienteId` |
| `"7"` | 0 | Está guardado como número |
| `_id` como texto | 0 | Precisa de [`ObjectId(…)`](/conceitos/objectid) |
| `total > 100` | 1 | O outro total está guardado como texto |
| Data igual a um dia | 0 | Só combina com a meia-noite exata; use uma [faixa](/conceitos/datas-no-mongodb) |

## Voltou demais

- **Duas condições em uma lista**, atendidas por itens diferentes: falta [`$elemMatch`](/conceitos/elemmatch).
- **Dois `$or` no mesmo filtro**: o segundo apaga o primeiro. Use [`$and`](/conceitos/and-or-not-e-nor).
- **Uma variável indefinida** no filtro: a condição some ou vira `null`.
- **`$ne`**: traz também quem [não tem o campo](/conceitos/null-e-campo-ausente-no-mongodb).

## Investigar por metades

```js mongosh
const filtro = { clienteId: 8, total: { $gt: 100 }, estado: "pago" }
Object.keys(filtro).map(k => `${k}: ${n({ [k]: filtro[k] })}`)
```

O resultado:

```text resposta
[ 'clienteId: 1', 'total: 1', 'estado: 0' ]
```

Cada condição sozinha. A que deu **zero** é a culpada: ninguém tem o campo `estado`.

> [!nao] Mudar o código antes de olhar uma ficha
>
> Rode `findOne()` e **leia** o que está guardado, com calma. Metade dos casos se resolve aí: o campo tem outro nome ou outro tipo.

> [!atencao] E no código, mas não no `mongosh`?
>
> Se a mesma busca funciona no terminal e não no programa, compare o banco: `console.log(banco.databaseName)`. Sem nome na [string de conexão](/conceitos/string-de-conexao-do-mongodb), o driver usa um banco chamado `test`.
