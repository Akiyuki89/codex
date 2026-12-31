> [!definicao]
>
> Com **retryable writes**, o driver **repete uma vez** a gravação que falhou por queda de rede ou troca de servidor. O banco reconhece a repetição e não grava em dobro.

> [!analogia] Protocolo do atendimento
>
> A ligação caiu. Você liga de novo e diz: "**protocolo 4471**". A atendente olha: "já está feito". Sem o número, ela abriria um segundo pedido.

```animacao
protocolo-do-atendimento-mongodb
```

## A dúvida que ele resolve

**A resposta que não chegou**

```fluxo
O programa manda a gravação número 4471
O banco grava
A rede cai antes do ok
O driver manda de novo, com o mesmo número
O banco vê que o 4471 já foi feito e devolve o ok
```

Sem o número, haveria duas cobranças.

## Ver funcionando

O banco de testes tem um modo de provocar falhas. Mandamos ele derrubar a conexão na próxima inserção:

```js queda.mjs
import { MongoClient } from "mongodb";

async function testar(retryWrites) {
  const cliente = new MongoClient(process.env.MONGODB_URI, { retryWrites, appName: "queda" });
  const pedidos = cliente.db().collection("pedidos");
  await pedidos.deleteMany({});
  await cliente.db("admin").command({
    configureFailPoint: "failCommand", mode: { times: 1 },
    data: { failCommands: ["insert"], closeConnection: true, appName: "queda" },
  });
  try {
    await pedidos.insertOne({ total: 65 });
    console.log("retryWrites", retryWrites, "->", await pedidos.countDocuments(), "pedido");
  } catch (e) {
    console.log("retryWrites", retryWrites, "->", e.name);
  }
  await cliente.close();
}

await testar(true);
await testar(false);
```

```bash
node queda.mjs
```

```text saída
retryWrites true -> 1 pedido
retryWrites false -> MongoNetworkError
```

A mesma queda: com a proteção, o programa **nem percebeu**. (O comando `configureFailPoint` só existe em servidores ligados em modo de teste.)

## O que entra e o que não entra

| Operação | Repete sozinha? |
| --- | --- |
| `insertOne`, `insertMany`, `updateOne`, `deleteOne`, `findOneAndUpdate` | Sim |
| `bulkWrite` só com operações de uma ficha | Sim |
| `updateMany`, `deleteMany` | **Não** |
| Leituras: `find`, `aggregate`, `countDocuments` | Sim |
| Qualquer uma com `w: 0` | Não |

## O limite: uma vez

O driver tenta **mais uma** vez. Se a troca de servidor demorar mais, o erro chega até você, e a decisão é sua: veja [erros e tentativas](/conceitos/erros-e-tentativas-no-mongodb).

E ele só conhece **a chamada**. Se o seu programa inteiro repetir a tarefa, são chamadas novas, com números novos. Para isso, existe a [chave de idempotência](/conceitos/idempotencia-com-chave-unica).

> [!nao] `retryWrites=false` copiado de um tutorial
>
> Aparece em endereços feitos para serviços que imitam o MongoDB e não têm esse recurso. No MongoDB de verdade, tire isso.

> [!atencao] `updateMany` com um filtro esperto
>
> Se o próprio filtro exclui o que já mudou, como `{ estado: "aberto" }` virando `"fechado"`, você pode repetir à vontade, sem estragar.
