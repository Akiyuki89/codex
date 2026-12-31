> [!definicao]
>
> Uma **fila** separa quem **pede** de quem **faz**. O Worker que atende a pessoa grava uma mensagem, "mande o recibo do pedido 87", e responde. Outro trecho de código lê a mensagem **quando puder** e manda o recibo. Se ele falhar, a mensagem volta.

> [!analogia] A comanda no varal da cozinha
>
> O garçom prende a comanda no varal e volta ao salão. Ele não fica olhando o cozinheiro. Num sábado cheio, o varal enche, os pratos demoram mais, e **nenhum pedido se perde**. Sem varal, o décimo cliente ouviria "a cozinha está ocupada, tente mais tarde".

```animacao
varal-de-comandas-cloudflare
```

## Os dois lados

```js index.js
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

export default {
  // produtor: atende a pessoa
  async fetch(request, env) {
    const pedido = Number(new URL(request.url).pathname.slice(1));
    await env.RECIBOS.send({ pedido });                       // espera só a fila confirmar que guardou
    return new Response(`pedido ${pedido} recebido\n`, { status: 202 });
  },

  // consumidor: a Cloudflare chama quando há mensagens
  async queue(lote) {
    console.log(`chegou um lote com ${lote.messages.length}`);
    for (const m of lote.messages) {
      await espera(300);                                      // o trabalho demorado
      console.log("recibo enviado, pedido", m.body.pedido);
      m.ack();                                                // feito: pode riscar
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "loja",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "queues": {
    "producers": [{ "binding": "RECIBOS", "queue": "recibos" }],
    "consumers": [{ "queue": "recibos", "max_batch_size": 10, "max_batch_timeout": 1 }]
  }
}
```

```text três pedidos, com o tempo de cada resposta
pedido 1 recebido | menos de 0,15 s
pedido 2 recebido | menos de 0,15 s
pedido 3 recebido | menos de 0,15 s

no consumidor:
chegou um lote com 3
recibo enviado, pedido 1
recibo enviado, pedido 2
recibo enviado, pedido 3
```

O trabalho levou quase um segundo ao todo. Cada pessoa esperou bem menos, porque o recibo ficou para depois.

## Criar de verdade

```bash
npx wrangler queues create recibos
npx wrangler deploy
```

Produtor e consumidor podem estar em Workers **separados**: cada um declara só a sua metade no arquivo de configuração.

## O que a fila promete

| Promessa | O que isso pede de você |
| --- | --- |
| Entrega **pelo menos uma vez** | A mesma mensagem pode vir duas vezes: confira antes de repetir |
| Guarda enquanto ninguém confirma | Até 24 horas no grátis e 4 dias no pago, ajustável até 14 |
| **Não** promete ordem | A mensagem 3 pode chegar antes da 2 |

Conferir antes de repetir tem nome: **idempotência**. O jeito mais comum é gravar o número do pedido numa tabela com chave única. Se já está lá, risque e siga.

## O que pôr na mensagem

Cada mensagem tem até **128 KB**. Mande o **número** da coisa, e não a coisa:

| Evite | Prefira |
| --- | --- |
| O PDF inteiro | O nome do arquivo no R2 |
| Nome, endereço e CPF | O número do pedido, para buscar no banco |

A segunda linha também ajuda com a lei: o dado pessoal fica num lugar só.

## Atrasar de propósito

```js trecho
await env.RECIBOS.send({ pedido, tipo: "avaliacao" }, { delaySeconds: 3600 });   // daqui a 1 hora
```

O máximo é de 24 horas. Para "daqui a uma semana", veja o [Workflows](/conceitos/cloudflare-workflows).

## Preço

De **dezembro de 2026**. Cada mensagem costuma gastar **três** operações: gravar, ler e apagar.

| | Grátis | Pago |
| --- | --- | --- |
| Operações | 10 mil por dia | 1 milhão por mês, depois US$ 0,40 por milhão |
| Mensagens na prática | Umas 3.300 por dia | Umas 333 mil por mês antes de cobrar |

Mensagem acima de 64 KB conta como duas.

```ramos
A pessoa precisa do resultado agora?
Olhe para a tela
Sim, ela espera por ele -> faça na hora, sem fila
Não, e se falhar tudo bem -> ctx.waitUntil
Não, e não pode se perder -> fila
Não, e são vários passos -> Workflow
```

> [!nao] Fila não é ctx.waitUntil
>
> O `waitUntil` deixa um trabalho curto continuar depois da resposta. Se o Worker for interrompido, **ninguém tenta de novo**. A fila guarda a mensagem em disco, e a tentativa se repete.

> [!atencao] Vigie o tamanho da fila
>
> Fila que só cresce é um aviso: quem faz está mais lento do que quem pede, ou está quebrado. No painel, a página da fila mostra o acúmulo (*backlog*). Crie um [alerta](/conceitos/avisos-da-cloudflare) antes que o prazo de guarda acabe e as mensagens sumam.
