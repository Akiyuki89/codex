> [!definicao]
>
> A **figueira estranguladora** (*strangler fig*) é o padrão em que o sistema novo cresce **em volta** do antigo, tomando uma função por vez, até o antigo não fazer mais nada. O nome foi dado por Martin Fowler em 2004, inspirado na árvore que cresce assim. O ponto de partida é sempre o mesmo: alguém na frente, que decide para onde vai cada pedido.

> [!analogia] A telefonista da fábrica
>
> Todos os clientes ligam para o mesmo número. A telefonista sabe que cobranças agora são com o setor novo e que compras ainda são com o seu Osvaldo. Ela transfere, e quem ligou nem percebe. Se o setor novo não atende, ela **passa de volta para o seu Osvaldo**. No dia em que ele se aposentar, o número continua igual.

```animacao
telefonista-da-fabrica-sebo
```

## Três modos

| Modo | Quem responde ao cliente | O que a nova faz |
| --- | --- | --- |
| `antiga` | A antiga | Nada |
| `sombra` | A antiga | Calcula também, e a resposta só serve para comparar |
| `nova` | A nova, para uma parte das pessoas | Atende de verdade |

```json portaria/rotas.json
{ "/livros": { "modo": "antiga" }, "/frete": { "modo": "antiga" }, "/comprar": { "modo": "antiga" } }
```

```ts portaria/portaria.ts
// Fica na frente das duas lojas. O endereço da loja passa a ser o dela.
import { createHash } from "node:crypto";
import { appendFileSync, readFileSync, watchFile } from "node:fs";
import { createServer } from "node:http";
import { comparar } from "./comparar.ts";

type Rota = { modo: "antiga" } | { modo: "sombra" } | { modo: "nova"; porcento: number };
type Resposta = { status: number; corpo: string };
const { ANTIGA = "http://127.0.0.1:28801", NOVA = "http://127.0.0.1:28802", ROTAS = "portaria/rotas.json", PORTA = "28800", DIFERENCAS = "diferencas.jsonl" } = process.env;

let rotas: Record<string, Rota> = JSON.parse(readFileSync(ROTAS, "utf8"));
watchFile(ROTAS, { interval: 200 }, () => {
  try { rotas = JSON.parse(readFileSync(ROTAS, "utf8")); } catch { /* arquivo pela metade: fica com as rotas atuais */ }
});
const placar = { igual: 0, centavo: 0, diferente: 0 };

async function perguntar(destino: string, metodo: string, url: string, corpo?: string): Promise<Resposta> {
  const r = await fetch(destino + url, { method: metodo, body: corpo, signal: AbortSignal.timeout(5000) });
  return { status: r.status, corpo: await r.text() };
}
// A mesma pessoa cai sempre do mesmo lado: não vê a loja mudar a cada clique.
const numeroDaSorte = (cliente: string) => createHash("sha256").update(cliente).digest().readUInt16BE() % 100;

async function atender(metodo: string, url: string, corpo?: string): Promise<Resposta> {
  const { pathname, searchParams } = new URL(url, "http://loja"), rota = rotas[pathname] ?? { modo: "antiga" };
  const leitura = metodo === "GET";
  if (rota.modo === "sombra" && leitura) {
    const nova = perguntar(NOVA, metodo, url).catch((e) => ({ status: 0, corpo: String(e) }));
    const antiga = await perguntar(ANTIGA, metodo, url);
    void nova.then((n) => { // compara depois de responder: a sombra não atrasa ninguém
      const veredito = n.status !== antiga.status ? "diferente" : comparar(JSON.parse(antiga.corpo), JSON.parse(n.corpo));
      placar[veredito]++;
      if (veredito === "diferente") appendFileSync(DIFERENCAS, `${JSON.stringify({ url, antiga: antiga.corpo, nova: n.corpo })}\n`);
    });
    return antiga;
  }
  if (rota.modo === "nova") {
    const cliente = searchParams.get("cliente") ?? (corpo ? JSON.parse(corpo).cliente : "");
    if (numeroDaSorte(String(cliente)) < rota.porcento) {
      if (!leitura) return perguntar(NOVA, metodo, url, corpo); // compra nunca é repetida do outro lado
      return perguntar(NOVA, metodo, url).then((r) => (r.status >= 500 ? perguntar(ANTIGA, metodo, url) : r), () => perguntar(ANTIGA, metodo, url));
    }
  }
  return perguntar(ANTIGA, metodo, url, corpo);
}

const porteiro = createServer(async (pedido, resposta) => {
  if (pedido.url === "/portaria") return void resposta.end(JSON.stringify(placar));
  const corpo = pedido.method === "GET" ? undefined : Buffer.concat(await pedido.toArray()).toString();
  const r = await atender(pedido.method ?? "GET", pedido.url ?? "/", corpo)
    .catch(() => ({ status: 502, corpo: '{"erro":"loja fora do ar"}' }));
  resposta.writeHead(r.status, { "content-type": "application/json" }).end(r.corpo);
}).listen(Number(PORTA), "127.0.0.1");
process.on("SIGTERM", () => { porteiro.close(); process.exit(0); });
```

## Quatro decisões que evitam sustos

**A sombra não atrasa ninguém.** A portaria responde assim que a antiga responde. A comparação vem depois, e um erro da nova vira uma linha no arquivo de diferenças, e não um erro para o cliente.

**O sorteio tem memória.** `numeroDaSorte` transforma o nome do cliente em um número de 0 a 99, sempre o mesmo. Com 10%, quem tira de 0 a 9 vai para a nova, hoje e amanhã. Ao subir para 50%, **ninguém que já estava na nova volta**, porque 9 continua menor que 50.

**Só a leitura é refeita.** Se a nova falha em mostrar um livro, a portaria pergunta à antiga. Com a compra, isso seria um desastre: um tempo esgotado não quer dizer que a compra falhou, e repetir do outro lado poderia vender duas vezes. A compra devolve erro, e o cliente decide.

**A volta atrás é um arquivo.** A portaria relê o `rotas.json` a cada 200 milésimos. Nada é publicado, nada é reiniciado. Se o arquivo estiver pela metade, ela mantém as rotas que já tinha.

## Quem compara

```ts portaria/comparar.ts
export type Veredito = "igual" | "centavo" | "diferente";

// Um centavo de diferença é aceito: o antigo arredondava meio centavo ora para cima, ora para baixo.
export function comparar(antigo: unknown, novo: unknown): Veredito {
  if (typeof antigo === "number" && typeof novo === "number") {
    const distancia = Math.abs(Math.round(antigo * 100) - Math.round(novo * 100));
    return distancia === 0 ? "igual" : distancia === 1 ? "centavo" : "diferente";
  }
  if (antigo && novo && typeof antigo === "object" && typeof novo === "object") {
    const a = antigo as Record<string, unknown>, n = novo as Record<string, unknown>;
    const partes = [...new Set([...Object.keys(a), ...Object.keys(n)])].map((k) => comparar(a[k], n[k]));
    return partes.includes("diferente") ? "diferente" : partes.includes("centavo") ? "centavo" : "igual";
  }
  return antigo === novo ? "igual" : "diferente";
}
```

O resultado tem três valores, e não dois. Há diferenças que **aceitamos de propósito**, e contá-las à parte impede que escondam as outras. O próximo artigo mostra as que não aceitamos.

> [!nao] Não use a sombra em rotas que gravam.
>
> Uma compra na sombra é uma compra de verdade: tira o livro da estante e manda um e-mail. Para comparar gravações, a loja nova precisaria de outro banco e de um correio de mentira. Aqui, a compra foi direto da antiga para 10% na nova, porque a parte que calcula já tinha sido conferida nas leituras.

## Ela também pode cair

A portaria virou o **único caminho** até a loja. Por isso ela é tão pequena: não conhece livro, preço nem banco. Em produção, rode pelo menos duas cópias atrás do balanceador. Muitos times não escrevem uma: configuram as rotas no próprio balanceador ou em um [API gateway](/conceitos/api-gateway), e deixam só a comparação em um programa separado.

> [!atencao] Uma parada a mais
>
> Cada pedido ganha uma parada a mais no caminho. Na nossa medição, com tudo na mesma máquina, ela não apareceu no tempo da compra. Em máquinas separadas, conte alguns milésimos. Há um custo menos óbvio: a portaria é **provisória**, e coisa provisória sem data para sair vira parte do sistema. Anote a data desde o primeiro dia.
