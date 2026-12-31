> [!definicao]
>
> Um erro do MongoDB costuma trazer um **número** (`code`), um **nome** (`codeName`) e, às vezes, **etiquetas** que dizem se vale tentar de novo.

> [!analogia] Luzes do painel
>
> A **amarela** do combustível pede um posto. A **vermelha** do óleo pede para parar **agora**. Tapar com fita as duas luzes não conserta nenhuma. Cada uma tem uma página no manual.

```animacao
luzes-do-painel-mongodb
```

## Provocar alguns

```js erros.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const mostrar = async (nome, f) => f().then(
  () => console.log(nome, "passou"),
  (e) => console.log(nome.padEnd(16), "|", e.code ?? "sem número", "|", e.codeName ?? e.name, "| repetir?", e.hasErrorLabel?.("RetryableWriteError") || e.hasErrorLabel?.("TransientTransactionError") || false),
);

await db.createCollection("contas", { validator: { saldo: { $gte: 0 } } });
await db.collection("contas").insertOne({ _id: 1, saldo: 10 });

await mostrar("chave repetida", () => db.collection("contas").insertOne({ _id: 1, saldo: 5 }));
await mostrar("contra a regra", () => db.collection("contas").updateOne({ _id: 1 }, { $inc: { saldo: -99 } }));
await mostrar("ficha enorme", () => db.collection("contas").insertOne({ saldo: 1, x: "x".repeat(17e6) }));
await mostrar("duas transações", async () => {
  const [a, b] = [cliente.startSession(), cliente.startSession()];
  a.startTransaction(); b.startTransaction();
  try {
    await db.collection("contas").updateOne({ _id: 1 }, { $inc: { saldo: 1 } }, { session: a });
    await db.collection("contas").updateOne({ _id: 1 }, { $inc: { saldo: 1 } }, { session: b });
  } finally { await a.abortTransaction().catch(() => {}); await b.abortTransaction().catch(() => {}); await a.endSession(); await b.endSession(); }
});
await cliente.close();

const longe = new MongoClient("mongodb://127.0.0.1:1", { serverSelectionTimeoutMS: 500 });
await mostrar("banco fora", () => longe.db().command({ ping: 1 }));
await longe.close();
```

```bash
node erros.mjs
```

```text saída
chave repetida   | 11000 | MongoServerError | repetir? false
contra a regra   | 121 | MongoServerError | repetir? false
ficha enorme     | 10334 | MongoServerError | repetir? false
duas transações  | 112 | WriteConflict | repetir? true
banco fora       | sem número | MongoServerSelectionError | repetir? false
```

Só o choque entre transações diz "pode repetir". Os três primeiros dariam o **mesmo** erro mil vezes. O último pode passar daqui a pouco, mas só se o servidor voltar.

## O dicionário

| Mensagem | Quer dizer | Olhe primeiro |
| --- | --- | --- |
| `MongoServerSelectionError` | Não achei servidor | Rede, IP liberado, nome no endereço |
| `E11000 duplicate key` | Já existe esse valor | O campo em `keyValue`. Mostre uma mensagem amiga |
| `NotWritablePrimary` | Este não é mais o primário | Troca de primário. O driver tenta de novo |
| `MaxTimeMSExpired` | Passou do prazo | Índice da consulta |
| `CursorNotFound` | O cursor venceu, parado por 10 min | Processe em lotes menores |
| `Sort exceeded memory limit` | Ordenou mais de 100 MB | Índice na ordem certa |
| `BSONObjectTooLarge` | Ficha acima de 16 MB | Lista que cresce sem parar |
| `Authentication failed` | Usuário, senha ou `authSource` | `?authSource=admin` |
| `WriteConflict` | Duas pessoas, a mesma ficha | Use `withTransaction`, que repete |

## Quando o servidor cai

```ramos
O mongod sumiu. Por quê?
dmesg mostra "Out of memory: Killed process" -> Faltou memória na máquina
Log com "No space left on device" -> Disco cheio
Log com "Received signal 15" -> Alguém, ou o sistema, mandou parar
Nenhuma linha de despedida -> kill -9, queda de energia ou máquina
"Fatal assertion" -> Guarde o log inteiro. Pode ser disco com defeito
```

> [!nao] `catch (e) { console.log("erro") }`
>
> O nome, o número e a etiqueta foram para o lixo. Registre o erro **inteiro**, com a operação que o causou. E responda algo honesto à pessoa: "tente de novo" só quando repetir ajuda.

> [!atencao] Trate três, e deixe o resto subir
>
> Chave repetida vira 409, dado contra a regra vira 400, banco fora vira 503. Os outros são **defeitos**: 500, com alerta. Um `catch` gigante só esconde.
