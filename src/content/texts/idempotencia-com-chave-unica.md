> [!definicao]
>
> Uma operação é **idempotente** quando fazê-la duas vezes dá o mesmo que fazer uma. Com uma **chave única** por pedido, qualquer gravação pode ficar assim.

> [!analogia] Botão do elevador
>
> Apertar cinco vezes não chama cinco elevadores. O botão já está **aceso**. Um botão de "pagar" sem isso cobra cinco vezes.

```animacao
botao-do-elevador-mongodb
```

## De onde vem a repetição

- A pessoa clica duas vezes.
- O celular perde o sinal, e o aplicativo tenta de novo.
- A fila entrega a mesma mensagem outra vez.
- O serviço de pagamento avisa duas vezes.

O [retryable write](/conceitos/retryable-writes-e-reads) só cobre a rede entre o driver e o banco. Isto aqui cobre o caminho **inteiro**.

## A chave no pedido

```js cobrar.mjs
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";

const cliente = new MongoClient(process.env.MONGODB_URI);
const cobrancas = cliente.db().collection("cobrancas");

async function cobrar(chave, valor) {
  try {
    const nova = { _id: chave, valor, estado: "feita", numero: Math.floor(valor * 7) };
    await cobrancas.insertOne(nova);
    return { ...nova, repetida: false };
  } catch (erro) {
    if (erro.code !== 11000) throw erro;
    return { ...(await cobrancas.findOne({ _id: chave })), repetida: true };
  }
}

const chave = randomUUID(); // nasce na tela, uma vez, quando o botão aparece
const respostas = await Promise.all([cobrar(chave, 65), cobrar(chave, 65), cobrar(chave, 65)]);
console.log("feitas:", respostas.filter((r) => !r.repetida).length, "| repetidas:", respostas.filter((r) => r.repetida).length);
console.log("mesmo número para todos:", new Set(respostas.map((r) => r.numero)).size === 1);
console.log("no banco:", await cobrancas.countDocuments());
await cliente.close();
```

```bash
node cobrar.mjs
```

```text saída
feitas: 1 | repetidas: 2
mesmo número para todos: true
no banco: 1
```

Três chamadas **ao mesmo tempo**, uma cobrança, e as três receberam a mesma resposta. O `_id` é único por natureza, então nem foi preciso criar índice.

## Quem gera a chave

```ramos
De onde vem o pedido?
Da tela -> Um UUID criado ao abrir o formulário
De um webhook -> O id do evento, que já vem nele
De uma fila -> O id da mensagem
De uma rotina diária -> A data, como "fechamento-2026-08-10"
```

Se a chave nascer **no servidor**, cada tentativa ganha uma nova e a proteção some.

## Quando há mais passos

Se o trabalho tem várias etapas, grave primeiro a chave com `estado: "andando"`. A segunda chamada vê que já há uma em curso e responde "aguarde". Ao terminar, o estado vira `"feita"`, com a resposta guardada.

Um [índice TTL](/conceitos/indice-ttl) apaga as chaves depois de alguns dias. Ninguém repete um clique depois de uma semana.

> [!nao] Mesma chave, outro valor
>
> A chave é igual, mas agora o valor é 90. Não devolva a resposta antiga calado: guarde também o que foi pedido, compare e responda com um erro.

> [!atencao] Muita coisa já é idempotente
>
> `{ $set: { estado: "pago" } }` pode rodar dez vezes. `{ $inc: { saldo: 10 } }`, não. Prefira gravar **o resultado** a gravar a diferença, quando der.
