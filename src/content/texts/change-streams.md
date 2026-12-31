> [!definicao]
>
> Um **change stream** é um canal aberto com o banco. A cada ficha criada, alterada ou apagada, o MongoDB **manda um aviso** para quem está ouvindo.

> [!analogia] Campainha
>
> Sem campainha, você vai à porta a cada minuto ver se chegou alguém. Com ela, faz as suas coisas e **só levanta quando toca**. O change stream é a campainha do banco.

```animacao
campainha-da-porta-mongodb
```

## Ouvir

```js ouvir.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pedidos = cliente.db().collection("pedidos");

const canal = pedidos.watch([], { fullDocument: "updateLookup" });
canal.on("change", (m) => {
  console.log(m.operationType, m.documentKey._id, m.updateDescription?.updatedFields ?? m.fullDocument ?? "");
});

await new Promise((r) => setTimeout(r, 300)); // espera o canal abrir
await pedidos.insertOne({ _id: 1, estado: "aberto", total: 80 });
await pedidos.updateOne({ _id: 1 }, { $set: { estado: "pago" } });
await pedidos.deleteOne({ _id: 1 });

await new Promise((r) => setTimeout(r, 500));
await canal.close();
await cliente.close();
```

```bash
node ouvir.mjs
```

```text saída
insert 1 { _id: 1, estado: 'aberto', total: 80 }
update 1 { estado: 'pago' }
delete 1 
```

Quem grava não sabe que alguém está ouvindo. Pode ser outro programa, em outra linguagem.

## O que vem no aviso

| Campo | O que diz |
| --- | --- |
| `operationType` | `insert`, `update`, `replace`, `delete`... |
| `documentKey` | O `_id` da ficha |
| `updateDescription` | Só o que mudou |
| `fullDocument` | A ficha inteira. No `update`, só se você pedir |
| `_id` | O [marcador](/conceitos/resume-token), para continuar depois |

## Filtrar

O primeiro argumento é um pipeline. O banco descarta o que não interessa **antes** de mandar:

```js trecho
pedidos.watch([
  { $match: { operationType: "update", "updateDescription.updatedFields.estado": "pago" } },
]);
```

Dá para ouvir uma coleção, um banco inteiro (`db.watch()`) ou tudo (`cliente.watch()`).

## Para que serve

```ramos
Vale um change stream?
Atualizar a tela de quem está olhando -> Sim, junto com WebSocket
Mandar um e-mail quando o pedido é pago -> Sim, guardando o marcador
Copiar mudanças para um índice de busca -> Sim
Uma fila de tarefas com vários trabalhadores -> Não. Todos ouvem tudo; use uma fila
Mudar outro campo da mesma ficha -> Não. Mude os dois na mesma gravação
```

## Um canal por servidor, e não por pessoa

Cada `watch` ocupa uma **conexão** e faz o banco trabalhar. Com mil pessoas na tela, não abra mil canais. Abra **um** no servidor e repasse por WebSocket.

> [!nao] "The $changeStream stage is only supported on replica sets"
>
> O seu MongoDB local está sozinho. Ligue-o como um [replica set de um servidor](/conceitos/montar-um-replica-set). No Atlas, isso já vem pronto.

> [!atencao] Não é na hora exata
>
> O aviso espera a **maioria** dos servidores confirmar. Assim, você nunca reage a uma mudança que depois foi desfeita. São milissegundos, mas não conte com zero.
