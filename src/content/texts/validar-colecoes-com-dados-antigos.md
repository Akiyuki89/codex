> [!definicao]
>
> Dá para ligar a validação em uma coleção **já cheia**. A regra só confere o que for gravado **depois**. O que já estava errado continua lá até alguém mexer.

> [!analogia] Capacete obrigatório
>
> A obra passou a exigir capacete. Na primeira semana, o fiscal só **avisa**. Depois, dá um prazo a quem já trabalhava lá. Só então barra na porta. Barrar todo mundo no primeiro dia para a obra.

```animacao
capacete-obrigatorio-mongodb
```

## Quem está fora da regra?

```js mongosh
db.produtos.insertMany([
  { _id: 1, nome: "Caneca", preco: 30 },
  { _id: 2, nome: "Boné", preco: "50" },
  { _id: 3, preco: 180 }
]).acknowledged
const regra = { $jsonSchema: {
  bsonType: "object", required: ["nome", "preco"],
  properties: { nome: { bsonType: "string" }, preco: { bsonType: "number", minimum: 0 } }
} }
db.produtos.find({ $nor: [regra] })
```

O resultado:

```text resposta
[ { _id: 2, nome: 'Boné', preco: '50' }, { _id: 3, preco: 180 } ]
```

O `$nor` pede "as que **não** cumprem". Duas fichas para consertar.

## Primeiro, só avisar

```js mongosh
db.runCommand({ collMod: "produtos", validator: regra, validationAction: "warn" }).ok
db.produtos.insertOne({ _id: 4, nome: "Chaveiro" }).acknowledged
```

O resultado:

```text resposta
1
true
```

A ficha 4, sem preço, **entrou**. O banco só anotou no [registro](/conceitos/logs-do-mongodb). Deixe assim por alguns dias e veja qual programa ainda grava errado.

## Depois, recusar

```js mongosh
db.runCommand({ collMod: "produtos", validationAction: "error", validationLevel: "moderate" }).ok
db.produtos.updateOne({ _id: 2 }, { $set: { cor: "azul" } }).modifiedCount
db.produtos.updateOne({ _id: 1 }, { $set: { preco: "caro" } })
```

O resultado:

```text resposta
1
1
Uncaught:
MongoServerError: Plan executor error during update :: caused by :: Document failed validation
```

- O Boné já era inválido, e a mudança passou.
- A Caneca era válida, e o banco **não deixou** estragar.

| `validationLevel` | Confere |
| --- | --- |
| `strict` (padrão) | Toda gravação |
| `moderate` | Fichas novas e as antigas que já eram válidas |
| `off` | Nada |

## Consertar e fechar

```js mongosh
db.produtos.updateMany({ preco: { $type: "string" } }, [{ $set: { preco: { $toDouble: "$preco" } } }]).modifiedCount
db.produtos.updateMany({ nome: { $exists: false } }, { $set: { nome: "Sem nome" } }).modifiedCount
db.produtos.updateMany({ preco: { $exists: false } }, { $set: { preco: 0 } }).modifiedCount
db.produtos.countDocuments({ $nor: [regra] })
db.runCommand({ collMod: "produtos", validationLevel: "strict" }).ok
```

O resultado:

```text resposta
1
1
1
0
1
```

Zero fichas fora da regra. Agora, `strict`.

> [!nao] Ligar `error` com `strict` de primeira
>
> Fichas antigas e inválidas passam a dar erro em **qualquer** mudança, até na de um campo que não tem nada a ver. Os clientes mais antigos são os primeiros a reclamar.

> [!atencao] Inventar valor é uma decisão
>
> Colocar preço `0` para passar na regra pode fazer alguém comprar de graça. Prefira marcar a ficha como `revisar: true` e tirar da loja até alguém olhar.
