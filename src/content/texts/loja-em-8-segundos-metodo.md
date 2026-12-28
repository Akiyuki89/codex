> [!definicao]
>
> Uma **medição repetível** é feita sempre nas mesmas condições: mesmo aparelho, mesma rede, mesma página. Sem isso, não dá para saber se a loja melhorou ou se **a internet estava boa** naquela hora.

> [!analogia] O hidrômetro e as torneiras
>
> A conta de água dobrou. Trocar todos os canos custaria uma fortuna. O encanador fecha tudo e olha o **relógio de água**: ele ainda gira. Aí abre um registro por vez, olhando o relógio a cada passo. Em vinte minutos ele sabe que é a caixa do banheiro dos fundos, a única em que ninguém tinha pensado.

```animacao
hidrometro-e-torneiras-loja
```

## O que medir

| Medida | O que o visitante sente | Nome em inglês |
| --- | --- | --- |
| Resposta | O navegador ainda não recebeu nada | TTFB |
| Primeira pintura | “Apareceu alguma coisa” | FCP |
| Maior pintura | “A página abriu” | LCP |
| Travado | Toca na tela e nada acontece | tempo de bloqueio |
| Digitar | A letra demora a aparecer na busca | parecido com o INP |
| Pulo | O botão muda de lugar na hora do toque | CLS |
| kB | Quanto do pacote de dados foi embora | |

O Google considera boa uma maior pintura de até **2,5 segundos** para 75 em cada 100 visitas reais. É uma referência útil, e não uma meta sagrada.

## O medidor

```ts medir/pagina.ts
import { type Browser, chromium } from "playwright";

export type Medida = Record<"resposta" | "primeiraPintura" | "maiorPintura" | "travado" | "digitar" | "pulo" | "kB", number>;
// Um celular simples em uma rede 4G ruim. As condições são sempre as mesmas: é isso que permite comparar.
const REDE = { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8), uploadThroughput: (750e3 / 8) };
const CPU_MAIS_LENTA = 4;

export const abrirNavegador = () => chromium.launch({ executablePath: process.env.CHROMIUM });

export async function medirPagina(navegador: Browser, url: string): Promise<Medida> {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } }); // sem nada guardado, como na primeira visita
  try {
    const aba = await contexto.newPage(), cdp = await contexto.newCDPSession(aba);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", REDE);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_MAIS_LENTA });
    let bytes = 0;
    cdp.on("Network.loadingFinished", (e) => { bytes += e.encodedDataLength; });
    await aba.addInitScript(() => {
      const m = ((window as any).medidas = { maior: 0, travado: 0, pulo: 0, digitar: 0 });
      const observar = (type: string, anotar: (e: any) => void, mais = {}) =>
        new PerformanceObserver((lista) => lista.getEntries().forEach(anotar)).observe({ type, buffered: true, ...mais });
      observar("largest-contentful-paint", (e) => { m.maior = e.startTime; });
      observar("longtask", (e) => { m.travado += e.duration - 50; }); // só o que passa de 50 ms conta como travado
      observar("layout-shift", (e) => { if (!e.hadRecentInput) m.pulo += e.value; });
      observar("event", (e) => { if (e.interactionId) m.digitar = Math.max(m.digitar, e.duration); }, { durationThreshold: 16 });
    });
    await aba.goto(url, { waitUntil: "load", timeout: 60_000 });
    await aba.waitForTimeout(300);
    const m = await aba.evaluate(() => ({
      ...(window as any).medidas as { maior: number; travado: number; pulo: number },
      resposta: (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming).responseStart,
      primeira: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
    }));
    const kB = bytes / 1000; // antes de digitar, para contar só a abertura
    await aba.click("#busca");
    await aba.keyboard.type("azul", { delay: 150 });
    await aba.waitForTimeout(800);
    const digitar = await aba.evaluate(() => (window as any).medidas.digitar as number);
    return { resposta: m.resposta, primeiraPintura: m.primeira, maiorPintura: m.maior, travado: m.travado, digitar, pulo: m.pulo, kB };
  } finally { await contexto.close(); }
}

const doMeio = (n: number[]) => n.toSorted((a, b) => a - b)[n.length >> 1]!;
export async function mediana(navegador: Browser, url: string, vezes = 5): Promise<Medida> {
  const todas: Medida[] = [];
  for (let i = 0; i < vezes; i++) todas.push(await medirPagina(navegador, url));
  return Object.fromEntries(Object.keys(todas[0]!).map((k) => [k, doMeio(todas.map((m) => m[k as keyof Medida]))])) as Medida;
}
```

Três escolhas que mudam tudo:

- **A rede e o processador são apertados.** Na máquina de quem programa, com tudo local, a loja lenta abre em menos de três segundos, e o defeito passa despercebido.
- **Cada visita começa do zero.** Um navegador com arquivos guardados mede a segunda visita. A primeira é a que faz alguém desistir.
- **O resultado é o do meio.** Uma visita azarada não estraga a medição, e uma sortuda não enfeita.

```ts laboratorio/ligar.ts
import { spawn } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ligarParceiros } from "./parceiros.ts";

// Liga uma loja com os ajustes pedidos, em um banco só dela, para um ensaio não ajudar o outro.
export async function ligarLoja(ajustes: string, porta: number) {
  const url = `http://127.0.0.1:${porta}`, pasta = mkdtempSync(join(tmpdir(), "armarinho-")), banco = join(pasta, "loja.db");
  if (await fetch(url).catch(() => null)) throw new Error(`A porta ${porta} já tem dono`);
  copyFileSync("dados/loja.db", banco);
  const parceiros = ligarParceiros(porta + 1);
  const processo = spawn("node", ["src/main.ts"], { stdio: ["ignore", "ignore", "inherit"], env: { PATH: process.env.PATH, AJUSTES: ajustes, PORTA: String(porta), PARCEIROS: `http://127.0.0.1:${porta + 1}`, BANCO: banco } });
  while (!(await fetch(url).catch(() => null))) await new Promise((v) => setTimeout(v, 50));
  return {
    url: `${url}/categoria/botoes`, base: url,
    async desligar() {
      const fim = new Promise((v) => processo.once("exit", v));
      processo.kill(); await fim;
      parceiros.close(); parceiros.closeAllConnections();
      rmSync(pasta, { recursive: true, force: true });
    },
  };
}
```

```ts medir/camadas.ts
// uso: node medir/camadas.ts [vezes] [sozinhos]
// Sem "sozinhos", acrescenta um ajuste por vez. Com ele, mede cada ajuste isolado.
import { ligarLoja } from "../laboratorio/ligar.ts";
import { abrirNavegador, mediana } from "./pagina.ts";

const vezes = Number(process.argv[2] ?? 5), ordem = ["banco", "servidor", "rede", "navegador", "imagens"];
const ensaios = ["", ...ordem.map((ajuste, n) => (process.argv[3] === "sozinhos" ? ajuste : ordem.slice(0, n + 1).join(",")))];
const navegador = await abrirNavegador();
const linhas: Record<string, string>[] = [];
const s = (ms: number) => `${(ms / 1000).toFixed(2)} s`, ms = (n: number) => `${Math.round(n)} ms`;
for (const [n, ajustes] of ensaios.entries()) {
  const loja = await ligarLoja(ajustes, 28910);
  const m = await mediana(navegador, loja.url, vezes);
  linhas.push({ ajuste: n ? `+ ${ordem[n - 1]}` : "como estava", resposta: s(m.resposta), "1ª pintura": s(m.primeiraPintura), "maior pintura": s(m.maiorPintura),
    travado: ms(m.travado), digitar: ms(m.digitar), pulo: m.pulo.toFixed(2), kB: m.kB.toFixed(0) });
  await loja.desligar();
}
await navegador.close();
console.table(linhas);
```

## O ponto de partida

```bash
npm run medir
```

| Resposta | 1ª pintura | Maior pintura | Travado | Digitar | Pulo | Baixado |
| --- | --- | --- | --- | --- | --- | --- |
| 1,68 s | 8,59 s | 8,59 s | 4.742 ms | 7.344 ms | 0,00 | 2.940 kB |

A página fica **branca por 8,59 segundos**. Depois de aparecer, trava por quase cinco. Quem digita “azul” na busca espera mais sete.

## Abrir a fatia do servidor

O servidor pode contar para onde foi o tempo dele, em um cabeçalho que as ferramentas do navegador já sabem desenhar:

```ts src/infra/cronometro.ts
import type { Cronometro } from "../aplicacao/vitrine.ts";

// Anota quanto cada parte demorou, no formato que as ferramentas do navegador mostram.
export function cronometro(): Cronometro & { cabecalho(): string } {
  const partes: string[] = [];
  return {
    async medir(nome, trabalho) {
      const inicio = performance.now();
      try { return await trabalho(); }
      finally { partes.push(`${nome};dur=${(performance.now() - inicio).toFixed(1)}`); }
    },
    cabecalho: () => partes.join(", "),
  };
}
```

```text
server-timing: parceiros;dur=615.1, banco;dur=1102.4
```

Do 1,68 segundo da resposta, 1,10 é banco e 0,61 são os parceiros. (As fatias são de outra visita, por isso a soma não bate no centésimo.) O resto dos 8,59 segundos **não está no servidor**.

## As regras da investigação

1. Comece pelo que o visitante sente, e não pela parte que você conhece melhor.
2. Mude **uma coisa por vez** e meça de novo.
3. Escreva o palpite antes de medir. Errar o palpite ensina onde você não enxerga.
4. Um conserto que não mudou o número sai, mesmo que seja bonito.

> [!nao] Média de tempos
>
> Se nove visitas levam 1 segundo e uma leva 21, a média diz 3, e **nenhuma visita levou 3**. Use o valor do meio para o caso comum e os [percentis](/conceitos/percentis-de-latencia) para os azarados.

> [!atencao] Laboratório não é a rua
>
> Este medidor simula **um** celular em **uma** rede. Ele serve para comparar antes e depois. Quanto os seus visitantes esperam de verdade só aparece medindo no navegador deles, com permissão e sem guardar quem são. Os dois se completam: a rua mostra que há um problema, e o laboratório mostra onde.
