> [!definicao]
>
> Otimizar a **rede** é mandar menos bytes, mandar mais cedo e não mandar de novo. São três consertos diferentes, e cada um ajuda um visitante diferente: o da rede lenta, o da distância e o que voltou.

> [!analogia] O saco a vácuo
>
> A mudança tem dez edredons. Dentro de sacos a vácuo, eles ocupam o lugar de um. O caminhão sai com **a primeira viagem já às sete**, sem esperar a cozinha ser empacotada. E o que não mudou de endereço, como a piscina do clube, ninguém leva.

```animacao
saco-a-vacuo-loja
```

## Ver o que está viajando

| Arquivo | Como estava | Comprimido |
| --- | --- | --- |
| Página | 535 kB | 38 kB |
| `biblioteca.js` | 408 kB | 256 kB |
| `lento.js` | 0,6 kB | 0,3 kB |

A página tem 535 kB porque leva **o catálogo inteiro da categoria** dentro dela, para a busca funcionar. São dois mil produtos com a descrição, para mostrar 48. Texto repetido comprime muito bem. A biblioteca comprime mal, porque é cheia de dados que parecem sorteados.

A 1,6 megabit por segundo, 535 kB são **2,7 segundos** só de transporte.

## Servir os arquivos

```ts src/http/arquivos.ts
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";

const TIPOS: Record<string, string> = { js: "text/javascript; charset=utf-8", jpg: "image/jpeg", avif: "image/avif" };
export type Arquivo = { tipo: string; puro: Buffer; br?: Buffer; gzip?: Buffer; eterno: boolean };

// Lê e comprime cada arquivo uma vez, quando a loja abre. O nome ganha um resumo do conteúdo.
export function arquivos(comRede: boolean) {
  const prontos = new Map<string, Arquivo>(), nomes = new Map<string, string>();
  for (const caminho of ["dados/biblioteca.js", "navegador/lento.js", "navegador/rapido.js"]) {
    const puro = readFileSync(caminho), nome = basename(caminho);
    const publico = comRede ? nome.replace(".js", `.${createHash("sha256").update(puro).digest("hex").slice(0, 10)}.js`) : nome;
    nomes.set(nome, `/${publico}`);
    prontos.set(`/${publico}`, { tipo: TIPOS.js!, puro, eterno: comRede, ...(comRede && { br: brotliCompressSync(puro), gzip: gzipSync(puro) }) });
  }
  return {
    endereco: (nome: string) => nomes.get(nome) ?? `/${nome}`,
    achar(caminho: string): Arquivo | undefined {
      const foto = /^\/fotos\/([\w-]+)\.(jpg|avif)$/.exec(caminho);
      if (foto && !prontos.has(caminho)) {
        const local = join("dados/fotos", `${foto[1]}.${foto[2]}`);
        if (existsSync(local)) prontos.set(caminho, { tipo: TIPOS[foto[2]!]!, puro: readFileSync(local), eterno: comRede });
      }
      return prontos.get(caminho);
    },
  };
}
```

**Comprimir uma vez.** O Brotli no máximo é lento para comprimir e rápido para abrir. Como o arquivo não muda, o trabalho é feito uma vez, quando a loja liga.

**Um resumo no nome.** `rapido.js` vira algo como `rapido.3fa81c22d0.js`, e as dez letras são calculadas a partir do conteúdo. Se o arquivo mudar, o nome muda. Por isso o navegador pode guardar por um ano **sem nunca perguntar** se há novidade: `immutable`. A versão antiga usava `no-store`, a etiqueta que alguém pôs “para garantir” depois de um dia em que os clientes viram a versão velha.

## Mandar a cabeça primeiro

```ts src/http/servidor.ts
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { constants, createGzip } from "node:zlib";
import type { Cronometro } from "../aplicacao/vitrine.ts";
import type { ItemDeBusca, Vitrine } from "../dominio/vitrine.ts";
import { cronometro } from "../infra/cronometro.ts";
import { type arquivos, type Arquivo } from "./arquivos.ts";
import { cabeca, corpo } from "./html.ts";

export type Ajustes = Record<"banco" | "servidor" | "rede" | "navegador" | "imagens", boolean>;
type Pecas = {
  ajustes: Ajustes;
  vitrine(categoria: string, relogio: Cronometro): Promise<Vitrine>;
  todos(categoria: string): Promise<ItemDeBusca[]>;
  estaticos: ReturnType<typeof arquivos>;
};
const CATEGORIAS = new Set(["botoes", "ziperes", "linhas", "fitas", "rendas"]);

export const servidor = ({ ajustes, vitrine, todos, estaticos }: Pecas) => createServer(async (pedido, resposta) => {
  const url = new URL(pedido.url ?? "/", "http://loja"), [, area = "", nome = ""] = url.pathname.split("/");
  try {
    const arquivo = estaticos.achar(url.pathname);
    if (arquivo) return enviarArquivo(pedido, resposta, arquivo);
    if (!CATEGORIAS.has(nome) || !["categoria", "catalogo"].includes(area)) return void resposta.writeHead(404).end("não existe");
    if (area === "catalogo") {
      resposta.setHeader("cache-control", "max-age=300");
      return await enviarTexto(pedido, resposta, "application/json", [JSON.stringify((await todos(nome)).map((p) => [p.codigo, p.nome, p.preco]))]);
    }
    const relogio = cronometro(), cedo = cabeca(nome, ajustes, estaticos.endereco);
    const resto = async () => corpo(await vitrine(nome, relogio), ajustes.navegador ? null : await todos(nome), ajustes);
    if (ajustes.rede) return await enviarTexto(pedido, resposta, "text/html", (async function* () { yield cedo; yield await resto(); })());
    const pagina = cedo + await resto(); // só responde quando tudo ficou pronto
    resposta.writeHead(200, { "content-type": "text/html; charset=utf-8", "server-timing": relogio.cabecalho() }).end(pagina);
  } catch (erro) {
    console.error(erro);
    if (resposta.headersSent) resposta.destroy(); else resposta.writeHead(500).end("erro interno");
  }
});

const aceita = (pedido: IncomingMessage, forma: string) => String(pedido.headers["accept-encoding"] ?? "").includes(forma);

function enviarArquivo(pedido: IncomingMessage, resposta: ServerResponse, a: Arquivo) {
  const forma = a.br && aceita(pedido, "br") ? "br" : a.gzip && aceita(pedido, "gzip") ? "gzip" : undefined;
  resposta.writeHead(200, {
    "content-type": a.tipo, vary: "accept-encoding",
    "cache-control": a.eterno ? "public, max-age=31536000, immutable" : "no-store",
    ...(forma && { "content-encoding": forma }),
  }).end(forma ? a[forma] : a.puro);
}

// Manda cada pedaço assim que ele fica pronto. O "flush" impede o gzip de segurar o primeiro.
async function enviarTexto(pedido: IncomingMessage, resposta: ServerResponse, tipo: string, pedacos: Iterable<string> | AsyncIterable<string>) {
  resposta.setHeader("content-type", `${tipo}; charset=utf-8`);
  if (!aceita(pedido, "gzip")) return pipeline(Readable.from(pedacos), resposta);
  resposta.writeHead(200, { "content-encoding": "gzip", vary: "accept-encoding" });
  await pipeline(Readable.from(pedacos), createGzip({ flush: constants.Z_SYNC_FLUSH }), resposta);
}
```

Compare os dois caminhos. O antigo monta a página inteira e só então responde. O novo envia a `cabeca` **antes** de chamar o banco: nela estão o estilo, o título e o endereço da foto de capa. Enquanto o servidor espera os parceiros, o navegador já está baixando a foto.

O `Z_SYNC_FLUSH` faz parte do conserto. Sem ele, o gzip junta um bocado de texto antes de soltar o primeiro pedaço, e a cabeça ficaria presa esperando o corpo. É o tipo de detalhe que **anula a otimização em silêncio**. Por isso um teste confere que o primeiro pedaço chega sem a lista.

```ts src/http/html.ts
import { type ItemDeBusca, moeda, type Vitrine } from "../dominio/vitrine.ts";
import type { Ajustes } from "./servidor.ts";

const limpo = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const ESTILO = `body{font:16px system-ui;margin:0 auto;max-width:960px;padding:0 12px}h1{font-size:24px}#capa{width:100%;height:auto;display:block}
#lista{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;padding:0;list-style:none}#lista img{width:100%;height:auto}`;

export function cabeca(categoria: string, ajustes: Ajustes, arquivo: (nome: string) => string): string {
  const roteiros = ajustes.navegador
    ? `<script type="module" src="${arquivo("rapido.js")}"></script>`
    : `<script src="${arquivo("biblioteca.js")}"></script><script defer src="${arquivo("lento.js")}"></script>`;
  const capa = ajustes.imagens
    ? `<img id="capa" src="/fotos/capa-800.avif" srcset="/fotos/capa-800.avif 800w, /fotos/capa-1600.avif 1600w" sizes="(max-width: 960px) 100vw, 960px" width="2000" height="1000" fetchpriority="high" alt="Botões e linhas da coleção de inverno">`
    : `<img id="capa" src="/fotos/capa.jpg" alt="Botões e linhas da coleção de inverno">`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${limpo(categoria)} | Armarinho</title>
<style>${ESTILO}</style>${roteiros}</head><body><h1>Armarinho: ${limpo(categoria)}</h1>${capa}
<label>Procurar <input id="busca" data-categoria="${limpo(categoria)}"></label>`;
}

export function corpo({ produtos, recado }: Vitrine, todos: ItemDeBusca[] | null, ajustes: Ajustes): string {
  const foto = (i: number, codigo: number) => ajustes.imagens
    ? `<img src="/fotos/p${codigo % 12}-240.avif" width="480" height="480" alt=""${i > 3 ? ' loading="lazy"' : ""}>`
    : `<img src="/fotos/p${codigo % 12}.jpg?${codigo}" alt="">`;
  const itens = produtos.map((p, i) => `<li>${foto(i, p.codigo)}<b>${limpo(p.nome)}</b><br>${moeda(p.preco)} · nota ${p.nota.toFixed(1)} (${p.avaliacoes})</li>`).join("\n");
  const dados = todos ? `<script>window.CATALOGO=${JSON.stringify(todos).replaceAll("<", "\\u003c")}</script>` : "";
  return `<p>${limpo(recado.entrega)}. ${limpo(recado.promocao)}</p><ul id="lista">${itens}</ul>${dados}</body></html>`;
}
```

Há um preço: depois que a cabeça saiu, não dá mais para mudar o código da resposta. Se o banco falhar no meio, a página já disse “200, tudo certo”. O servidor corta a conexão, para o navegador perceber que faltou um pedaço.

## O resultado, e uma piora

| | Antes | Depois |
| --- | --- | --- |
| 1ª pintura | 7,06 s | 3,66 s |
| Maior pintura | 7,06 s | **8,68 s** |
| Baixado | 2.868 kB | 2.219 kB |

A primeira pintura caiu quase pela metade. A maior pintura **piorou 1,6 segundo**, e esse é um dos resultados mais importantes do projeto.

A explicação mais provável está na fila. Antes, o navegador demorava a descobrir as 48 fotos dos produtos, porque a página era enorme. A foto de capa ia quase sozinha. Agora a página chega depressa, as 48 fotos são descobertas logo, e **todas disputam a mesma rede** com a capa. O artigo sobre o navegador testa esse palpite, dando prioridade à capa.

> [!nao] Desfazer porque um número piorou
>
> Seria um erro voltar atrás aqui. A rede está melhor, e um problema que estava escondido apareceu. A regra é entender a piora antes de decidir. Se você não consegue explicar por que piorou, aí sim, volte.

> [!atencao] Compressão gasta processador
>
> O HTML é comprimido a cada visita, porque muda. Com poucas visitas, nem se nota. Com milhares por segundo, vale guardar a página já comprimida ou deixar isso para a borda da rede (CDN). Fotos em JPEG e AVIF **já são comprimidas**: passar gzip nelas gasta tempo e não ganha nada.
