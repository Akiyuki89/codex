> [!definicao]
>
> Um **Workflow** é uma função longa dividida em **passos**. A Cloudflare grava o resultado de cada um. Se o passo 3 falha, ela tenta o 3 de novo, e **não refaz o 1 e o 2**. Entre dois passos, dá para esperar segundos ou meses.

> [!analogia] A reforma com caderno de obra
>
> Pedreiro, encanador, pintor. Cada etapa pronta ganha um visto no caderno. Se chove no dia da pintura, o pintor volta amanhã, e **ninguém derruba a parede para levantá-la de novo**. Se o mestre de obras troca, o novo abre o caderno e sabe onde parou.

```animacao
caderno-de-obra-cloudflare
```

## Um pedido em quatro passos

```js index.js
import { WorkflowEntrypoint } from "cloudflare:workers";

let tentativas = 0;                                           // só para o exemplo falhar duas vezes

export class Pedido extends WorkflowEntrypoint {
  async run(evento, passo) {
    const { numero } = evento.payload;

    const cobranca = await passo.do("cobrar", async () => {
      console.log("1. cobrando o pedido", numero);
      return { codigo: `C-${numero}` };                       // fica gravado
    });

    await passo.do("emitir nota", { retries: { limit: 5, delay: "1 second", backoff: "constant" }, timeout: "30 seconds" }, async () => {
      tentativas++;
      console.log("2. emitindo a nota, tentativa", tentativas);
      if (tentativas < 3) throw new Error("o sistema da nota não respondeu");
    });

    await passo.sleep("esperar a entrega", "2 seconds");      // na vida real: "7 days"

    return await passo.do("pedir avaliação", async () => {
      console.log("3. pedindo a avaliação, cobrança", cobranca.codigo);
      return "terminado";
    });
  }
}

export default {
  async fetch(request, env) {
    const numero = new URL(request.url).pathname.slice(1);
    if (request.method === "POST") {
      await env.PEDIDOS.create({ id: `pedido-${numero}`, params: { numero } });
      return new Response("começou\n", { status: 202 });
    }
    const { status, output } = await (await env.PEDIDOS.get(`pedido-${numero}`)).status();
    return Response.json({ status, output });
  },
};
```

```json wrangler.jsonc
{
  "name": "pedidos",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "workflows": [{ "name": "pedidos", "binding": "PEDIDOS", "class_name": "Pedido" }]
}
```

```text a nota falha duas vezes, e a cobrança acontece uma
começou
{"status":"running","output":null}
{"status":"complete","output":"terminado"}

1. cobrando o pedido 87
2. emitindo a nota, tentativa 1
2. emitindo a nota, tentativa 2
2. emitindo a nota, tentativa 3
3. pedindo a avaliação, cobrança C-87
```

"Cobrando" aparece **uma vez**. Sem Workflow, tentar tudo de novo cobraria a pessoa três vezes.

## As regras do passo

| Regra | Por quê |
| --- | --- |
| Tudo o que muda algo lá fora fica **dentro** de um `step.do` | Fora dele, o código roda de novo a cada retomada |
| Guarde o que precisa no **retorno** do passo | Variável solta some se o processo muda de máquina |
| Nome de passo fixo, sem data nem sorteio | O nome é a chave do que já foi feito |
| Um passo, um efeito | Se falhar, repete só aquele |

E a mais importante: um passo pode terminar o trabalho e cair **antes de gravar o visto**. Aí ele roda outra vez. Cobrança precisa de uma chave de idempotência, aquela que o meio de pagamento usa para reconhecer um pedido repetido.

## Desistir de propósito

Alguns erros não melhoram com o tempo:

```js trecho
import { NonRetryableError } from "cloudflare:workflows";

if (resposta.status === 402) throw new NonRetryableError("cartão recusado");
```

## Acompanhar

O painel mostra cada execução, com os passos, os tempos e os erros. Pelo terminal:

```bash
npx wrangler workflows instances list pedidos
npx wrangler workflows instances describe pedidos pedido-87
```

## Preço e limites

De **dezembro de 2026**:

| | Grátis | Pago |
| --- | --- | --- |
| Passos | 3 mil por dia | 500 mil por mês, depois US$ 0,80 por 100 mil |
| Execuções ao mesmo tempo | 100 | 50 mil |
| Passos numa execução | 1.024 | 10 mil, até 25 mil |
| Resultado de um passo | 1 MiB | 1 MiB |
| Maior espera | 5 anos | 5 anos |
| Histórico guardado | 3 dias | 7 dias, até 30 |

Também contam os pedidos, o processador e o espaço, como num Worker. Quem está **dormindo ou esperando** não ocupa vaga de execução nem processador. Novas tentativas não contam como passo.

```ramos
Preciso de um Workflow?
Conte os passos e as esperas
Um passo só, que pode repetir -> fila
Dois ou mais, e o primeiro não pode repetir -> Workflow
Tem uma espera de dias no meio -> Workflow
Termina em um segundo, e a pessoa espera na tela -> código comum
```

> [!nao] O id evita dois processos iguais
>
> Com `id: "pedido-87"`, um segundo clique não cria outra execução. Sem o `id`, cada chamada cria uma nova, com número sorteado.

> [!atencao] Mudou o código com processos no meio?
>
> Uma execução que está dormindo há três dias vai acordar no código **novo**. Não troque a ordem nem o nome dos passos existentes: acrescente no fim. Para uma mudança grande, crie outra classe e deixe a antiga terminar.
