> [!definicao]
>
> Um **teste de falha** não pergunta se o sistema funciona. Ele quebra uma peça de propósito e pergunta **o que sobrou**. Em um sistema de eventos, a resposta certa é: ficou atrasado, e não perdeu nem repetiu nada.

> [!analogia] O treino de incêndio
>
> Ninguém espera o fogo para descobrir se a porta de emergência abre. A escola toca o alarme em uma terça-feira comum, conta os alunos no pátio e anota que a porta do fundo emperrou. O treino **é feito para achar a porta emperrada**.

```animacao
treino-de-incendio-estadio
```

## O banco de mentira dos testes

```ts testes/memoria.ts
import { NaoEncontrado, type Paineis, type Pedidos } from "../src/aplicacao/portas.ts";
import { PAINEL_VAZIO, type Painel } from "../src/dominio/painel.ts";
import type { Evento, Passo, Pedido } from "../src/dominio/pedido.ts";

/** Os mesmos contratos do Firestore, em dois mapas. */
export function bancoEmMemoria() {
  const pedidosGuardados = new Map<string, Pedido>();
  const eventos = new Map<string, Evento>();
  const paineisGuardados = new Map<string, Painel>();
  const conta = { gravacoesDoPainel: 0 };
  const guardar = ({ pedido, evento }: Passo) => {
    pedidosGuardados.set(pedido.id, pedido);
    eventos.set(evento.id, evento);
  };

  const pedidos: Pedidos = {
    async criar(passo) {
      if (pedidosGuardados.has(passo.pedido.id)) return "ja-existia";
      guardar(passo);
      return "criado";
    },
    ler: async (id) => pedidosGuardados.get(id),
    async mudar(id, decidir) {
      const atual = pedidosGuardados.get(id);
      if (!atual) throw new NaoEncontrado(id);
      const passo = decidir(atual);
      if (passo) guardar(passo);
      return passo?.pedido ?? atual;
    },
    lerEvento: async (id) => eventos.get(id),
  };
  const paineis: Paineis = {
    async mudar(balcao, decidir) {
      const novo = decidir(paineisGuardados.get(balcao) ?? PAINEL_VAZIO);
      if (!novo) return;
      conta.gravacoesDoPainel++;
      paineisGuardados.set(balcao, novo);
    },
  };
  return { pedidos, paineis, eventos, conta, painel: (balcao: string) => paineisGuardados.get(balcao) };
}
```

Ele cumpre as mesmas promessas das portas em quarenta linhas. Os testes de regra ficam instantâneos, e dá para provocar em um milésimo o que no mundo real levaria um dia ruim.

## As falhas de cobrança e de gravação

```ts testes/aplicacao.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { PainelEmLotes } from "../src/aplicacao/painel-em-lotes.ts";
import { cobrar, mudarSituacao, OutroPedidoComEsteNumero, receber } from "../src/aplicacao/pedidos.ts";
import type { Cobrador } from "../src/aplicacao/portas.ts";
import { abrir } from "../src/dominio/pedido.ts";
import { bancoEmMemoria } from "./memoria.ts";

const agora = () => 1_800_000_000_000;
const novo = () => ({
  id: crypto.randomUUID() as string,
  balcao: "b1",
  assento: "N-1-1",
  itens: [{ produto: "agua" as const, quantidade: 1 }],
});

/** Uma empresa de cobrança que guarda as chaves, como a de verdade. */
function cobradorFalso(roteiro: ("ok" | "nega" | "cai" | "cobra-e-cai")[]) {
  const cobradas = new Set<string>();
  const cobrador: Cobrador = {
    async cobrar(chave) {
      const passo = roteiro.shift() ?? "ok";
      if (passo === "cai") throw new Error("fora do ar");
      if (passo === "nega") return "recusada";
      cobradas.add(chave);
      if (passo === "cobra-e-cai") throw new Error("a resposta se perdeu");
      return "aprovada";
    },
  };
  return { cobrador, cobradas };
}

test("o celular manda três vezes, e existe um pedido", async () => {
  const { pedidos, eventos } = bancoEmMemoria();
  const pedido = novo();
  const respostas = await Promise.all([1, 2, 3].map(() => receber(pedidos, agora, pedido)));
  assert.equal(new Set(respostas.map((r) => r.id)).size, 1);
  assert.equal(eventos.size, 1);
  await assert.rejects(receber(pedidos, agora, { ...pedido, assento: "S-9-9" }), OutroPedidoComEsteNumero);
});

test("cobrou, a resposta se perdeu, e a segunda tentativa não cobra de novo", async () => {
  const { pedidos } = bancoEmMemoria();
  const { cobrador, cobradas } = cobradorFalso(["cobra-e-cai", "ok"]);
  const { id } = await receber(pedidos, agora, novo());
  await assert.rejects(cobrar(pedidos, cobrador, agora, id, false));
  assert.equal((await pedidos.ler(id))!.situacao, "recebido");
  await cobrar(pedidos, cobrador, agora, id, false);
  await cobrar(pedidos, cobrador, agora, id, false); // a fila repetiu à toa
  assert.equal((await pedidos.ler(id))!.situacao, "pago");
  assert.equal(cobradas.size, 1);
});

test("na última tentativa sem resposta, uma pessoa decide", async () => {
  const { pedidos } = bancoEmMemoria();
  const { id } = await receber(pedidos, agora, novo());
  await cobrar(pedidos, cobradorFalso(["cai"]).cobrador, agora, id, true);
  assert.equal((await pedidos.ler(id))!.situacao, "em-duvida");
});

test("apertar pronto duas vezes não é erro", async () => {
  const { pedidos, eventos } = bancoEmMemoria();
  const { id } = await receber(pedidos, agora, novo());
  await cobrar(pedidos, cobradorFalso(["ok"]).cobrador, agora, id, false);
  for (const para of ["preparando", "pronto", "pronto"] as const) await mudarSituacao(pedidos, agora, id, para);
  assert.equal(eventos.size, 4);
});

const cemEventos = () => Array.from({ length: 100 }, (_, i) => abrir(`p${i}`, "b1", "N-1-1", novo().itens, agora()).evento);

test("cem eventos quase juntos viram uma gravação", async () => {
  const banco = bancoEmMemoria();
  const painel = new PainelEmLotes(banco.paineis, agora, { janelaMs: 20, maximo: 500 });
  await Promise.all(cemEventos().map((e) => painel.mostrar(e)));
  assert.equal(banco.conta.gravacoesDoPainel, 1);
  assert.equal(Object.keys(banco.painel("b1")!.ativos).length, 100);
});

test("se a gravação falha, ninguém do lote confirma", async () => {
  const quebrado = { mudar: async () => Promise.reject(new Error("banco fora")) };
  const painel = new PainelEmLotes(quebrado, agora, { janelaMs: 1, maximo: 500 });
  const fim = await Promise.allSettled(cemEventos().map((e) => painel.mostrar(e)));
  assert.ok(fim.every((f) => f.status === "rejected"));
});
```

O segundo teste é o mais importante do projeto. A cobrança **foi feita**, a resposta se perdeu, e a fila tentou de novo. No fim, o pedido está pago, e existe uma cobrança só.

## Derrubar de verdade

```ts testes/nuvem.test.ts
// Precisa dos emuladores ligados. Liga os quatro programas de verdade e derruba dois deles no meio.
import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { after, before, test } from "node:test";
import { setTimeout as pausa } from "node:timers/promises";
import { Firestore } from "@google-cloud/firestore";
import { cobrar, mudarSituacao, receber } from "../src/aplicacao/pedidos.ts";
import { pedidosNoFirestore } from "../src/infra/firestore.ts";

const projectId = process.env.PROJETO!;
const banco = new Firestore({ projectId });
const pedidos = pedidosNoFirestore(banco);
const ligados: Record<string, ChildProcess> = {};

async function ligar(papel: string, porta = "") {
  const arquivo = papel === "nuvem" ? "local/nuvem.ts" : "src/main.ts";
  const env = { ...process.env, PAPEL: papel, PORT: porta };
  const filho = spawn(process.execPath, [arquivo], { env, stdio: ["ignore", "pipe", "ignore"] });
  await once(filho.stdout, "data");
  ligados[papel] = filho;
}
const novo = () => ({
  id: crypto.randomUUID() as string,
  balcao: "b1",
  assento: "N-1-1",
  itens: [{ produto: "agua" as const, quantidade: 1 }],
});
const contas = () => fetch(`${process.env.URL_DA_COBRANCA}/controle`).then((r) => r.json() as Promise<{ cobrancas: number }>);
async function esperar(condicao: () => Promise<boolean>) {
  for (let i = 0; i < 120; i++) if (await condicao()) return;
    else await pausa(250);
  assert.fail("não aconteceu em 30 segundos");
}

before(async () => {
  const documentos = `/emulator/v1/projects/${projectId}/databases/(default)/documents`;
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}${documentos}`, { method: "DELETE" });
  await ligar("nuvem");
  await ligar("trabalhador", "29091");
  await ligar("painel");
  await ligar("api", "29090");
});
after(async () => {
  for (const filho of Object.values(ligados)) filho.kill("SIGKILL");
  await banco.terminate();
});

test("dez toques em pronto ao mesmo tempo mudam o pedido uma vez", async () => {
  const { id } = await receber(pedidos, Date.now, novo());
  await cobrar(pedidos, { cobrar: async () => "aprovada" }, Date.now, id, false);
  await mudarSituacao(pedidos, Date.now, id, "preparando");
  const antes = (await pedidos.ler(id))!.versao;
  await Promise.all(Array.from({ length: 10 }, () => mudarSituacao(pedidos, Date.now, id, "pronto")));
  assert.equal((await pedidos.ler(id))!.versao, antes + 1);
});

test("trabalhador e painel morrem no meio, e nenhum pedido se perde nem é cobrado em dobro", async () => {
  const antes = (await contas()).cobrancas;
  const lista = Array.from({ length: 60 }, novo);
  for (const [i, { id, ...corpo }] of lista.entries()) {
    const r = await fetch(`http://127.0.0.1:29090/pedidos/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(corpo),
    });
    assert.equal(r.status, 202);
    if (i === 30) for (const papel of ["trabalhador", "painel"]) ligados[papel]!.kill("SIGKILL");
    await pausa(20);
  }
  await ligar("trabalhador", "29091");
  await ligar("painel");

  await esperar(async () => {
    const ativos = (await banco.doc("paineis/b1").get()).get("ativos") ?? {};
    return lista.every(({ id }) => ativos[id]?.situacao === "pago");
  });
  assert.equal((await contas()).cobrancas - antes, 60);
});
```

O último teste liga os programas reais, manda sessenta pedidos e, no trigésimo primeiro, mata o trabalhador e o painel com `SIGKILL`, sem despedida. Os pedidos **continuam sendo aceitos**, porque a API não depende deles. Quando os dois voltam, o trabalho parado anda sozinho.

```bash
npm run conferir
npm test
```

```text
✔ o celular manda três vezes, e existe um pedido
✔ cobrou, a resposta se perdeu, e a segunda tentativa não cobra de novo
✔ na última tentativa sem resposta, uma pessoa decide
✔ se a gravação falha, ninguém do lote confirma
✔ mil ordens diferentes, com repetidos, chegam ao mesmo painel
✔ dez toques em pronto ao mesmo tempo mudam o pedido uma vez
✔ trabalhador e painel morrem no meio, e nenhum pedido se perde nem é cobrado em dobro
ℹ pass 14
ℹ fail 0
```

É um trecho: a saída lista os catorze. Rodamos três vezes seguidas, com o mesmo resultado. Os doze sem emulador somam menos de um segundo, e os outros dois, uns quinze. Dez toques no mesmo pedido levaram quase cinco segundos, por causa das travas do emulador.

## Entregar em passos

```dockerfile Dockerfile
FROM node:26-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY src ./src
USER node
CMD ["node", "src/main.ts"]
```

Não construímos esta imagem, nem publicamos nada: os comandos abaixo são o roteiro, a partir da documentação.

```bash
gcloud run deploy api --image "$IMAGEM" --region southamerica-east1 \
  --no-traffic --tag nova
gcloud run services update-traffic api --region southamerica-east1 \
  --to-tags nova=10
```

A versão nova sobe **sem receber ninguém**, com um endereço próprio para você testar. Depois recebe 10% do público. Se os erros não subirem, vai a 50 e a 100. Para voltar, basta devolver o tráfego. O trabalhador e o painel mudam antes ou depois da API, nunca juntos: durante a troca, versões diferentes convivem, e por isso um campo novo no evento precisa ser **opcional**.

## Antes do primeiro jogo

- [ ] Um alerta para a **idade da mensagem mais antiga** das assinaturas `painel` e `cobranca`.
- [ ] Um alerta para qualquer mensagem em `pedidos-falhas-guardadas`.
- [ ] Uma lista, revista todo dia, dos pedidos `em-duvida` e dos parados em `recebido`.
- [ ] `dia_de_jogo` ligado uma hora antes, e desligado depois.
- [ ] O limite da empresa de cobrança confirmado por escrito.
- [ ] Um ensaio de carga no projeto de testes, com o ritmo do pico.
- [ ] Orçamento com aviso, e alguém que receba o aviso.
- [ ] Uma cópia do Firestore restaurada pelo menos uma vez.

## Para ir além

1. **Corrigir pedidos em dúvida.** Crie uma rota para o gerente mudar `em-duvida` para `pago` ou `cancelado`. As regras já permitem. Falta saber **quem** é o gerente.
2. **Refazer um painel do zero.** Apague um documento de `paineis` e reconstrua-o. Dica: rebobinar a assinatura não basta, porque o painel recusa notícia com mais de uma hora.
3. **Perguntas do dono.** Ligue uma assinatura do Pub/Sub direto ao [BigQuery](/conceitos/bigquery) e descubra qual balcão atrasa mais, sem tocar no código.

> [!nao] Não teste só com o emulador.
>
> O emulador não cobra índice que falta, não aplica todos os limites e não confere permissões. É a documentação que diz. Ele serve para o dia a dia. Antes de abrir o portão, rode os mesmos testes em um projeto de verdade.

> [!atencao] O que ficou de fora
>
> Não há login: quem souber o número de um pedido consegue vê-lo, e qualquer um pode apertar “pronto”. O número sorteado ajuda e **não substitui** um login, que é o primeiro item a acrescentar. Também não há estoque, estorno automático nem a tela do tablet, que leria `paineis` com a biblioteca do Firestore para navegador e regras de acesso próprias.
