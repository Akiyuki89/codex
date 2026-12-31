> [!definicao]
>
> No padrão **outbox** (caixa de saída), o aviso a ser enviado é **gravado no mesmo banco**, junto com o dado. Outro processo o envia depois.

> [!analogia] Bandeja de correspondência
>
> Você assina o contrato e, **no mesmo gesto**, põe a carta na bandeja de saída. O mensageiro passa e leva. Se ele faltar hoje, a carta continua lá. Ninguém precisa lembrar.

```animacao
bandeja-de-saida-mongodb
```

## O problema

**Dois sistemas, um buraco**

```fluxo
Grava o pedido no banco
O programa cai
A mensagem para a fila nunca sai
O estoque não sabe da venda
```

Trocar a ordem não resolve: aí avisa de um pedido que não existe.

## O jeito do MongoDB: o aviso dentro da ficha

Como a escrita em **uma ficha** é atômica, o aviso pode ir junto, sem transação:

```js outbox.mjs
import { MongoClient, ObjectId } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const pedidos = cliente.db().collection("pedidos");
await pedidos.createIndex({ "avisos.em": 1 });

const criarPedido = (total) => pedidos.insertOne({
  total,
  avisos: [{ id: new ObjectId(), tipo: "pedido.criado", em: new Date() }],
});

async function enviarPendentes(publicar) {
  let enviados = 0;
  for await (const p of pedidos.find({ "avisos.0": { $exists: true } }).sort({ "avisos.em": 1 })) {
    for (const aviso of p.avisos) {
      await publicar({ id: aviso.id.toString(), tipo: aviso.tipo, pedido: p._id.toString(), total: p.total });
      await pedidos.updateOne({ _id: p._id }, { $pull: { avisos: { id: aviso.id } } });
      enviados++;
    }
  }
  return enviados;
}

await criarPedido(65);
await criarPedido(30);

const filaQueixosa = async () => { throw new Error("fila fora do ar"); };
await enviarPendentes(filaQueixosa).catch((e) => console.log("primeira tentativa:", e.message));

const recebidos = [];
console.log("segunda tentativa:", await enviarPendentes(async (m) => recebidos.push(m.total)), "enviados", recebidos);
console.log("terceira:", await enviarPendentes(async () => {}), "enviados");
await cliente.close();
```

```bash
node outbox.mjs
```

```text saída
primeira tentativa: fila fora do ar
segunda tentativa: 2 enviados [ 65, 30 ]
terceira: 0 enviados
```

A fila caiu, e **nada se perdeu**: os avisos esperaram na ficha.

## Se são várias coleções

Quando o dado e o aviso não cabem na mesma ficha, uma coleção `saida` e uma [transação](/conceitos/transacao-com-varios-documentos) gravam os dois juntos.

## Quem leva a correspondência

| Jeito | Demora |
| --- | --- |
| Uma rotina que olha a cada poucos segundos | Segundos |
| Um [change stream](/conceitos/change-streams), que avisa na hora | Quase nenhuma |
| Os dois: o stream para ser rápido, a rotina para não perder | O mais seguro |

## Ao menos uma vez

Entre publicar e apagar o aviso, o processo pode cair. Na volta, publica **de novo**. Por isso cada aviso tem um `id`: quem recebe guarda os que já tratou, como na [chave de idempotência](/conceitos/idempotencia-com-chave-unica).

> [!nao] Publicar dentro da transação
>
> A transação pode ser desfeita ou rodar duas vezes. A mensagem que já saiu não volta. Dentro dela, só **grave** o aviso.

> [!atencao] Olhe os encalhados
>
> Um aviso com mais de cinco minutos quer dizer que o mensageiro parou. É um ótimo [alerta](/conceitos/alertas-do-mongodb): `pedidos.countDocuments({ "avisos.em": { $lt: cincoMinutosAtras } })`.
