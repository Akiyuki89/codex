> [!definicao]
>
> O **resume token** é um marcador que vem em cada aviso do [change stream](/conceitos/change-streams). Com ele, o programa reabre o canal e recebe **tudo o que aconteceu enquanto estava fora**.

> [!analogia] Marcador de página
>
> Você lê, põe o marcador e dorme. No dia seguinte, abre **ali**. Sem ele, ou relê tudo, ou pula um capítulo. Só não deixe para depois de a biblioteca **recolher o livro**.

```animacao
marcador-da-novela-mongodb
```

## O leitor que não perde nada

```js leitor.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const pedidos = db.collection("pedidos");
const marcadores = db.collection("marcadores");

export async function ler(quantos) {
  const salvo = await marcadores.findOne({ _id: "leitor-de-pedidos" });
  const canal = pedidos.watch([], salvo ? { resumeAfter: salvo.token } : {});
  if (!salvo) {
    await canal.tryNext(); // abre o canal agora
    await guardar(canal.resumeToken);
  }
  for (let i = 0; i < quantos; i++) {
    const m = await canal.next();
    console.log("  tratei o pedido", m.documentKey._id);
    await guardar(m._id);
  }
  await canal.close();
}

const guardar = (token) =>
  marcadores.updateOne({ _id: "leitor-de-pedidos" }, { $set: { token, em: new Date() } }, { upsert: true });

console.log("ligado:");
await ler(0);
await pedidos.insertOne({ _id: 1 });
await ler(1);

console.log("desligado: chegam 2 e 3");
await pedidos.insertMany([{ _id: 2 }, { _id: 3 }]);

console.log("ligado de novo:");
await ler(2);
await cliente.close();
```

```bash
node leitor.mjs
```

```text saída
ligado:
  tratei o pedido 1
desligado: chegam 2 e 3
ligado de novo:
  tratei o pedido 2
  tratei o pedido 3
```

Os pedidos 2 e 3 entraram com o leitor desligado. Mesmo assim, chegaram.

## Depois, e não antes

**A ordem certa**

```fluxo
Recebe o aviso -> Trata -> Guarda o marcador
```

Se você guarda **antes** e cai no meio, o aviso está perdido. Guardando **depois**, o pior caso é tratar **duas vezes**. Por isso, o tratamento precisa aguentar repetição, com uma [chave única](/conceitos/idempotencia-com-chave-unica).

## Quedas curtas

O driver já cuida: se a rede piscar ou o líder mudar, ele reabre o canal sozinho, com o último marcador. O seu só faz falta quando o **programa** reinicia.

## O histórico tem fim

Os avisos vêm do [oplog](/conceitos/oplog), um diário de tamanho fixo. Quando enche, o começo é apagado.

| O leitor ficou fora | O que acontece |
| --- | --- |
| Menos do que o oplog guarda | Continua de onde parou |
| Mais do que isso | Erro `ChangeStreamHistoryLost` (286) |

Veja quantas horas cabem:

```js exemplo
db.getReplicationInfo().timeDiffHours
```

> [!nao] Ignorar o erro 286
>
> Recomeçar do agora, sem avisar ninguém, deixa um **buraco**. O certo: abra um canal novo, guarde o marcador, **releia a coleção inteira** e só então siga pelos avisos.

> [!atencao] Três jeitos de começar
>
> `resumeAfter` continua de um marcador. `startAfter` faz o mesmo, e funciona até depois de a coleção ter sido apagada. `startAtOperationTime` parte de uma hora, se ela ainda estiver no oplog.
