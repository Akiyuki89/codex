> [!definicao]
>
> O **índice parcial** inclui só as fichas que cumprem uma condição. O **esparso** inclui só as que **têm** o campo.

> [!analogia] Lista de pendências
>
> Uma loja tem 200 mil pedidos entregues e 300 em aberto. A lista na parede do balcão tem só os **300**. Cabe em uma folha, e é a única que alguém consulta o dia todo.

```animacao
lista-de-pendencias-mongodb
```

## Parcial

```js mongosh
db.pedidos.insertMany(Array.from({ length: 20000 }, (_, i) => ({
  _id: i, estado: i % 200 === 0 ? "aberto" : "entregue", criadoEm: new Date(2026, 0, 1, 0, i)
}))).acknowledged
db.pedidos.createIndex({ criadoEm: 1 }, { name: "todos" })
db.pedidos.createIndex({ criadoEm: 1 }, { name: "so_abertos", partialFilterExpression: { estado: "aberto" } })
const v = db.pedidos.validate().keysPerIndex
v
```

O resultado:

```text resposta
{ _id_: 20000, so_abertos: 100, todos: 20000 }
```

O mesmo campo, com **100 entradas** em vez de 20 mil.

## A consulta precisa combinar

```js mongosh
const qual = c => {
  const p = c.explain().queryPlanner.winningPlan
  return p.inputStage?.indexName ?? p.stage
}
db.pedidos.dropIndex("todos").ok
qual(db.pedidos.find({ estado: "aberto" }).sort({ criadoEm: 1 }))
qual(db.pedidos.find({ criadoEm: { $gt: new Date(2026, 0, 5) } }))
```

O resultado:

```text resposta
1
so_abertos
COLLSCAN
```

A segunda não disse que quer só abertos. Usar o índice esconderia os entregues, e o banco **não arrisca**: leu tudo.

## Condições aceitas

Igualdade, `$exists: true`, `$gt`, `$gte`, `$lt`, `$lte`, `$type`, `$and`, `$or` e `$in`. Não vale `$ne` nem `$exists: false`: em vez de "não entregue", liste os estados que interessam.

## Esparso

```js mongosh
db.pessoas.insertMany([{ _id: 1, apelido: "Bi" }, { _id: 2 }, { _id: 3 }]).acknowledged
db.pessoas.createIndex({ apelido: 1 }, { sparse: true })
db.pessoas.find().sort({ apelido: 1 }).toArray().length
db.pessoas.find().sort({ apelido: 1 }).hint("apelido_1").toArray().length
```

O resultado:

```text resposta
3
1
```

Sozinho, o banco evitou o índice, para não perder fichas. **Forçado**, devolveu só uma das três. É a armadilha do esparso.

## Qual usar

| | Parcial | Esparso |
| --- | --- | --- |
| Escolhe por | Qualquer condição | Só "tem o campo" |
| Único com campo opcional | `{ email: { $type: "string" } }` | Também, mas um `null` escrito conta |
| Recomendado | Sim | Só em código antigo |

> [!nao] Mudar a condição
>
> A condição do índice não se altera depois. Se surgir o estado "atrasado", crie outro índice com a lista nova e só então apague o antigo.

> [!atencao] Combine com o único
>
> "Só um endereço **principal** por pessoa": índice único em `pessoaId`, com `partialFilterExpression: { principal: true }`. Os outros endereços ficam livres.
