> [!definicao]
>
> Otimizar é **trocar palpite por número**. Aqui cada mudança do projeto é medida no motor local dos Workers, com o mesmo programa de carga. Os milissegundos são deste computador e mudam a cada vez. O que se leva para o mundo real é a **proporção** e a **contagem**.

> [!analogia] O cronômetro do nadador
>
> O nadador jura que perde tempo na braçada. O técnico filma e cronometra: a braçada é ótima; ele perde **na virada**. Dois meses de treino de braço não mudariam nada. Primeiro o cronômetro, depois o treino.

```animacao
cronometro-do-nadador-cloudflare
```

## O cronômetro

```js carga.mjs
// carga.mjs: N pedidos, C de cada vez. Mostra o tempo do meio (p50) e o dos lentos (p95).
export async function carga(nome, total, juntos, pedir) {
  const tempos = [];
  let proximo = 0;
  let falhas = 0;
  const comeco = performance.now();
  await Promise.all(
    Array.from({ length: juntos }, async () => {
      while (proximo < total) {
        const i = proximo++;
        const t = performance.now();
        const r = await pedir(i);
        await r.arrayBuffer();
        if (!r.ok) falhas++;
        tempos.push(performance.now() - t);
      }
    }),
  );
  const segundos = (performance.now() - comeco) / 1000;
  tempos.sort((a, b) => a - b);
  const p = (x) => tempos[Math.floor((tempos.length - 1) * x)].toFixed(1).padStart(6);
  console.log(`${nome.padEnd(26)} p50 ${p(0.5)} ms   p95 ${p(0.95)} ms   ${String(Math.round(total / segundos)).padStart(5)} por segundo${falhas ? `   ${falhas} recusados` : ""}`);
}
```

**p50** é o tempo do pedido do meio: metade foi mais rápida. **p95** é o dos lentos: só 5% demoraram mais. A média esconde os lentos, e são eles que reclamam.

## 1. Quarenta e três perguntas viram uma

Com 42 eventos no banco, a lista de três jeitos: uma pergunta por evento, uma só com `JOIN`, e com cópia de 60 segundos:

```text 300 pedidos, 10 de cada vez
/ingenuo                   p50  100.2 ms   p95  132.8 ms      97 por segundo
/junto                     p50   16.7 ms   p95   20.2 ms     597 por segundo
/guardado                  p50   10.9 ms   p95   15.1 ms     896 por segundo
```

O `JOIN` foi várias vezes mais rápido, e com o banco **ao lado**, no mesmo processo. Na rede de verdade, cada pergunta é uma viagem. Com 5 ms por viagem, 43 perguntas em fila dão mais de 200 ms, e uma dá 5.

A cópia ganhou pouco aqui, porque o banco local é instantâneo. Em produção ela evita a viagem **e** a leitura cobrada.

## 2. Um segundo de cache no mapa

Todo mundo olha o mapa o tempo todo. Um show de 1.980 lugares, 3.000 olhadas, 50 de cada vez:

```text o mapa direto do objeto e com cópia de 1 segundo
/mapa-direto               p50   26.9 ms   p95   37.9 ms    1705 por segundo
                           foram ao objeto: 3000
/mapa-guardado             p50   29.7 ms   p95   40.7 ms    1663 por segundo
                           foram ao objeto: 1
```

O tempo quase não mudou. A linha que importa é a outra: **quantas foram ao objeto**. Ele é um só no mundo e atende um por vez. Menos olhadas significa mais espaço para quem está comprando.

Por que mais de uma por segundo? Quando a cópia vence, os pedidos que chegam **juntos** passam juntos, antes de a nova ser guardada. Tudo bem: a carga caiu mesmo assim.

> A cópia é por ponto da rede. Com cinquenta pontos atendendo, seriam umas cinquenta idas por segundo, longe das mil que o objeto aguenta.

## 3. Gravar uma cadeira, e não o teatro

O jeito tentador é guardar o mapa num texto JSON só. Cada venda lê tudo, muda uma cadeira e grava tudo:

```text 500 vendas seguidas dentro do objeto
texto    500 vendas em 415 ms, 197 KB regravados a cada venda
linhas   500 vendas em 32 ms, 1 linha por venda
```

A versão do projeto grava **uma linha** por cadeira e mantém uma cópia na memória para decidir. Em 500 vendas, a outra regravou o teatro 500 vezes.

## 4. Dizer "não" sem ir ao banco

Na abertura, quase todas as respostas são "já foi". Cada uma lia a sessão no D1 só para descobrir o preço que não ia usar. Este adaptador lembra dela por um minuto:

```js src/adaptadores/lembrado.js
// Guarda na memória do Worker os dados de uma sessão, que quase nunca mudam.
// Cada cópia do Worker tem a sua memória, e ela some quando a cópia é desligada.
const memoria = new Map();
const VALE_MS = 60_000;

export const lembrado = (catalogo) => ({
  ...catalogo,
  async sessao(id) {
    const guardada = memoria.get(id);
    if (guardada && guardada.ate > Date.now()) return guardada.dados;
    const dados = await catalogo.sessao(id);
    if (dados) memoria.set(id, { dados, ate: Date.now() + VALE_MS });
    return dados;
  },
});
```

Mil compras de um lugar já vendido, sem e com a lembrança:

```text 1.000 recusas, 20 de cada vez
sem lembrar                p50   35.9 ms   p95   54.4 ms     514 por segundo
                           consultas ao D1: 1001
com lembrar                p50   30.9 ms   p95   43.4 ms     611 por segundo
                           consultas ao D1: 1
```

O tempo **ficou parecido**. Se eu olhasse só o relógio, jogaria a mudança fora. A contagem diz outra coisa: as consultas sumiram. Com o banco a milhares de quilômetros, cada uma seria uma travessia.

É a lição mais útil desta página: o computador local não tem **distância**. Conte as viagens.

## Onde vai o tempo de uma compra

O `wrangler dev` guarda o [trace](/conceitos/traces-em-workers) de cada pedido. Uma compra bem-sucedida, com os passos principais:

```text os passos da segunda compra, em ordem
passo                ms
limite por pessoa    2
mapa: reservar       6
D1: anotar o pedido  5
Workflow: abrir      4
```

Não aparece consulta à sessão: ela foi lembrada da primeira compra. Os passos estão **em fila** porque cada um depende do anterior. Anotar o pedido antes de reservar seria mais rápido e errado.

## O que eu não medi

- **A distância.** Entre a pessoa, o Worker, o objeto e o banco. Só a rede de verdade mostra.
- **O arranque frio** e a troca de máquina.
- **O limite da conta.** O simulador não corta em 10 ms de processador.

Meça de novo depois de publicar, com uma [versão gradual](/conceitos/versoes-e-publicacao-gradual-em-workers) e os números do painel.

## A bancada

Os jeitos ingênuos não fazem parte do projeto. Eles moram num Worker separado, só para comparar:

```js medidas/index.js
// Bancada de medida: a mesma pergunta respondida de jeitos diferentes.
import { DurableObject } from "cloudflare:workers";
import { Hono } from "hono";
import { catalogoD1 } from "../src/adaptadores/catalogo-d1.js";
import { guardado } from "../src/rotas/guardado.js";
import { MapaDeAssentos } from "../src/adaptadores/mapa-de-assentos.js";
import { reservar } from "../src/dominio/assentos.js";

export class Medido extends MapaDeAssentos {
  ver(planta) { this.idas = (this.idas ?? 0) + 1; return super.ver(planta); }
  contagem() { const n = this.idas ?? 0; this.idas = 0; return n; }
  async vender(n, planta) {
    for (let i = 0; i < n; i++) await this.reservar(venda(i, planta));
    return { bytes: 0 };
  }
}

// o jeito ingênuo: o mapa inteiro num texto só
export class NumTextoSo extends DurableObject {
  async vender(n, planta) {
    for (let i = 0; i < n; i++) await this.reservar(venda(i, planta));
    return { bytes: JSON.stringify(await this.ctx.storage.get("mapa")).length };
  }
  async reservar({ planta, ...p }) {
    const texto = await this.ctx.storage.get("mapa");
    const mapa = new Map(texto ? JSON.parse(texto) : montar(planta));
    const r = reservar(mapa, { ...p, agora: Date.now() });
    if (!r.ok) return r;
    for (const m of r.mudancas) mapa.set(m.codigo, m);
    await this.ctx.storage.put("mapa", JSON.stringify([...mapa]));
    return { ok: true };
  }
}
function* montar({ fileiras, colunas }) {
  for (let f = 0; f < fileiras; f++)
    for (let c = 1; c <= colunas; c++) {
      const codigo = String.fromCharCode(65 + f) + c;
      yield [codigo, { codigo, estado: "livre", pessoa: null, pedido: null, ate: null }];
    }
}

const venda = (i, planta) => ({ assentos: [String.fromCharCode(65 + Math.floor(i / 99)) + ((i % 99) + 1)], pessoa: "p" + i, pedido: "n" + i, planta });
const PLANTA = { fileiras: 20, colunas: 99 };
const app = new Hono();

app.get("/ingenuo", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT id, nome, local FROM evento ORDER BY nome").all();
  for (const e of results) // uma pergunta nova para cada evento
    e.sessoes = (await c.env.DB.prepare("SELECT id AS sessao, quando, preco FROM sessao WHERE evento_id = ? ORDER BY quando").bind(e.id).all()).results;
  return c.json(results);
});
app.get("/junto", async (c) => c.json(await catalogoD1(c.env.DB).eventos()));
app.get("/guardado", guardado(60), async (c) => c.json(await catalogoD1(c.env.DB).eventos()));

app.get("/mapa-direto", async (c) => c.json(await c.env.LINHAS.getByName("show").ver(PLANTA)));
app.get("/mapa-guardado", guardado(1), async (c) => c.json(await c.env.LINHAS.getByName("show").ver(PLANTA)));
app.get("/idas", async (c) => c.text(String(await c.env.LINHAS.getByName("show").contagem())));

// 500 vendas seguidas dentro do objeto, sem o vaivém do HTTP no meio
app.get("/vendas/:jeito", async (c) => c.json(await c.env[c.req.param("jeito")].getByName("vendas").vender(500, PLANTA)));
export default app;
```

```js medidas/medir.mjs
import { carga } from "../carga.mjs";
const U = process.env.U;
const de = (caminho) => () => fetch(U + caminho);
const que = process.argv[2];

if (que === "catalogo") {
  for (const c of ["/ingenuo", "/junto", "/guardado"]) { await de(c)(); await carga(c, 300, 10, de(c)); }
}
if (que === "mapa") {
  for (const c of ["/mapa-direto", "/mapa-guardado"]) {
    await (await de(c)()).text(); await (await fetch(U + "/idas")).text();
    await carga(c, 3000, 50, de(c));
    console.log(`${" ".repeat(26)} foram ao objeto: ${await (await fetch(U + "/idas")).text()}`);
  }
}
if (que === "vendas") {
  for (const j of ["TEXTO", "LINHAS"]) {
    const t = performance.now();
    const { bytes } = await (await fetch(`${U}/vendas/${j}`)).json();
    const ms = performance.now() - t;
    console.log(j.toLowerCase().padEnd(8), `500 vendas em ${ms.toFixed(0)} ms,`, bytes ? `${(bytes / 1024).toFixed(0)} KB regravados a cada venda` : "1 linha por venda");
  }
}
```

> [!nao] Não teste carga no que não é seu
>
> O programa desta página aponta para `127.0.0.1`. Contra um endereço público, mesmo que seu, milhares de pedidos parecem ataque, podem custar dinheiro e derrubar vizinhos. Combine antes e suba devagar.

> [!atencao] Uma mudança por vez
>
> Quem muda três coisas e mede uma vez não sabe qual ajudou. Uma mudança, uma medida, uma linha anotada. O caderno vale mais que a memória.
