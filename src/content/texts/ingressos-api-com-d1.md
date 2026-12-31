> [!definicao]
>
> Esta parte cria a **base**: as tabelas de eventos, sessões, pedidos e ingressos, a API que lista tudo e a página que desenha o mapa. Ainda ninguém compra. O capricho aqui poupa sustos depois.

> [!analogia] O álbum com espaços numerados
>
> No álbum de figurinhas, cada espaço tem **número e tamanho**. A figurinha 37 só cabe no 37, e não há dois 37. Quem desenhou o álbum evitou a bagunça **antes** da primeira figurinha. Uma tabela bem feita é esse álbum.

```animacao
album-com-numeros-cloudflare
```

## As tabelas

```sql migrations/0001_inicio.sql
CREATE TABLE evento (
  id    TEXT PRIMARY KEY,
  nome  TEXT NOT NULL,
  local TEXT NOT NULL
) STRICT;

CREATE TABLE sessao (
  id        TEXT PRIMARY KEY,
  evento_id TEXT NOT NULL REFERENCES evento(id),
  quando    TEXT NOT NULL,
  preco     INTEGER NOT NULL CHECK (preco >= 0),   -- em centavos
  fileiras  INTEGER NOT NULL,
  colunas   INTEGER NOT NULL
) STRICT;
CREATE INDEX sessao_por_evento ON sessao (evento_id, quando);

CREATE TABLE pedido (
  id        TEXT PRIMARY KEY,
  sessao_id TEXT NOT NULL REFERENCES sessao(id),
  pessoa    TEXT NOT NULL,
  total     INTEGER NOT NULL,
  estado    TEXT NOT NULL DEFAULT 'aguardando'
            CHECK (estado IN ('aguardando', 'pago', 'vencido', 'devolver', 'devolvido')),
  pix       TEXT,
  criado    TEXT NOT NULL DEFAULT (datetime('now'))
) STRICT;
CREATE INDEX pedido_por_pessoa ON pedido (pessoa, criado);

CREATE TABLE pedido_assento (
  pedido_id TEXT NOT NULL REFERENCES pedido(id),
  assento   TEXT NOT NULL,
  PRIMARY KEY (pedido_id, assento)
) STRICT;

CREATE TABLE ingresso (
  codigo    TEXT PRIMARY KEY,
  pedido_id TEXT NOT NULL REFERENCES pedido(id),
  sessao_id TEXT NOT NULL,
  assento   TEXT NOT NULL,
  UNIQUE (sessao_id, assento)                      -- a segunda tranca
) STRICT;
```

| Escolha | O que ela impede |
| --- | --- |
| `STRICT` | Texto no lugar de número |
| `preco INTEGER` em centavos | O centavo que some na soma |
| `CHECK (estado IN ...)` | Um estado inventado por erro de digitação |
| `UNIQUE (sessao_id, assento)` | Dois ingressos para a mesma cadeira, **aconteça o que acontecer** no código |
| Índice por evento e hora | Ler a tabela inteira para achar três sessões |

O assento livre **não** está no D1. A disputa por ele fica no [Durable Object](/conceitos/ingressos-lugar-unico-com-durable-objects); aqui mora o que já foi decidido.

## Uma consulta só

O jeito ingênuo busca os eventos e, para cada um, pergunta as sessões. Com 40 eventos, são **41** perguntas. Este adaptador faz uma:

```js src/adaptadores/catalogo-d1.js
export const catalogoD1 = (db) => ({
  async eventos() {
    const { results } = await db
      .prepare(
        `SELECT e.id, e.nome, e.local, s.id AS sessao, s.quando, s.preco
           FROM evento e JOIN sessao s ON s.evento_id = e.id
          ORDER BY e.nome, s.quando`,
      )
      .all();
    const porId = new Map();
    for (const { id, nome, local, ...sessao } of results) {
      if (!porId.has(id)) porId.set(id, { id, nome, local, sessoes: [] });
      porId.get(id).sessoes.push(sessao);
    }
    return [...porId.values()];
  },
  sessao: (id) => db.prepare("SELECT id, quando, preco, fileiras, colunas FROM sessao WHERE id = ?").bind(id).first(),
});
```

O `for` do fim só arruma as linhas repetidas em uma lista por evento. O [desempenho](/conceitos/ingressos-desempenho) mostra a diferença em números.

## As rotas de leitura

```js src/rotas/catalogo.js
import { Hono } from "hono";
import { pecas } from "../pecas.js";
import { guardado } from "./guardado.js";

export const catalogo = new Hono();

// igual para todos e quase nunca muda: um minuto de cópia
catalogo.get("/eventos", guardado(60), async (c) => c.json(await pecas(c.env).catalogo.eventos()));

// igual para todos e muda o tempo todo: um segundo de cópia já alivia muito
catalogo.get("/sessoes/:id/mapa", guardado(1), async (c) => {
  const p = pecas(c.env);
  const sessao = await p.catalogo.sessao(c.req.param("id"));
  if (!sessao) return c.json({ erro: "sessão não existe" }, 404);
  return c.json(await p.mapas.da(sessao.id).ver(sessao));
});
```

E o pequeno guarda-cópias que elas usam:

```js src/rotas/guardado.js
// Guarda a resposta boa na borda por alguns segundos. Só para o que é igual para todos.
export const guardado = (segundos) => async (c, seguir) => {
  const url = new URL(c.req.url);
  const chave = new Request(url.origin + url.pathname); // sem a busca: ?x=1 não cria outra cópia
  const copia = await caches.default.match(chave);
  if (copia) return new Response(copia.body, copia);

  await seguir();
  if (c.res.status !== 200) return;
  c.res.headers.set("cache-control", `public, max-age=${segundos}`);
  c.executionCtx.waitUntil(caches.default.put(chave, c.res.clone()));
};
```

A chave **ignora a busca** do endereço. Sem isso, `?a=1`, `?a=2` e `?a=3` criariam uma cópia cada, e qualquer curioso esvaziaria o seu cache.

Por enquanto, a entrada junta só isso:

```js src/index.js
import { Hono } from "hono";
import { catalogo } from "./rotas/catalogo.js";

export { MapaDeAssentos } from "./adaptadores/mapa-de-assentos.js";

const app = new Hono().basePath("/api").route("/", catalogo);
export default app;
```

```text simulação local
Forró no Galpão, Galpão da Praça
   forro-sab 2027-02-06T21:00 6000
   forro-dom 2027-02-07T18:00 5000
O Guarda-Chuva Amarelo, Teatro da Escola
   teatro-sex 2027-02-12T20:00 4000

/api/sessoes/teatro-sex/mapa
{"total":50,"ocupados":[]}  200

/api/sessoes/nao-existe/mapa
{"erro":"sessão não existe"}  404

/api/eventos
Cache-Control: public, max-age=60
```

## O banco recusando

Tentei gravar três absurdos direto no banco, sem passar pelo código:

```text o que o D1 respondeu
estado inventado             CHECK constraint failed: estado
preço em texto              cannot store TEXT value in INTEGER column
segundo dono para o C7       UNIQUE constraint failed: ingresso.sessao_id, ingresso.assento
```

## A página

O desenho do mapa é uma função que recebe dados e devolve texto. Assim dá para testar sem navegador:

```js public/mapa.js
// Só monta o texto do mapa. Sem tela e sem rede, dá para testar em qualquer lugar.
export function desenhar({ total, ocupados }, colunas, escolhidos = new Set()) {
  const tomados = new Set(ocupados);
  let html = "";
  for (let i = 0; i < total; i++) {
    const codigo = String.fromCharCode(65 + Math.floor(i / colunas)) + ((i % colunas) + 1);
    const tomado = tomados.has(codigo);
    const estado = tomado ? "ocupado" : escolhidos.has(codigo) ? "escolhido" : "livre";
    html += `<button data-codigo="${codigo}" class="${estado}"${tomado ? " disabled" : ""} aria-label="${codigo}, ${estado}"></button>`;
  }
  return html;
}
```

```text seis lugares, um ocupado e um escolhido
<button data-codigo="A1" class="livre" aria-label="A1, livre"></button>
<button data-codigo="A2" class="ocupado" disabled aria-label="A2, ocupado"></button>
<button data-codigo="A3" class="livre" aria-label="A3, livre"></button>
<button data-codigo="B1" class="escolhido" aria-label="B1, escolhido"></button>
<button data-codigo="B2" class="livre" aria-label="B2, livre"></button>
<button data-codigo="B3" class="livre" aria-label="B3, livre"></button>
```

O `aria-label` conta ao leitor de telas o lugar e o estado. Cor sozinha não chega a quem não a vê. A página que usa a função tem também o Turnstile e o botão de comprar, e está no fim deste artigo. Eu conferi só a função acima; abra a página no navegador e ajuste ao seu gosto.

> [!nao] O mapa da tela é uma foto
>
> Entre desenhar e clicar, alguém pode ter comprado. A tela **sugere**; quem decide é o servidor. Por isso a resposta "C7 já foi" precisa ser uma mensagem boa, e não um erro feio.

## O arquivo da página

```html public/index.html
<!doctype html>
<html lang="pt-BR">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Ingressos</title>
<style>
  #mapa { display: grid; grid-template-columns: repeat(20, 1fr); gap: 4px; max-width: 640px }
  #mapa button { aspect-ratio: 1; border: 0; border-radius: 4px; background: #2e7d32 }
  #mapa .escolhido { background: #1565c0 }
  #mapa .ocupado { background: #9e9e9e }
</style>
<h1>Forró no Galpão</h1>
<p id="aviso" role="status">Escolha até quatro lugares.</p>
<div id="mapa"></div>
<div class="cf-turnstile" data-sitekey="1x00000000000000000000AA" data-callback="entrar"></div>
<button id="comprar">Comprar</button>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<script type="module">
  import { desenhar } from "./mapa.js";
  const SESSAO = "forro-sab";
  const escolhidos = new Set();
  const caixa = document.querySelector("#mapa");
  const avisar = (t) => (document.querySelector("#aviso").textContent = t);
  const api = async (caminho, corpo) => {
    const r = await fetch("/api" + caminho, corpo && { method: "POST", body: JSON.stringify(corpo) });
    return { ok: r.ok, ...(await r.json()) };
  };
  const atualizar = async () => (caixa.innerHTML = desenhar(await api(`/sessoes/${SESSAO}/mapa`), 20, escolhidos));

  caixa.addEventListener("click", ({ target }) => {
    const { codigo } = target.dataset;
    if (!codigo) return;
    escolhidos.delete(codigo) || escolhidos.add(codigo);
    atualizar();
  });
  window.entrar = async (vale) => {
    const { segundos, erro } = await api("/sala", { vale });
    avisar(erro ?? (segundos ? `Sua vez chega em ${segundos} segundos. Deixe a página aberta.` : "Pode comprar."));
    if (segundos) setTimeout(() => avisar("Chegou a sua vez."), segundos * 1000);
  };
  document.querySelector("#comprar").addEventListener("click", async () => {
    const r = await api("/pedidos", { sessao: SESSAO, assentos: [...escolhidos] });
    avisar(r.ok ? `Lugares guardados por dez minutos. Pedido ${r.pedido}.` : r.erro);
    escolhidos.clear();
    atualizar();
  });
  atualizar();
  setInterval(() => document.hidden || atualizar(), 5000);
</script>
</html>
```

> [!atencao] Duas trancas
>
> O Durable Object garante um dono por assento. O `UNIQUE` garante **de novo**. Se um dia alguém errar a primeira, a segunda grita em vez de vender duas vezes.
