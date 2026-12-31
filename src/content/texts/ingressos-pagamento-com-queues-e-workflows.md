> [!definicao]
>
> Entre reservar e receber o ingresso há uma **espera**: a pessoa abre o banco, procura o celular, desiste, volta. Esta parte cuida desse tempo com um [Workflow](/conceitos/cloudflare-workflows), que dorme e acorda, e com uma [fila](/conceitos/cloudflare-queues), que emite o ingresso.

> [!analogia] A lavanderia com o tíquete
>
> Você deixa a roupa e leva um **tíquete**. O dono não fica parado olhando a porta: atende outros. Quando você volta com o tíquete, ele confere o número e entrega. Passou o prazo? A roupa sai da arara. E se o tíquete for **falsificado**, ele nota pelo carimbo.

```animacao
tiquete-do-sapateiro-cloudflare
```

## Os três finais

```ramos
O que acontece depois do PIX?
A pessoa paga no prazo -> vende o lugar e emite
O prazo acaba -> solta o lugar
Paga, mas o lugar já se foi -> devolve o dinheiro
```

O terceiro é raro, e é o que os tutoriais esquecem. Sem ele, alguém fica sem lugar **e** sem dinheiro.

## O Workflow

```js src/cobranca.js
import { WorkflowEntrypoint } from "cloudflare:workers";
import { pecas } from "./pecas.js";
import { pagamentoChegou, prazoAcabou } from "./casos/concluir.js";

export class Cobranca extends WorkflowEntrypoint {
  async run(evento, passo) {
    const { pedido, sessao, total } = evento.payload;
    const p = pecas(this.env);

    const pix = await passo.do("criar cobrança", { retries: { limit: 5, delay: "2 seconds", backoff: "exponential" } }, () =>
      p.pagamento.cobrar({ pedido, total }),
    );
    await passo.do("mostrar o pix", async () => void (await p.pedidos.guardarPix(pedido, pix)));

    try {
      await passo.waitForEvent("esperar o pagamento", { type: "pagamento", timeout: `${this.env.PRAZO_SEGUNDOS} seconds` });
    } catch {
      await passo.do("soltar os lugares", () => prazoAcabou({ pedido, sessao }, p));
      return "vencido";
    }

    const garantido = await passo.do("confirmar os lugares", () => pagamentoChegou({ pedido, sessao }, p));
    if (!garantido) {
      await passo.do("devolver o dinheiro", () => p.pagamento.devolver({ pedido }));
      await passo.do("anotar a devolução", async () => void (await p.pedidos.mudarEstado(pedido, "devolvido")));
      return "devolvido";
    }
    await passo.do("pedir os ingressos", () => this.env.FILA.send({ pedido }));
    return "pago";
  }
}
```

Cada `passo.do` guarda o resultado. Se a máquina cair depois de "criar cobrança", ele **não cria outra**: lê o PIX que já guardou e segue. O `waitForEvent` é a espera longa, e durante ela não há processador ligado.

## O que cada passo chama

```js src/casos/concluir.js
export async function pagamentoChegou({ pedido, sessao }, { mapas, pedidos }) {
  const r = await mapas.da(sessao).confirmar(pedido);
  await pedidos.mudarEstado(pedido, r.ok ? "pago" : "devolver");
  return r.ok;
}

export async function prazoAcabou({ pedido, sessao }, { mapas, pedidos }) {
  await mapas.da(sessao).soltar(pedido);
  await pedidos.mudarEstado(pedido, "vencido");
}

export async function emitirIngressos({ pedido }, { pedidos, novoId }) {
  const { sessao, assentos } = await pedidos.buscar(pedido);
  // a fila pode entregar duas vezes: o banco ignora o ingresso repetido
  return pedidos.gravarIngressos(assentos.map((assento) => ({ codigo: novoId(), pedido, sessao, assento })));
}
```

```js src/adaptadores/pagamento.js
// Fala com a empresa de pagamento. Trocar de empresa é trocar este arquivo.
export const pagamentoHttp = (endereco) => {
  const pedir = async (caminho, corpo) => {
    const r = await fetch(endereco + caminho, {
      method: "POST",
      headers: { "content-type": "application/json", "idempotency-key": corpo.pedido },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error(`pagamento respondeu ${r.status}`);
    return r.json();
  };
  return {
    cobrar: async ({ pedido, total }) => (await pedir("/cobrancas", { pedido, total })).pix,
    devolver: async ({ pedido }) => (await pedir("/devolucoes", { pedido })).estado,
  };
};
```

O `idempotency-key` é o número do pedido. Se o passo repetir porque a resposta se perdeu na rede, a empresa de pagamento reconhece a chave e devolve **a mesma** cobrança. Quase todas oferecem algo assim; o nome do cabeçalho varia.

```js src/adaptadores/cobrancas.js
export const cobrancasWorkflow = (binding) => ({
  // o número do pedido é o nome da cobrança: abrir duas vezes dá erro, e não duas cobranças
  abrir: ({ pedido, sessao, total }) => binding.create({ id: pedido, params: { pedido, sessao, total } }),
  async avisar(pedido, dados) {
    const cobranca = await binding.get(pedido);
    await cobranca.sendEvent({ type: "pagamento", payload: dados });
  },
});
```

## O aviso que chega de fora

A empresa de pagamento chama um endereço seu, o **webhook**. O endereço é público, então qualquer um pode mandar "o pedido tal foi pago". Por isso o aviso traz uma **assinatura**:

```js src/adaptadores/assinatura.js
const b = (t) => new TextEncoder().encode(t);
const chave = (segredo) => crypto.subtle.importKey("raw", b(segredo), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);

export async function assinar(texto, segredo) {
  const marca = await crypto.subtle.sign("HMAC", await chave(segredo), b(texto));
  return new Uint8Array(marca).toHex();
}

export async function confere(texto, marca, segredo) {
  if (!/^[0-9a-f]{64}$/.test(marca ?? "")) return false;
  return crypto.subtle.verify("HMAC", await chave(segredo), Uint8Array.fromHex(marca), b(texto));
}
```

Só quem tem o segredo consegue produzir a marca certa. O `verify` compara em tempo constante, e assim a demora da resposta não dá pista. A hora entra na conta para que um aviso antigo, copiado, não sirva de novo.

As rotas do pedido, com o webhook no fim:

```js src/rotas/pedidos.js
import { Hono } from "hono";
import { comprar } from "../casos/comprar.js";
import { podeEntrar } from "../dominio/fila.js";
import { confere } from "../adaptadores/assinatura.js";
import { lerVisita } from "../adaptadores/visita.js";
import { pecas } from "../pecas.js";

export const pedidos = new Hono();

pedidos.post("/pedidos", async (c) => {
  const visita = await lerVisita(c);
  if (!visita || !podeEntrar(visita, Date.now())) return c.json({ erro: "passe pela sala de espera" }, 403);

  const { success } = await c.env.LIMITE.limit({ key: visita.pessoa });
  if (!success) return c.json({ erro: "devagar: tente daqui a um minuto" }, 429);

  const corpo = await c.req.json().catch(() => null);
  const valido = typeof corpo?.sessao === "string" && Array.isArray(corpo.assentos) &&
    corpo.assentos.every((a) => /^[A-Z][0-9]{1,2}$/.test(a));
  if (!valido) return c.json({ erro: "mande sessao e assentos" }, 400);

  const r = await comprar({ sessao: corpo.sessao, assentos: corpo.assentos, pessoa: visita.pessoa }, pecas(c.env));
  return r.ok ? c.json({ pedido: r.pedido, total: r.total }, 202) : c.json({ erro: r.motivo }, 409);
});

pedidos.get("/pedidos/:id", async (c) => {
  const visita = await lerVisita(c);
  const p = await pecas(c.env).pedidos.buscar(c.req.param("id"));
  if (!p || p.pessoa !== visita?.pessoa) return c.json({ erro: "pedido não existe" }, 404); // de outra pessoa: mesma resposta
  const { pessoa, ...mostrar } = p;
  return c.json(mostrar);
});

// quem chama é a empresa de pagamento
pedidos.post("/avisos/pagamento", async (c) => {
  const texto = await c.req.text();
  const [quando, marca] = (c.req.header("x-assinatura") ?? "").split(".");
  const novo = Math.abs(Date.now() - Number(quando)) < 5 * 60_000;
  if (!novo || !(await confere(`${quando}.${texto}`, marca, c.env.SEGREDO_AVISOS))) return c.json({ erro: "assinatura" }, 401);

  const { pedido } = JSON.parse(texto);
  const p = pecas(c.env);
  const dados = await p.pedidos.buscar(pedido);
  if (!dados) return c.json({ erro: "pedido não existe" }, 404);
  if (dados.estado === "aguardando") await p.cobrancas.avisar(pedido, { quando });
  else if (dados.estado === "vencido") { // pagou depois do prazo: o dinheiro volta
    await p.pagamento.devolver({ pedido });
    await p.pedidos.mudarEstado(pedido, "devolvido");
  }
  return c.json({ recebido: true });
});
```

O começo, com a visita e o limite, é assunto do [próximo artigo](/conceitos/ingressos-robos-e-sala-de-espera). Repare no pedido de outra pessoa: a resposta é **404**, e não 403. Um "proibido" confirmaria que ele existe.

## Doze minutos e dez minutos

O lugar fica reservado por **doze** minutos. O PIX vence em **dez**. Os dois de folga existem para quem paga aos 9:59. Até o Workflow acordar e confirmar, o lugar precisa continuar guardado.

**A linha do tempo**

```fluxo
0:00 lugar reservado e PIX criado
9:59 a pessoa paga, e o Workflow acorda
10:00 sem aviso, o Workflow desiste e solta o lugar
10:01 um aviso atrasado encontra "vencido"
12:00 a reserva cairia sozinha, mesmo sem o Workflow
```

E se o aviso chegar às 10:01? O pedido já está `vencido`, e a rota manda devolver.

## A entrada completa

Com todas as peças, o arquivo principal fica assim. A fila entra pela função `queue`:

```js src/index.js
import { Hono } from "hono";
import { emitirIngressos } from "./casos/concluir.js";
import { pecas } from "./pecas.js";
import { catalogo } from "./rotas/catalogo.js";
import { pedidos } from "./rotas/pedidos.js";
import { sala } from "./rotas/sala.js";

export { MapaDeAssentos } from "./adaptadores/mapa-de-assentos.js";
export { Porta } from "./adaptadores/porta.js";
export { Cobranca } from "./cobranca.js";

const app = new Hono().basePath("/api").route("/", catalogo).route("/", sala).route("/", pedidos);
app.onError((erro, c) => {
  console.error(JSON.stringify({ rota: c.req.path, erro: erro.message }));
  return c.json({ erro: "algo falhou aqui; tente de novo" }, 500);
});

export default {
  fetch: app.fetch,
  async queue(lote, env) {
    for (const m of lote.messages) {
      try {
        const novos = await emitirIngressos(m.body, pecas(env));
        console.log(JSON.stringify({ pedido: m.body.pedido, ingressos: novos }));
        m.ack();
      } catch {
        m.retry({ delaySeconds: 10 });
      }
    }
  },
};
```

```json wrangler.jsonc
{
  "name": "ingressos",
  "main": "src/index.js",
  "compatibility_date": "2026-12-15",
  "observability": { "enabled": true },

  "vars": {
    "PAGAMENTO_URL": "http://127.0.0.1:5313",
    "TURNSTILE_URL": "http://127.0.0.1:5313/siteverify",
    "PRAZO_SEGUNDOS": "600",
    "POR_MINUTO": "300",
    "FOLGA": "50"
  },

  "assets": { "directory": "public" },
  "d1_databases": [
    { "binding": "DB", "database_name": "ingressos", "database_id": "ID_DO_BANCO", "migrations_dir": "migrations" }
  ],

  "exports": {
    "MapaDeAssentos": { "type": "durable-object", "storage": "sqlite" },
    "Porta": { "type": "durable-object", "storage": "sqlite" }
  },
  "durable_objects": {
    "bindings": [
      { "name": "MAPAS", "class_name": "MapaDeAssentos" },
      { "name": "PORTA", "class_name": "Porta" }
    ]
  },

  "workflows": [{ "name": "cobranca", "binding": "COBRANCAS", "class_name": "Cobranca" }],
  "queues": {
    "producers": [{ "binding": "FILA", "queue": "ingressos" }],
    "consumers": [{ "queue": "ingressos", "max_batch_timeout": 1, "max_retries": 5, "dead_letter_queue": "ingressos-falhos" }]
  },
  "ratelimits": [{ "name": "LIMITE", "namespace_id": "1001", "simple": { "limit": 10, "period": 60 } }]
}
```

A fila entrega **pelo menos uma vez**. Se a mesma mensagem vier de novo, o `ON CONFLICT DO NOTHING` do banco ignora o ingresso repetido. Depois de cinco falhas, ela vai para `ingressos-falhos`, onde alguém olha.

## A empresa de mentira

Para rodar sem conta em lugar nenhum, este programa imita a empresa de pagamento e o Turnstile:

```js terceiros.mjs
// Imitação local: a empresa de pagamento e o Turnstile.
import http from "node:http";
import { createHash, createHmac } from "node:crypto";

const cobrancas = new Map();
const devolvidos = new Set();
const usados = new Set();

http.createServer(async (pedido, resposta) => {
  let texto = "";
  for await (const parte of pedido) texto += parte;
  const corpo = texto ? JSON.parse(texto) : {};
  const mandar = (dados) => resposta.setHeader("content-type", "application/json").end(JSON.stringify(dados));

  if (pedido.url === "/cobrancas") { // a mesma chave devolve a mesma cobrança
    const chave = pedido.headers["idempotency-key"];
    if (!cobrancas.has(chave)) cobrancas.set(chave, "pix-" + createHash("sha256").update(chave).digest("hex").slice(0, 8));
    return mandar({ pix: cobrancas.get(chave) });
  }
  if (pedido.url === "/devolucoes") { devolvidos.add(corpo.pedido); return mandar({ estado: "devolvido" }); }
  if (pedido.url === "/siteverify") { // cada vale "gente-..." serve uma vez
    const bom = corpo.response.startsWith("gente-") && !usados.has(corpo.response);
    usados.add(corpo.response);
    return mandar({ success: bom });
  }
  if (pedido.url === "/pagar") { // a pessoa pagou: assina o aviso e chama o nosso Worker
    const aviso = JSON.stringify({ pedido: corpo.pedido });
    const quando = Date.now();
    const marca = createHmac("sha256", "outro-segredo-de-mentira").update(`${quando}.${aviso}`).digest("hex");
    const r = await fetch(process.env.U + "/api/avisos/pagamento", { method: "POST", headers: { "x-assinatura": `${quando}.${marca}` }, body: aviso });
    return mandar({ aviso: r.status });
  }
  mandar({ cobrancas: cobrancas.size, devolvidos: devolvidos.size });
}).listen(5313, "127.0.0.1");
```

Os segredos do computador ficam em `.dev.vars`, que não vai para o Git. São três: `SEGREDO`, `SEGREDO_AVISOS` e `TURNSTILE_SEGREDO`.

## Os três finais, rodando

Prazo de dois segundos no lugar de dez minutos, e a empresa de pagamento imitada:

```text simulação local, com prazo de 2 segundos
aviso falso para Beto: 401
Ana pagou no prazo:    pago, ingressos: 1
Beto não pagou:        vencido, ingressos: 0
Caio pagou tarde:      devolvido, ingressos: 0
aviso repetido da Ana: pago, ingressos: 1
mapa:                  A1
```

No mapa ficou só o A1. Os lugares de Beto e Caio voltaram para a venda sem ninguém mexer.

> [!nao] O segredo do webhook não é o da API
>
> Use um segredo para cada coisa e troque-os em datas diferentes. E leia a página de assinatura do seu meio de pagamento: cada um monta o texto assinado de um jeito, e o deste projeto é só um exemplo.

> [!atencao] Desenhe os finais antes do começo
>
> Pagou, não pagou, pagou tarde. Escreva os três no papel e só então o código. O caminho feliz é a parte pequena.
