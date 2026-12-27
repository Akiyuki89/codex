> [!definicao]
>
> **Durable Functions** permite escrever um processo de **vários passos** como código comum. A plataforma **anota cada passo** e retoma de onde parou, mesmo depois de uma queda.

> [!analogia] Receita com caneta
>
> A cozinheira **risca** cada etapa feita. Se ela passar mal, outra pessoa pega a folha, vê o que já está riscado e **continua dali**. Ninguém quebra os ovos duas vezes.

```animacao
receita-riscada
```

## As três peças

| Peça | Papel | Pode chamar a rede? |
| --- | --- | --- |
| **Starter** | Dá a partida, em geral por HTTP | Sim |
| **Orchestrator** | Diz a **ordem** dos passos | **Não** |
| **Activity** | Faz **um** passo | Sim |

```ts src/functions/pedido.ts
import { app, type HttpRequest, type InvocationContext } from "@azure/functions";
import * as df from "durable-functions";

interface Pedido {
  id: string;
  itens: string[];
}

df.app.activity("reservar", { handler: async (sku: string) => `reserva-${sku}` });
df.app.activity("cobrar", { handler: async (p: Pedido) => `pagamento-${p.id}` });
df.app.activity("liberar", { handler: async (reserva: string) => void reserva });

const tentar3x = new df.RetryOptions(5_000, 3);

df.app.orchestration("pedido", function* (ctx) {
  const pedido = ctx.df.getInput() as Pedido;

  // vários ao mesmo tempo, e espera todos
  const reservas: string[] = yield ctx.df.Task.all(
    pedido.itens.map((sku) => ctx.df.callActivity("reservar", sku)),
  );

  try {
    return yield ctx.df.callActivityWithRetry("cobrar", tentar3x, pedido);
  } catch (erro) {
    // não cobrou: desfaz as reservas
    yield ctx.df.Task.all(reservas.map((r) => ctx.df.callActivity("liberar", r)));
    throw erro;
  }
});

app.http("iniciarPedido", {
  route: "pedidos/iniciar",
  methods: ["POST"],
  extraInputs: [df.input.durableClient()],
  handler: async (req: HttpRequest, ctx: InvocationContext) => {
    const cliente = df.getClient(ctx);
    const pedido = (await req.json()) as Pedido;
    const id = await cliente.startNew("pedido", { instanceId: pedido.id, input: pedido });
    return cliente.createCheckStatusResponse(req, id); // 202, com o endereço para acompanhar
  },
});
```

Usar o ID do pedido como `instanceId` evita **dois** processos para o mesmo pedido.

## Esperar uma pessoa

```ts src/functions/aprovacao.ts
import * as df from "durable-functions";

df.app.orchestration("aprovacao", function* (ctx) {
  const prazo = new Date(ctx.df.currentUtcDateTime.getTime() + 3 * 24 * 60 * 60 * 1000);
  const alarme = ctx.df.createTimer(prazo);
  const resposta = ctx.df.waitForExternalEvent("resposta");

  const primeiro = yield ctx.df.Task.any([resposta, alarme]);
  if (primeiro === alarme) return "venceu o prazo";

  alarme.cancel();
  return resposta.result;
});
```

Nesses três dias, **nada fica ligado**.

## A regra que derruba todo mundo

O orquestrador é **reexecutado do começo** a cada passo, lendo as anotações. Por isso, ele precisa dar **o mesmo resultado sempre**.

| Não use no orquestrador | Use |
| --- | --- |
| `new Date()` | `ctx.df.currentUtcDateTime` |
| `Math.random()`, `randomUUID()` | `ctx.df.newGuid(...)`, ou gere em uma activity |
| `fetch`, banco | Uma **activity** |
| `setTimeout` | `ctx.df.createTimer` |

> [!atencao] Mudar o código com processos no meio
>
> Se você acrescenta um passo e há pedidos em andamento, as anotações antigas **não batem** com o código novo, e o processo quebra. Publique a mudança como uma **versão nova** do orquestrador e deixe a antiga terminar.

> [!dominio]
>
> As anotações ficam em um **backend**. O padrão histórico é o Azure Storage. O recomendado hoje é o **Durable Task Scheduler**, um serviço gerenciado, mais rápido e com um painel para ver cada processo.
