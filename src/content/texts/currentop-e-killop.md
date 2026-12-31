> [!definicao]
>
> O **`$currentOp`** lista as operações em andamento. O **`killOp`** pede que uma delas pare.

> [!analogia] Fila da impressora
>
> A sua folha não sai. Você abre a fila e vê: alguém mandou imprimir **900 páginas**. Dá para cancelar aquele trabalho, sem desligar a impressora e sem cancelar os outros.

```animacao
fila-da-impressora-mongodb
```

## Achar a demorada

Uma operação lenta, de propósito, em outro terminal:

```js demorada.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, { appName: "relatorio" });
const c = cliente.db().collection("vendas");
await c.insertMany(Array.from({ length: 20000 }, (_, i) => ({ i })));
await c.aggregate([
  { $lookup: { from: "vendas", let: { i: "$i" }, pipeline: [{ $match: { $expr: { $gt: [{ $add: ["$i", "$$i"] }, 1e9] } } }], as: "x" } },
  { $match: { x: { $ne: [] } } },
]).maxTimeMS(60000).toArray().catch((e) => console.log("relatório parou:", e.codeName));
await cliente.close();
```

```js achar.js
const lentas = db.getSiblingDB("admin").aggregate([
  { $currentOp: { allUsers: true } },
  { $match: { active: true, secs_running: { $gte: 1 }, appName: { $exists: true }, "command.hello": { $exists: false } } },
  { $project: { opid: 1, appName: 1, secs_running: 1, ns: 1, planSummary: 1 } },
]).toArray();
lentas.forEach((x) => print(x.appName, "|", x.ns, "|", x.planSummary, "|", Number(x.secs_running), "s"));
lentas.filter((x) => x.appName === "relatorio").forEach((x) => db.adminCommand({ killOp: 1, op: x.opid }));
```

```bash
node demorada.mjs &
sleep 3
mongosh --quiet --file achar.js
wait
```

```text saída
relatório parou: Interrupted
relatorio | loja.vendas | COLLSCAN | 4 s
```

A condição `command.hello` tira da lista o próprio driver, que mantém uma conversa aberta com o servidor. O programa recebeu o erro `Interrupted` e seguiu a vida.

## O que pode e o que não pode

```ramos
Encerro?
Um find ou aggregate seu, há minutos -> Sim
updateMany no meio -> Para, e as fichas já mudadas ficam mudadas
Criação de índice -> Use dropIndexes no índice, e não killOp
Operação interna: replicação, "conn" sem appName -> Não toque
Não sei o que é -> Descubra primeiro. Pergunte no canal do time
```

## Evitar que precise

Matar à mão é para emergências. O melhor é a operação ter **prazo**:

```js trecho
await pedidos.find(filtro).maxTimeMS(3000).toArray();
```

Passou de três segundos, o banco a encerra sozinho. Veja [Prazos e sobrecarga](/conceitos/prazos-e-sobrecarga-no-mongodb).

> [!nao] Matei, e voltou
>
> O programa **tenta de novo**, ou a pessoa aperta F5. A consulta reaparece com outro número. Encerrar alivia por um instante. O conserto é o índice, ou tirar do ar a tela que a chama.

> [!atencao] Para achar o dono
>
> `appName` diz o sistema, e `client` diz o endereço. Sem `appName`, você só descobre o dono perguntando para todo mundo.
