> [!definicao]
>
> O **índice único** garante que **duas fichas não tenham o mesmo valor** naquele campo. A segunda gravação dá o erro `E11000`.

> [!analogia] Lugar marcado no teatro
>
> O sistema não vende a poltrona F12 duas vezes. Não adianta dois vendedores olharem o mapa ao mesmo tempo e verem "livre". Quem **registrar primeiro** fica com ela. O outro recebe um não.

```animacao
lugar-marcado-mongodb
```

## Criar

```js mongosh
db.contas.createIndex({ email: 1 }, { unique: true })
db.contas.insertOne({ email: "bia@exemplo.com" }).acknowledged
db.contas.insertOne({ email: "bia@exemplo.com" })
```

O resultado:

```text resposta
true
E11000 duplicate key error collection: loja.contas index: email_1 dup key: { email: "bia@exemplo.com" }
```

A mensagem traz a coleção, o nome do índice e o valor repetido.

## Por que não basta conferir antes

**Duas pessoas, o mesmo e-mail, no mesmo segundo**

```fluxo
O servidor A procura: não existe
O servidor B procura: não existe
O servidor A grava
O servidor B grava
Duas contas com o mesmo e-mail
```

Só o banco vê tudo. Procurar antes serve para dar uma mensagem bonita. O índice é o que **garante**.

## Único em conjunto

```js mongosh
db.votos.createIndex({ enquete: 1, pessoa: 1 }, { unique: true })
db.votos.insertMany([{ enquete: 1, pessoa: 7 }, { enquete: 2, pessoa: 7 }, { enquete: 1, pessoa: 8 }]).acknowledged
try { db.votos.insertOne({ enquete: 1, pessoa: 7 }) } catch (e) { e.code }
```

O resultado:

```text resposta
true
11000
```

A pessoa 7 vota em várias enquetes, mas só uma vez em cada.

## Quem não tem o campo

```js mongosh
db.contas.insertOne({ nome: "Sem e-mail 1" }).acknowledged
db.contas.insertOne({ nome: "Sem e-mail 2" })
```

O resultado:

```text resposta
true
dup key: { email: null }
```

A ausência entra no índice como `null`, e dois `null` são repetidos. Se o e-mail é opcional, use um índice [parcial](/conceitos/indice-parcial-e-esparso):

```js mongosh
db.contas.dropIndex("email_1").ok
db.contas.createIndex({ email: 1 }, { unique: true, partialFilterExpression: { email: { $type: "string" } } })
db.contas.insertOne({ nome: "Sem e-mail 2" }).acknowledged
```

O resultado:

```text resposta
1
email_1
true
```

## Já existem repetidos

A criação falha. Ache-os primeiro:

```js exemplo
db.contas.aggregate([
  { $group: { _id: "$email", quantas: { $sum: 1 }, ids: { $push: "$_id" } } },
  { $match: { quantas: { $gt: 1 } } }
])
```

> [!nao] `Bia@exemplo.com` e `bia@exemplo.com` são diferentes
>
> Para o índice, são dois textos. Guarde o e-mail em minúsculas, ou use um índice com [collation](/conceitos/indice-com-collation).

> [!atencao] Trate o E11000 no código
>
> Ele tem `code: 11000` e `keyValue` com o campo. Transforme em "este e-mail já tem conta", e não em uma tela de erro 500.
