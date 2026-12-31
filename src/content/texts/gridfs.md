> [!definicao]
>
> O **GridFS** é um jeito combinado de guardar arquivos no MongoDB. O driver **corta** o arquivo em pedaços pequenos, grava cada um em uma ficha e os **junta** quando você lê.

> [!analogia] Mudança em caixas
>
> O guarda-roupa não passa na porta. Você o **desmonta**, numera as peças e leva em caixas. Na casa nova, monta pela ordem dos números. Uma folha à parte diz quantas caixas são.

```animacao
mudanca-em-caixas-mongodb
```

## Guardar e ler

```js arquivos.mjs
import { createReadStream, createWriteStream, writeFileSync, statSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { GridFSBucket, MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const balde = new GridFSBucket(db, { bucketName: "fotos" });

writeFileSync("original.bin", Buffer.alloc(20 * 1024 * 1024, "codex")); // 20 MB: não cabe em uma ficha

const envio = balde.openUploadStream("ferias.bin", { metadata: { dono: "ana", tipo: "image/png" } });
await pipeline(createReadStream("original.bin"), envio);

await pipeline(balde.openDownloadStream(envio.id), createWriteStream("copia.bin"));
console.log("iguais no tamanho:", statSync("original.bin").size === statSync("copia.bin").size);

const ficha = await db.collection("fotos.files").findOne({ _id: envio.id });
console.log(ficha.filename, ficha.length, "bytes, pedaços de", ficha.chunkSize);
console.log("pedaços:", await db.collection("fotos.chunks").countDocuments({ files_id: envio.id }));

let trecho = "";
for await (const p of balde.openDownloadStream(envio.id, { start: 5, end: 15 })) trecho += p;
console.log("bytes 5 a 15:", trecho);

await balde.delete(envio.id);
console.log("sobraram:", await db.collection("fotos.chunks").countDocuments());
await cliente.close();
```

```bash
node arquivos.mjs && cmp original.bin copia.bin && echo "idênticos"
```

```text saída
iguais no tamanho: true
ferias.bin 20971520 bytes, pedaços de 261120
pedaços: 81
bytes 5 a 15: codexcodex
sobraram: 0
idênticos
```

O arquivo passa em um **fluxo**: nunca está inteiro na memória.

## O que existe por dentro

| Coleção | Cada ficha é |
| --- | --- |
| `fotos.files` | Um arquivo: nome, tamanho, data e `metadata` |
| `fotos.chunks` | Um pedaço: `files_id`, o número `n` e os bytes |

São coleções comuns. Para listar as fotos da Ana, é um `find({ "metadata.dono": "ana" })` em `fotos.files`.

## Quando faz sentido

```ramos
Devo usar GridFS?
O arquivo cabe em uma ficha (alguns KB, como um ícone) -> Grave como binário na ficha
Arquivos maiores, poucos, com cópia junto do banco -> GridFS
Fotos e vídeos de um site -> Fora do banco
Preciso mudar o arquivo aos pedaços -> Não. O GridFS só troca inteiro
```

O artigo sobre [arquivos no banco ou fora dele](/conceitos/arquivos-no-banco-ou-fora) faz essa conta.

> [!nao] Apagar só a ficha
>
> Um `deleteOne` em `fotos.files` deixa os **pedaços órfãos** para sempre, ocupando espaço. Use `balde.delete(id)`, que apaga os dois lados.

> [!atencao] Duas gravações, e não uma
>
> Se o programa cair no meio do envio, sobram pedaços sem ficha. No erro, chame `envio.abort()`. O GridFS também não funciona dentro de transações.
