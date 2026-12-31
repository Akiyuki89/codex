> [!definicao]
>
> A **imagem de antes** (*pre-image*) é uma cópia da ficha como ela era antes da mudança. O change stream a entrega junto com o aviso, se a coleção estiver preparada.

> [!analogia] Foto antes da reforma
>
> O pedreiro diz "pintei de azul". E que cor era? Se ninguém **tirou foto antes**, já era. A foto precisa ser tirada antes: não dá para pedir depois.

```animacao
foto-antes-da-reforma-mongodb
```

## Ligar

```js mongosh
db.createCollection("produtos", { changeStreamPreAndPostImages: { enabled: true } })
```

O resultado:

```text resposta
{ ok: 1 }
```

Em uma coleção que já existe, use `db.runCommand({ collMod: "produtos", changeStreamPreAndPostImages: { enabled: true } })`. Só vale das próximas mudanças em diante.

## Pedir

```js precos.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const produtos = cliente.db().collection("produtos");

const canal = produtos.watch([], {
  fullDocument: "whenAvailable",
  fullDocumentBeforeChange: "whenAvailable",
});
await canal.tryNext();

await produtos.insertOne({ _id: "tv", preco: 2000 });
await produtos.updateOne({ _id: "tv" }, { $inc: { preco: -300 } });
await produtos.deleteOne({ _id: "tv" });

for (let i = 0; i < 3; i++) {
  const m = await canal.next();
  console.log(m.operationType.padEnd(7), "antes:", m.fullDocumentBeforeChange?.preco ?? "-", " depois:", m.fullDocument?.preco ?? "-");
}
await canal.close();
await cliente.close();
```

```bash
node precos.mjs
```

```text saída
insert  antes: -  depois: 2000
update  antes: 2000  depois: 1700
delete  antes: 1700  depois: -
```

Repare no `delete`: agora dá para saber **o que** foi apagado. Sem a opção, o aviso traria só o `_id`.

## As opções

| Valor | Se a cópia não existir |
| --- | --- |
| `whenAvailable` | Vem vazio |
| `required` | Dá erro |
| `updateLookup` (só no `fullDocument`) | Busca a ficha **agora** |

O `updateLookup` tem uma pegadinha: se a ficha mudou duas vezes depressa, o primeiro aviso já mostra o estado da **segunda** mudança. O `whenAvailable`, com as imagens ligadas, mostra o momento certo.

## Quanto tempo guardar

As cópias ficam em uma coleção do sistema e somem junto com o oplog. Dá para encurtar:

```js mongosh
db.adminCommand({
  setClusterParameter: { changeStreamOptions: { preAndPostImages: { expireAfterSeconds: 3600 } } }
}).ok
```

O resultado:

```text resposta
1
```

Cada mudança grava a ficha **inteira** de novo. Em uma coleção com fichas grandes e muitas mudanças, isso dobra a escrita. Ligue só onde precisar.

```ramos
Preciso do valor antigo?
Só saber o que mudou -> Não. updateDescription basta
Desfazer índices ou caches de algo apagado -> Sim
Histórico de preços para sempre -> Não é isto. Grave em uma coleção de histórico
```

> [!nao] A imagem de antes não é auditoria
>
> Ela não diz **quem** mudou e some em horas. Para um histórico de verdade, o seu programa grava quem, quando e o quê. Veja [auditoria](/conceitos/auditoria-do-mongodb).

> [!atencao] O limite de 16 MB
>
> O aviso com a ficha de antes **e** a de depois é um documento só. Duas fichas de 9 MB não cabem, e o canal para com erro. Mais um motivo para fichas pequenas.
