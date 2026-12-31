> [!definicao]
>
> Um **prazo** (*timeout*) diz até quando vale a pena esperar. O `maxTimeMS` é o prazo que o **próprio banco** cumpre: passou, ele para de trabalhar.

> [!analogia] Pedido na lanchonete
>
> O cliente esperou dez minutos e **foi embora**. A cozinha, sem saber, continua fritando. O próximo espera por um lanche que ninguém vai comer. O prazo é o garçom que grita: "**cancela** a mesa 4!".

```animacao
cancela-a-mesa-quatro-mongodb
```

## Com prazo

```js prazo.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const c = cliente.db().collection("pedidos");
await c.insertMany(Array.from({ length: 60000 }, (_, i) => ({ i, texto: "pedido " + i })));
const pesada = { $expr: { $regexMatch: { input: { $concat: ["$texto", "$texto"] }, regex: "9.*8.*7.*6.*5$" } } };

for (const prazo of [5, 10000]) {
  const t = performance.now();
  const r = await c.find(pesada).maxTimeMS(prazo).toArray().then((x) => `${x.length} fichas`, (e) => e.codeName);
  console.log(`prazo de ${prazo} ms:`, r, `(${performance.now() - t < 40 ? "parou logo" : "foi até o fim"})`);
}
await cliente.close();
```

```bash
node prazo.mjs
```

```text saída
prazo de 5 ms: MaxTimeMSExpired (parou logo)
prazo de 10000 ms: 0 fichas (foi até o fim)
```

## Um prazo para todos

Desde o MongoDB 8.0, dá para definir o padrão das **leituras** do servidor inteiro:

```js exemplo
db.adminCommand({ setClusterParameter: { defaultMaxTimeMS: { readOperations: 5000 } } })
```

Quem precisar de mais pede na própria consulta. O relatório noturno, por exemplo, usa `maxTimeMS(600000)`.

## Os prazos do driver

| Ajuste | Até quando esperar |
| --- | --- |
| `serverSelectionTimeoutMS` | Por um servidor disponível (padrão: 30 s) |
| `waitQueueTimeoutMS` | Por uma conexão livre do pool (padrão: sem limite) |
| `socketTimeoutMS` | Pela resposta, com a conexão aberta (padrão: sem limite) |
| `maxTimeMS` | Pelo trabalho do banco |

O prazo de dentro deve ser **menor** que o de fora. Se a página desiste em 10 s, o banco deve desistir antes, em 5.

## A bola de neve

**Como um banco lento vira um banco caído**

```fluxo
Fica lento -> As pessoas apertam F5 -> O programa tenta de novo -> O dobro de pedidos -> Mais lento ainda
```

Três freios:

- **Poucas** tentativas (duas ou três), com pausas que **crescem** e variam um pouco.
- Um [disjuntor](/conceitos/circuit-breaker): depois de muitas falhas, pare de tentar por alguns segundos.
- **Recusar cedo**, com um 503, quando a fila passa de um tamanho.

O MongoDB também se defende. Quando está cheio, dá menos prioridade às operações **longas**, para as curtas passarem. Nas versões recentes, pode recusar novas conexões, em vez de aceitar todas e travar.

```ramos
O que fazer com quem passou do prazo?
Uma lista ou busca -> Mostre "tente de novo". Não repita sozinho
Uma gravação com chave única -> Pode repetir: não duplica
Um relatório -> Mande para uma fila, e avise quando ficar pronto
```

> [!nao] Fechar a aba não cancela
>
> Quando a pessoa desiste, a consulta continua rodando no banco. Só o `maxTimeMS`, ou um `AbortSignal` passado ao driver, a interrompe.

> [!atencao] Comece folgado
>
> Ponha 10 segundos em tudo hoje. Quase nada vai estourar, e a consulta que levaria três minutos já não derruba ninguém. Depois, vá apertando.
