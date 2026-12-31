> [!definicao]
>
> Há **conflito de escrita** quando duas transações tentam mudar a **mesma ficha**. A segunda é cancelada com `WriteConflict` e pode recomeçar.

> [!analogia] Dois editores, a mesma página
>
> Os dois pegam a página 7 para corrigir. O primeiro já está com a caneta nela. O segundo não fica na fila: larga o que fez e **começa de novo**, com a página já corrigida.

```animacao
dois-editores-mongodb
```

## Provocar

```js conflito.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const contas = cliente.db().collection("contas");
await contas.insertOne({ _id: "ana", saldo: 100 });

const a = cliente.startSession();
const b = cliente.startSession();
a.startTransaction();
b.startTransaction();

await contas.updateOne({ _id: "ana" }, { $inc: { saldo: -10 } }, { session: a });
try {
  await contas.updateOne({ _id: "ana" }, { $inc: { saldo: -20 } }, { session: b });
} catch (erro) {
  console.log(erro.codeName, "| pode tentar de novo:", erro.hasErrorLabel("TransientTransactionError"));
}
await a.commitTransaction();
await b.abortTransaction().catch(() => {});
console.log("saldo:", (await contas.findOne({ _id: "ana" })).saldo);
await a.endSession();
await b.endSession();
await cliente.close();
```

```bash
node conflito.mjs
```

```text saída
WriteConflict | pode tentar de novo: true
saldo: 90
```

A etiqueta `TransientTransactionError` quer dizer: "a culpa não é sua, **tente de novo**".

## Com `withTransaction`, tudo se resolve

Dez saques ao mesmo tempo, na mesma conta:

```js dez.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const contas = cliente.db().collection("contas");
await contas.insertOne({ _id: "caio", saldo: 100 });
let tentativas = 0;

await Promise.all(Array.from({ length: 10 }, () =>
  cliente.withSession((session) => session.withTransaction(async () => {
    tentativas++;
    await contas.updateOne({ _id: "caio" }, { $inc: { saldo: -10 } }, { session });
  })),
));
console.log("saldo:", (await contas.findOne({ _id: "caio" })).saldo);
console.log(tentativas > 10 ? "houve conflitos, e o bloco rodou de novo" : "sem conflitos desta vez");
await cliente.close();
```

```bash
node dez.mjs
```

```text saída
saldo: 0
houve conflitos, e o bloco rodou de novo
```

O saldo bate. O preço foram as voltas a mais.

## Fora de transação

Um `updateOne` comum não recebe `WriteConflict`: o banco **espera e tenta** por conta própria. Só fica mais lento quando muita gente quer a mesma ficha.

## Diminuir

```ramos
Por que há tantos conflitos?
A transação demora -> Encurte: calcule antes, grave rápido
Todos mexem em um contador só -> Tire o contador da transação, ou divida em vários
Cada uma pega as fichas em uma ordem -> Sempre a mesma ordem, como por _id
Só precisava de uma ficha -> Troque por $inc com condição
```

Dividir um contador: em vez de `total`, dez fichas `total-0` a `total-9`. Cada escrita soma em uma sorteada, e a leitura soma as dez.

> [!nao] Repetir sem limite
>
> Um laço seu, que tenta para sempre, piora a disputa. O `withTransaction` desiste depois de 120 segundos. Se escrever o seu, ponha um número máximo e uma pausa que cresce.

> [!atencao] Ler sem travar
>
> Uma leitura dentro da transação não segura a ficha. Se a decisão depende de ela **não mudar**, grave algo nela, como `{ $inc: { versao: 1 } }`. Aí o conflito protege você.
