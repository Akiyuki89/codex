> [!definicao]
>
> **Upsert** junta *update* e *insert*: altera a ficha se ela existe; **cria** se não existe.

> [!analogia] Livro de presença
>
> A professora chama a Bia. Se o nome está no livro, marca a presença. Se não está, **escreve o nome** e marca. Ela não precisa folhear o livro duas vezes.

```animacao
livro-de-presenca-mongodb
```

## Rodar duas vezes

```js mongosh
const marcar = () => db.presenca.updateOne(
  { aluno: "Bia" },
  { $inc: { dias: 1 }, $setOnInsert: { desde: "2026-02-01" } },
  { upsert: true }
)
marcar().upsertedCount
marcar().matchedCount
db.presenca.find({}, { _id: 0 })
```

O resultado:

```text resposta
1
1
[ { aluno: 'Bia', desde: '2026-02-01', dias: 2 } ]
```

- Na **primeira** vez, não achou ninguém. Criou a ficha com `aluno` (que veio do filtro), `dias` e `desde`.
- Na **segunda**, achou. Somou um dia e **ignorou** o `$setOnInsert`.

## O que vai para a ficha nova

| De onde vem | Entra? |
| --- | --- |
| Igualdade no filtro: `{ aluno: "Bia" }` | Sim |
| Comparação no filtro: `{ idade: { $gt: 10 } }` | Não |
| `$set`, `$inc`, `$push` | Sim |
| `$setOnInsert` | Sim, e só no nascimento |

## Usos do dia a dia

- **Contador por dia**: `{ pagina: "/", dia: "2026-08-10" }` com `$inc`.
- **Preferências**: a primeira gravação cria, as outras mudam.
- **Sincronizar** com outro sistema: a chave é o código que veio de lá.

## Duas pessoas no mesmo instante

Dois upserts ao mesmo tempo podem, os dois, não achar nada e criar **duas** fichas. O que impede é um índice único no campo do filtro:

```js mongosh
db.presenca.createIndex({ aluno: 1 }, { unique: true })
```

Com ele, o segundo falha ao criar e o banco tenta de novo sozinho, agora achando a ficha.

## Vários de uma vez

```js mongosh
db.precos.bulkWrite([
  { updateOne: { filter: { _id: "A" }, update: { $set: { preco: 10 } }, upsert: true } },
  { updateOne: { filter: { _id: "B" }, update: { $set: { preco: 20 } }, upsert: true } }
]).upsertedCount
```

O resultado:

```text resposta
2
```

Mais sobre isso em [bulkWrite](/conceitos/bulkwrite).

> [!nao] Filtro largo com upsert
>
> `updateOne({ ativo: true }, …, { upsert: true })` muda **qualquer** ficha ativa. O filtro do upsert deve apontar para uma ficha só, por um campo único.

> [!atencao] Saiba se criou
>
> O resultado traz `upsertedId` quando nasceu uma ficha, e `null` quando já existia. Serve para mandar o e-mail de boas-vindas só uma vez.
