> [!definicao]
>
> Um **limite de ritmo** diz quantas chamadas por segundo um serviço aceita. Quando o limite é de outra empresa, não adianta ter mais servidores: chamar mais rápido só produz recusas. Uma fila com ritmo fixo recebe tudo de uma vez e solta **aos poucos**.

> [!analogia] A catraca do metrô depois do show
>
> O show acabou, e cinco mil pessoas chegam à estação. A catraca passa uma por vez, e continua assim. Ninguém arromba a catraca, e ninguém volta para casa a pé. A calçada enche, e **esvazia no ritmo da catraca**. Se ela travar por um minuto, as pessoas esperam na calçada, e não dentro do trem.

```animacao
catraca-depois-do-show-estadio
```

## A fila, em dez linhas

```hcl infra/fila.tf
resource "google_cloud_tasks_queue" "cobrancas" {
  name     = "cobrancas"
  location = var.regiao
  rate_limits {
    max_dispatches_per_second = var.cobrancas_por_segundo
    max_concurrent_dispatches = var.cobrancas_por_segundo
  }
  retry_config {
    max_attempts  = local.tentativas
    min_backoff   = "2s"
    max_backoff   = "60s"
    max_doublings = 5
  }
}
```

`max_dispatches_per_second` é o contrato com a empresa de cobrança: 30 por segundo, **no total**. Não importa quantas cópias do trabalhador existam. Controlar isso dentro do código exigiria que todas combinassem entre si a cada chamada.

Uma fila do Cloud Tasks entrega até 500 por segundo, conforme a documentação consultada em 28/12/2026.

## Pôr na fila

```ts src/infra/tarefas.ts
import type { CloudTasksClient } from "@google-cloud/tasks";
import type { Fila } from "../aplicacao/portas.ts";

const JA_EXISTE = 6; // código do gRPC: ALREADY_EXISTS

type Destino = { fila: string; url: string; conta: string };

export const filaNoCloudTasks = (cliente: CloudTasksClient, destino: Destino): Fila => ({
  async cobrarDepois(pedido) {
    try {
      await cliente.createTask({
        parent: destino.fila,
        task: {
          name: `${destino.fila}/tasks/${pedido}`, // o mesmo pedido não entra duas vezes
          httpRequest: {
            httpMethod: "POST",
            url: `${destino.url}/tarefas`,
            headers: { "content-type": "application/json" },
            body: Buffer.from(JSON.stringify({ pedido })),
            oidcToken: { serviceAccountEmail: destino.conta, audience: destino.url },
          },
        },
      });
    } catch (erro) {
      if ((erro as { code?: number }).code !== JA_EXISTE) throw erro;
    }
  },
});
```

A tarefa tem um **nome**, que é o número do pedido. Se o aviso do Pub/Sub vier em dobro, a segunda tentativa de criar é recusada, e o código trata a recusa como sucesso.

```ts src/infra/cliente-de-tarefas.ts
import { CloudTasksClient } from "@google-cloud/tasks";
import { PassThroughClient } from "google-auth-library";

/** Na nuvem, o cliente normal. No laboratório, o mesmo cliente aponta para a fila local. */
export function clienteDeTarefas(local?: string) {
  if (!local) return new CloudTasksClient();
  const { hostname, port } = new URL(local);
  return new CloudTasksClient({
    fallback: "rest",
    protocol: "http",
    apiEndpoint: hostname,
    port: Number(port),
    authClient: new PassThroughClient(),
  } as ConstructorParameters<typeof CloudTasksClient>[0]);
}
```

No laboratório, o cliente é o oficial. Muda só o endereço para onde ele fala, e a credencial vazia garante que nenhuma conta sua seja usada.

## Cobrar uma vez, tentando várias

```ts src/aplicacao/pedidos.ts
/** Roda uma ou mais vezes para o mesmo pedido, e cobra uma. */
export async function cobrar(
  pedidos: Pedidos,
  cobrador: Cobrador,
  agora: Relogio,
  id: string,
  ultimaTentativa: boolean,
) {
  const pedido = await pedidos.ler(id);
  if (!pedido || pedido.situacao !== "recebido") return;

  let para: Situacao;
  try {
    para = (await cobrador.cobrar(id, pedido.centavos)) === "aprovada" ? "pago" : "recusado";
  } catch (erro) {
    if (!ultimaTentativa) throw erro; // a fila tenta de novo
    para = "em-duvida"; // pode ter cobrado ou não: uma pessoa confere
  }
  await pedidos.mudar(id, (atual) => (atual.situacao === "recebido" ? avancar(atual, para, agora()) : undefined));
```

Siga os casos com o dedo no código:

| O que aconteceu | O que o código faz |
| --- | --- |
| A fila repetiu, e o pedido já foi pago | Sai na segunda linha |
| Aprovada ou recusada | Muda o pedido |
| A empresa caiu, ou a resposta se perdeu | Lança o erro, e a fila tenta de novo |
| Falhou na última tentativa | Marca `em-duvida` |

O terceiro caso esconde uma armadilha. Um tempo esgotado **não quer dizer que a cobrança falhou**. Ela pode ter sido feita, e só a resposta ter se perdido no caminho. Por isso, toda tentativa leva a mesma chave:

```ts src/infra/cobrador-http.ts
import type { Cobrador } from "../aplicacao/portas.ts";

export const cobradorHttp = (url: string): Cobrador => ({
  async cobrar(chave, centavos) {
    const resposta = await fetch(`${url}/cobrancas`, {
      method: "POST",
      headers: { "content-type": "application/json", "idempotency-key": chave },
      body: JSON.stringify({ centavos }),
      signal: AbortSignal.timeout(5_000),
    });
    if (resposta.status === 201) return "aprovada";
    if (resposta.status === 402) return "recusada";
    throw new Error(`cobrança respondeu ${resposta.status}`);
  },
});
```

A empresa reconhece a `idempotency-key` e devolve a resposta da primeira vez. Confirme com o seu parceiro **como e por quanto tempo** ele guarda essa chave, antes de confiar nela.

## Quando acabam as tentativas

O Cloud Tasks não tem uma caixa de tarefas perdidas. Depois da oitava falha, ele apaga a tarefa, em silêncio. Se o código não souber que é a última, o pedido fica `recebido` para sempre.

```ts src/http/trabalhador.ts
import { cobrar } from "../aplicacao/pedidos.ts";
import type { Cobrador, Fila, Mural, Pedidos, Relogio } from "../aplicacao/portas.ts";
import { abrirMensagem } from "../infra/pubsub.ts";
import type { Rotas } from "./servidor.ts";

type Pecas = {
  pedidos: Pedidos;
  mural: Mural;
  fila: Fila;
  cobrador: Cobrador;
  agora: Relogio;
  tentativas: number;
};

export const rotasDoTrabalhador = (p: Pecas): Rotas => ({
  "GET saude": async () => ({ status: 200 }),

  // o Eventarc avisa que nasceu um documento em "eventos"
  async "POST gatilho"({ cabecalhos }) {
    const id = String(cabecalhos["ce-subject"]).replace("documents/eventos/", "");
    const evento = await p.pedidos.lerEvento(id);
    if (evento) await p.mural.publicar(evento);
    return { status: 204 };
  },

  // o Pub/Sub empurra para cá os pedidos recém-recebidos
  async "POST cobranca"({ corpo }) {
    const evento = abrirMensagem(Buffer.from(corpo.message.data, "base64"));
    if (evento) await p.fila.cobrarDepois(evento.pedido);
    return { status: 204 };
  },

  // o Cloud Tasks chama aqui, no ritmo da fila
  async "POST tarefas"({ corpo, cabecalhos }) {
    const jaFeitas = Number(cabecalhos["x-cloudtasks-taskretrycount"] ?? 0);
    await cobrar(p.pedidos, p.cobrador, p.agora, String(corpo.pedido), jaFeitas + 1 >= p.tentativas);
    return { status: 204 };
  },
});
```

O cabeçalho `X-CloudTasks-TaskRetryCount` conta as tentativas já feitas. Na última, marcamos **em dúvida**, e não cancelado. Cancelar seria afirmar algo que não sabemos. O pedido aparece no painel com essa situação, e uma pessoa confere com a empresa.

Repare que o número 8 existe em dois lugares: na fila e no código. Se um mudar sozinho, a última tentativa nunca é reconhecida. No artigo da infraestrutura, **um teste compara os dois**.

As rotas passam por este servidor, que também traduz os erros do domínio em códigos HTTP:

```ts src/http/servidor.ts
import { createServer, type IncomingHttpHeaders } from "node:http";
import { NaoEncontrado } from "../aplicacao/portas.ts";
import { OutroPedidoComEsteNumero } from "../aplicacao/pedidos.ts";
import { MudancaProibida, PedidoInvalido } from "../dominio/pedido.ts";

export type Chamada = { partes: string[]; corpo: any; cabecalhos: IncomingHttpHeaders };
export type Resposta = { status: number; corpo?: unknown };
export type Rotas = Record<string, (chamada: Chamada) => Promise<Resposta>>;

const LIMITE = 64 * 1024;

const statusDe = (erro: unknown) => {
  if (erro instanceof PedidoInvalido || erro instanceof SyntaxError) return 400;
  if (erro instanceof NaoEncontrado) return 404;
  if (erro instanceof MudancaProibida || erro instanceof OutroPedidoComEsteNumero) return 409;
  return 500;
};

/** A chave de cada rota é o método e o primeiro pedaço do endereço: "PUT pedidos". */
export const criarServidor = (rotas: Rotas) =>
  createServer(async (req, res) => {
    const responder = ({ status, corpo }: Resposta) => {
      res.writeHead(status, { "content-type": "application/json" });
      res.end(corpo === undefined ? undefined : JSON.stringify(corpo));
    };
    try {
      const [nome = "", ...partes] = new URL(req.url ?? "/", "http://x").pathname.slice(1).split("/");
      const rota = rotas[`${req.method} ${nome}`];
      if (!rota) return responder({ status: 404 });

      const pedacos: Buffer[] = [];
      let tamanho = 0;
      for await (const pedaco of req) {
        tamanho += pedaco.length;
        if (tamanho > LIMITE) return responder({ status: 413 });
        pedacos.push(pedaco);
      }
      const texto = Buffer.concat(pedacos).toString();
      const ehJson = req.headers["content-type"]?.includes("json") && texto;
      responder(await rota({ partes, corpo: ehJson ? JSON.parse(texto) : {}, cabecalhos: req.headers }));
    } catch (erro) {
      const status = statusDe(erro);
      const mensagem = erro instanceof Error ? erro.message : String(erro);
      // o Cloud Logging lê esta linha e entende a gravidade
      if (status === 500) console.error(JSON.stringify({ severity: "ERROR", rota: req.url, message: mensagem }));
      responder({ status, corpo: { erro: status === 500 ? "erro interno" : mensagem } });
    }
  });
```

> [!nao] Fila não conserta parceiro lento para sempre.
>
> Se entram 50 por segundo e saem 30, a fila cresce 20 a cada segundo. Isso é ótimo por quinze minutos e um desastre por um dia. Faça a conta do seu pico: aqui, um intervalo inteiro nesse ritmo deixaria 18 mil cobranças esperando, por mais dez minutos. Se não puder esperar, negocie o limite antes do jogo.

> [!atencao] Preparar antes de receber?
>
> O balcão só começa depois do `pago`. Com a cobrança fora do ar, ninguém recebe lanche, embora nenhum pedido se perca. Alguns negócios preferem preparar e assumir o prejuízo de poucos calotes. É uma decisão **do dono do estádio**, e aqui ela mora em uma linha: a tabela `CAMINHOS`.
