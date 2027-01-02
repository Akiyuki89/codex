> [!definicao]
>
> Um **trace** (rastro) é o histórico de **um** pedido: entrou pela API às 10h02, foi ao serviço de pagamentos, que foi ao banco, e voltou. Cada trecho é um **span**: um nome, uma hora de início, uma duração e quem foi o pai. Na AWS, quem recebe e mostra isso é o **X-Ray**, hoje dentro do CloudWatch.

> [!analogia] O rastreio da encomenda
>
> A encomenda atrasou. A loja diz que despachou no prazo, a transportadora diz que entregou no prazo, e o prazo estourou. Com o **código de rastreio**, aparece: postada às 9h, no centro de triagem às 11h, **parada lá por dois dias**, na rua às 14h. Ninguém mentiu. Faltava alguém ligar as paradas pelo mesmo código.

```animacao
rastreio-da-encomenda-aws
```

## O código que viaja

O primeiro serviço inventa um número para o pedido e o manda no cabeçalho. Cada serviço seguinte **repassa**:

```text o cabeçalho, no padrão da web
traceparent: 00-6b38ab5e8f3a4c0e9d2b7a1f5c6e8d90-53995c3f42cd8ad8-01
                └── número do pedido inteiro ──┘ └─ quem chamou ┘ └ gravar? sim
```

A AWS tem um formato próprio mais antigo, `X-Amzn-Trace-Id: Root=1-5759e988-bd86...;Parent=...;Sampled=1`, usado pelo balanceador e pela Lambda. O OpenTelemetry fala os dois.

## Vendo acontecer

Dois serviços de verdade, em um arquivo só. A loja chama pagamentos, e cada um anota os próprios spans sem conhecer o outro:

```js servicos.js
import http from "node:http";
import { randomBytes } from "node:crypto";
import { setTimeout as espera } from "node:timers/promises";

const id = (n) => randomBytes(n).toString("hex");
const spans = [];                                    // na AWS, cada serviço enviaria ao X-Ray

async function span(nome, ctx, tarefa) {
  const s = { trace: ctx.trace, id: id(8), pai: ctx.pai, nome, ini: performance.now() };
  try { return await tarefa({ trace: s.trace, pai: s.id }); }
  finally { s.ms = performance.now() - s.ini; spans.push(s); }
}
const abre = (req) => {                              // lê o cabeçalho, ou começa um rastro novo
  const [, trace, pai] = (req.headers.traceparent ?? "").split("-");
  return { trace: trace ?? id(16), pai };
};

const pagamentos = http.createServer((req, res) =>
  span("pagamentos: POST /cobrar", abre(req), async (ctx) => {
    await span("pagamentos: banco INSERT", ctx, () => espera(30));
    await span("pagamentos: operadora do cartão", ctx, () => espera(400));
    res.end("ok");
  })).listen(0);

const loja = http.createServer((req, res) =>
  span("loja: POST /pedidos", abre(req), async (ctx) => {
    await span("loja: banco SELECT", ctx, () => espera(20));
    await span("loja: chamar pagamentos", ctx, (c) =>
      fetch(`http://localhost:${pagamentos.address().port}`, {
        headers: { traceparent: `00-${c.trace}-${c.pai}-01` } }));   // a linha que costura
    res.end("ok");
  })).listen(0);

await fetch(`http://localhost:${loja.address().port}`);
```

```text um pedido, seis spans, um desenho
rastros diferentes: 1 

loja: POST /pedidos                      │██████████████████████████████│ ~460 ms
  loja: banco SELECT                     │█                             │ ~20 ms
  loja: chamar pagamentos                │ █████████████████████████████│ ~440 ms
    pagamentos: POST /cobrar             │ ████████████████████████████ │ ~430 ms
      pagamentos: banco INSERT           │ ██                           │ ~30 ms
      pagamentos: operadora do cartão    │   ██████████████████████████ │ ~400 ms
```

Esse desenho se chama **cascata**. De relance: quase todo o tempo está na operadora do cartão. Os gráficos da loja diriam só "a loja está lenta", e a loja não tem culpa nenhuma.

Apague o cabeçalho `traceparent` da chamada e aparecem **dois** rastros soltos. Esse é o defeito número um.

## Três sinais, três perguntas

| | Responde | Não responde |
|---|---|---|
| [Métrica](/conceitos/metricas-do-cloudwatch) | está pior que ontem? quantos? | por quê |
| Trace | em qual parada o tempo foi embora? | o que o programa pensou |
| [Log](/conceitos/logs-e-logs-insights-no-cloudwatch) | o que aconteceu ali, em detalhe | como foi a viagem toda |

Escreva o número do trace em cada linha de log. Assim, do span lento você pula para as linhas daquele pedido.

## Palavras do X-Ray

| X-Ray | OpenTelemetry | É |
|---|---|---|
| segmento | span de um serviço | o trabalho de um serviço |
| subsegmento | span filho | uma parte dele: uma consulta, uma chamada |
| anotação | atributo indexado | campo pesquisável: `loja = centro` |
| metadado | atributo | detalhe que só se lê |

Se você já usa as bibliotecas do X-Ray, elas estão em **modo de manutenção** desde 25 de fevereiro de 2026: só recebem correção de segurança. O serviço X-Ray continua. Para código novo, [OpenTelemetry](/conceitos/instrumentar-com-opentelemetry-na-aws).

## Guardar todos ou uma amostra?

Por padrão, a regra do X-Ray grava o primeiro pedido de cada segundo e 5% dos demais. A decisão é tomada **na entrada** e viaja no cabeçalho: ou o rastro inteiro é gravado, ou nenhum pedaço.

A outra forma é o **Transaction Search**: 100% dos spans entram no CloudWatch como registros pesquisáveis, e só uma parte vira resumo no X-Ray.

```text o X-Ray clássico, por milhão de rastros, e o Transaction Search, por GB (São Paulo, janeiro de 2027)
X-Ray:              US$ 5,00 por milhão gravado, US$ 0,50 por milhão lido. 100 mil por mês grátis
Transaction Search: US$ 0,35 por GB, com 1% dos spans indexado sem custo a mais
```

> [!atencao] O rastro parte na fila
>
> Em uma chamada HTTP, o cabeçalho vai junto. Em uma mensagem do SQS ou em um evento, alguém precisa **guardar o número dentro da mensagem** e lê-lo do outro lado. SQS e Lambda fazem parte disso sozinhos; um programa seu que lê a fila, não. Se o desenho termina sempre em "enviou para a fila", é aí que falta costurar.
