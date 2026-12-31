> [!definicao]
>
> O **driver** é a biblioteca oficial que traduz o seu JavaScript para a língua do banco. O pacote se chama `mongodb`.

> [!analogia] Intérprete
>
> Você fala português, e o cliente, japonês. O intérprete **não decide** nada por você: só leva e traz, sem errar. E você contrata **um**, e não um novo para cada frase.

```animacao
interprete-mongodb
```

## Instalar

```bash instalar
npm install mongodb
```

A versão 8 pede o Node.js 22.24 ou mais novo.

## Um programa completo

```js app.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);

try {
  const livros = cliente.db().collection("livros");

  const { insertedId } = await livros.insertOne({ titulo: "O Mar", paginas: 180, lido: false });
  console.log("criou:", typeof insertedId.toString());

  await livros.insertMany([
    { titulo: "Café", paginas: 90, lido: true },
    { titulo: "A Ilha", paginas: 320, lido: false },
  ]);

  const curtos = await livros
    .find({ paginas: { $lt: 200 } }, { projection: { _id: 0, titulo: 1 } })
    .sort({ titulo: 1 })
    .toArray();
  console.log("curtos:", curtos);

  const r = await livros.updateOne({ titulo: "O Mar" }, { $set: { lido: true } });
  console.log("mudou:", r.modifiedCount);

  console.log("lidos:", await livros.countDocuments({ lido: true }));
} finally {
  await cliente.close();
}
```

```bash
node app.mjs
```

```text saída
criou: string
curtos: [ { titulo: 'Café' }, { titulo: 'O Mar' } ]
mudou: 1
lidos: 2
```

Não há um `connect()`: o driver conecta sozinho na primeira operação. O `cliente.db()`, sem nome, usa o banco que está no [endereço](/conceitos/string-de-conexao-do-mongodb).

## As diferenças para o mongosh

| No mongosh | No Node.js |
| --- | --- |
| `db.livros.find()` já mostra | `await livros.find().toArray()` |
| Sem `await` | `await` em **tudo** |
| `db.livros.find({}, { titulo: 1 })` | `find({}, { projection: { titulo: 1 } })` |
| `use loja` | `cliente.db("loja")` |

## Muitos resultados

`toArray()` traz **tudo** para a memória. Para percorrer uma coleção grande, use o cursor:

```js exemplo
for await (const livro of livros.find()) {
  await processar(livro);
}
```

## Onde guardar o endereço

Em um arquivo `.env`, fora do Git, lido com `node --env-file=.env app.mjs`. Nunca escreva a senha no código.

> [!nao] `projection` esquecido
>
> `find({}, { titulo: 1 })` não dá erro no driver. A opção é ignorada, e você recebe as fichas inteiras. Escreva `{ projection: { titulo: 1 } }`.

> [!atencao] Driver ou Mongoose?
>
> O driver é direto e fino. O [Mongoose](/conceitos/mongoose-esquema-e-modelo) acrescenta esquemas e validação. Para aprender, comece pelo driver: tudo o que você viu no mongosh vale igual.
