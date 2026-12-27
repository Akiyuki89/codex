> [!definicao]
>
> Uma **tarefa em segundo plano** é um trabalho que continua **depois** da resposta: enviar e-mails, processar um vídeo, cobrar daqui a três dias. A pessoa não espera por ela.

> [!analogia] A caderneta do peregrino
>
> Quem faz o Caminho de Santiago leva uma caderneta e ganha um **carimbo em cada parada**. Se torcer o pé no sexto dia, descansa e retoma da sexta parada. Ninguém volta ao começo. Cada etapa pronta da tarefa é um carimbo.

```animacao
caderneta-do-peregrino-nextjs
```

## O after basta?

O [`after`](/conceitos/after-no-nextjs) também roda depois da resposta. Só que ele vive na memória daquele servidor. Se o servidor reinicia no meio, o trabalho some, sem aviso.

| | `after` | Workflow |
| --- | --- | --- |
| Duração | Segundos | Minutos, dias, meses |
| Se der erro | Perdeu | Tenta de novo |
| Se o servidor cair | Perdeu | Continua da última etapa pronta |
| Exemplo | Registrar uma visita | Confirmar um pagamento |

A pergunta que decide: **se isso se perder, é um defeito?** Se sim, não use `after`.

## Etapas com carimbo

A documentação do Next.js indica o **Workflow SDK**, uma biblioteca aberta.

```bash
npm install workflow
```

```ts next.config.ts
import type { NextConfig } from "next";
import { withWorkflow } from "workflow/next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};

export default withWorkflow(nextConfig);
```

A função com `"use workflow"` descreve a viagem. Cada função com `"use step"` é uma parada:

```ts workflows/encomenda.ts
import { sleep } from "workflow";

export async function encomenda(pedido: string) {
  "use workflow";

  await reservarIngredientes(pedido);
  await sleep("5s"); // podia ser "3d": o servidor não fica ocupado
  await avisarCliente(pedido);
  return "entregue";
}

async function reservarIngredientes(pedido: string) {
  "use step";
  console.log(`${pedido}: ingredientes reservados`);
}

let tentativas = 0; // só para o exemplo falhar uma vez

async function avisarCliente(pedido: string) {
  "use step";
  tentativas += 1;
  if (tentativas === 1) throw new Error("o e-mail está fora do ar");
  console.log(`${pedido}: cliente avisado`);
}
```

## Comece e acompanhe

```ts app/api/encomendas/route.ts
import { start } from "workflow/api";
import { encomenda } from "@/workflows/encomenda";

export async function POST(request: Request) {
  const { pedido } = await request.json();
  const execucao = await start(encomenda, [String(pedido)]);
  return Response.json({ id: execucao.runId }, { status: 202 });
}
```

```ts app/api/encomendas/[id]/route.ts
import { getRun } from "workflow/api";

export async function GET(_: Request, { params }: RouteContext<"/api/encomendas/[id]">) {
  const execucao = getRun((await params).id);
  if (!(await execucao.exists)) return Response.json({ erro: "não existe" }, { status: 404 });
  return Response.json({ status: await execucao.status });
}
```

O `start` põe a tarefa na fila e volta na hora. O status 202 quer dizer “recebi e vou fazer”.

```bash
id=$(curl -s -d '{"pedido":"Bolo da Lia"}' http://localhost:3000/api/encomendas | grep -oE 'wrun_[A-Za-z0-9]+')
curl -s http://localhost:3000/api/encomendas/$id; echo
sleep 12
curl -s http://localhost:3000/api/encomendas/$id; echo
```

```text
{"status":"pending"}
{"status":"completed"}
```

E no terminal do servidor:

```text
Bolo da Lia: ingredientes reservados
Bolo da Lia: cliente avisado
```

O aviso falhou na primeira tentativa, foi repetido e deu certo. A reserva dos ingredientes rodou uma vez só.

## Etapas que aguentam repetição

Uma etapa pode terminar o trabalho e o servidor cair **antes do carimbo**. Ela vai rodar de novo. Escreva cada uma pensando nisso:

> [!sim] Aguenta repetir
>
> “Gravar o pedido 12 como pago”. Fazer duas vezes dá no mesmo.

> [!nao] Não aguenta
>
> “Somar 50 reais ao saldo”. Duas vezes, 100 reais. Use uma chave única por operação, que o banco ou o meio de pagamento recuse na segunda vez.

Dentro da função com `"use workflow"`, só coordene. Banco, rede e arquivos ficam nas etapas, porque a coordenação é relida toda vez que a tarefa retoma.

## Onde fica guardado

As etapas precisam de um lugar para os carimbos. No desenvolvimento, são arquivos no seu disco. Na Vercel, o serviço deles. Em [servidor próprio](/conceitos/nextjs-em-servidor-proprio), um banco PostgreSQL, escolhido pela variável `WORKFLOW_TARGET_WORLD`.

> [!atencao] Você tem um proxy?
>
> A biblioteca cria rotas em `/.well-known/workflow/`. Se o seu [proxy](/conceitos/proxy-no-nextjs) exige login em tudo, ele barra a própria fila. Tire esse caminho do `matcher`.

## E o trabalho com hora marcada?

Para “todo dia às 3h”, use o agendador da hospedagem, ou o `cron` do Linux, chamando uma rota sua protegida por um segredo. A rota só dá a partida na tarefa. Se você já usa [BullMQ](/conceitos/filas-com-bull-e-redis) ou outra fila, ela também serve: o Next.js coloca o trabalho na fila, e um processo separado executa.
