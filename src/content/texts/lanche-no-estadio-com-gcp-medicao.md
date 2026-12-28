> [!definicao]
>
> **Medir em ritmo fixo** é mandar pedidos no compasso do relógio, sem esperar que o sistema termine o anterior. O público de um estádio faz isso: ninguém deixa de ter sede porque o servidor está ocupado. O teste que espera a resposta para mandar o próximo **esconde a fila**.

> [!analogia] A esteira de bagagens
>
> A esteira do aeroporto não para quando a mala é grande. As malas continuam chegando no mesmo compasso, e quem demora vê a pilha crescer. Se alguém testasse a equipe entregando **uma mala de cada vez**, na mão, e esperando, diria que ela dá conta de qualquer voo.

```animacao
esteira-de-bagagens-estadio
```

## A versão ingênua

```ts medir/ingenuo.ts
// A primeira versão que quase todo mundo escreve: tudo dentro do pedido, um painel para o estádio inteiro.
import { createServer } from "node:http";
import { Firestore } from "@google-cloud/firestore";
import { abrir } from "../src/dominio/pedido.ts";
import { cobradorHttp } from "../src/infra/cobrador-http.ts";

const banco = new Firestore({ projectId: process.env.PROJETO! });
const cobrador = cobradorHttp(process.env.URL_DA_COBRANCA!);
const painel = banco.doc("paineis/geral");

createServer(async (req, res) => {
  try {
    const pedacos: Buffer[] = [];
    for await (const p of req) pedacos.push(p);
    const { balcao, assento, itens } = JSON.parse(Buffer.concat(pedacos).toString());
    const { pedido } = abrir(req.url!.split("/")[2]!, balcao, assento, itens, Date.now());

    await cobrador.cobrar(pedido.id, pedido.centavos); // 1. espera a cobrança
    await banco.doc(`pedidos/${pedido.id}`).set({ ...pedido, situacao: "pago" }); // 2. grava
    const linha = { assento, itens, situacao: "pago" };
    await painel.set({ ativos: { [pedido.id]: linha } }, { merge: true }); // 3. todos no mesmo documento
    res.writeHead(201).end();
  } catch (erro) {
    res.writeHead(503).end(String(erro));
  }
}).listen(29090, "127.0.0.1", () => console.log("ingênuo no ar"));
```

É um código razoável, e bem parecido com muitos que estão no ar. Ele cobra, grava e atualiza um painel único do estádio. Tudo acontece enquanto o torcedor espera.

## O intervalo em miniatura

```ts medir/intervalo.ts
// Um intervalo de jogo em miniatura.
// Uso: npm run intervalo -- ingenuo|sem-lotes|em-lotes [queda]
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as pausa } from "node:timers/promises";
import { Firestore } from "@google-cloud/firestore";

const POR_SEGUNDO = Number(process.env.RITMO ?? 50);
const SEGUNDOS = 20;
const TOTAL = POR_SEGUNDO * SEGUNDOS;
const versao = process.argv[2] ?? "em-lotes";
const queda = process.argv[3] === "queda"; // a cobrança fica fora do ar nos primeiros dez segundos
const projectId = process.env.PROJETO!;
const banco = new Firestore({ projectId });

const documentos = `/emulator/v1/projects/${projectId}/databases/(default)/documents`;
await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}${documentos}`, { method: "DELETE" });

async function ligar(arquivo: string, env: Record<string, string> = {}) {
  const filho = spawn(process.execPath, [arquivo], { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "inherit"] });
  await once(filho.stdout, "data");
  return filho;
}
let painel: Awaited<ReturnType<typeof ligar>> | undefined;
const ligados = [await ligar("local/nuvem.ts")];
if (versao === "ingenuo") ligados.push(await ligar("medir/ingenuo.ts"));
else {
  const lotes: Record<string, string> = versao === "em-lotes" ? { JANELA_MS: "500" } : { JANELA_MS: "0", LOTE_MAXIMO: "1" };
  painel = await ligar("src/main.ts", { PAPEL: "painel", ...lotes });
  ligados.push(await ligar("src/main.ts", { PAPEL: "trabalhador", PORT: "29091" }));
  ligados.push(await ligar("src/main.ts", { PAPEL: "api", PORT: "29090" }));
}

const cobranca = (modo: string) =>
  fetch(`${process.env.URL_DA_COBRANCA}/controle`, { method: "POST", body: JSON.stringify({ modo }) });
if (queda) {
  await cobranca("fora");
  setTimeout(() => void cobranca("no-ar"), 10_000);
}

// o tablet do balcão: escuta os painéis e anota quando cada pedido apareceu
const saiuEm = new Map<string, number>();
const naTela = new Map<string, number>();
const pagos = new Set<string>();
let atualizacoes = 0;
let ultimoPago = 0;
const parar = banco.collection("paineis").onSnapshot((foto) => {
  for (const { doc } of foto.docChanges()) {
    atualizacoes++;
    const antes = pagos.size;
    for (const [id, linha] of Object.entries<{ situacao: string }>(doc.get("ativos") ?? {})) {
      if (!naTela.has(id)) naTela.set(id, performance.now() - saiuEm.get(id)!);
      if (linha.situacao === "pago") pagos.add(id);
    }
    if (pagos.size > antes) ultimoPago = performance.now();
  }
});

const respostas: number[] = [];
const status: Record<string, number> = {};
async function pedir(quando: number) {
  const id = crypto.randomUUID();
  saiuEm.set(id, quando);
  const sorteio = (ate: number) => Math.floor(Math.random() * ate);
  const itens = [{ produto: "pipoca", quantidade: 2 }, { produto: "agua", quantidade: 1 }];
  const resposta = await fetch(`http://127.0.0.1:29090/pedidos/${id}`, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ balcao: `b${sorteio(12)}`, assento: `N-${sorteio(90)}-${sorteio(30)}`, itens }),
    signal: AbortSignal.timeout(10_000), // o torcedor desiste depois de dez segundos
  }).catch(() => ({ status: "desistiu" }));
  respostas.push(performance.now() - quando); // conta desde a hora marcada, e não desde o envio
  status[resposta.status] = (status[resposta.status] ?? 0) + 1;
}

// chegada em ritmo fixo: o público não espera o servidor terminar o anterior
const inicio = performance.now();
const todos: Promise<void>[] = [];
for (let i = 0; i < TOTAL; i++) {
  const quando = inicio + (i * 1000) / POR_SEGUNDO;
  if (quando > performance.now()) await pausa(quando - performance.now());
  todos.push(pedir(quando));
}
await Promise.all(todos);
const aceitos = (status["201"] ?? 0) + (status["202"] ?? 0);
for (let i = 0; i < 90 && pagos.size < aceitos; i++) await pausa(500);
await pausa(1000);

const ordenar = (lista: number[]) => lista.sort((a, b) => a - b);
const resumo = (lista: number[]) => {
  const l = ordenar(lista);
  return { metade: Math.round(l[Math.floor(l.length / 2)] ?? NaN), "99%": Math.round(l[Math.floor(l.length * 0.99)] ?? NaN) };
};
console.log({
  versao,
  queda,
  status,
  resposta: resumo(respostas),
  ateATela: resumo([...naTela.values()]),
  pagos: pagos.size,
  ultimoPago: `${((ultimoPago - inicio) / 1000).toFixed(1)} s`,
  atualizacoesNaTela: atualizacoes,
  cobranca: await fetch(`${process.env.URL_DA_COBRANCA}/controle`).then((r) => r.json()),
});
if (painel) {
  painel.stdout.pipe(process.stdout); // ao sair, ele conta quantas vezes gravou
  painel.kill("SIGTERM");
  await once(painel, "exit");
}

await parar();
for (const filho of ligados) filho.kill("SIGKILL");
process.exit(0);
```

São 50 pedidos por segundo, durante 20 segundos. Esse ritmo, mantido por um intervalo inteiro, daria 45 mil pedidos. O tempo de resposta é contado **desde a hora marcada** para o pedido, e não desde o envio. Assim, um atraso do servidor aparece no número.

```bash
npm run intervalo -- ingenuo
npm run intervalo -- sem-lotes
npm run intervalo -- em-lotes
npm run intervalo -- em-lotes queda
```

O programa apaga o banco do emulador e liga sozinho a API, o trabalhador, o painel e a nuvem de mentira. Deixe rodando só os dois emuladores.

## O que mediu

| Versão | Aceitos de 1.000 | Resposta: metade até | 99% até | Até a tela: metade | Gravações do painel |
| --- | --- | --- | --- | --- | --- |
| Ingênua | 733 | 129 ms | 303 ms | 131 ms | uma por pedido |
| Em fila, sem lotes | 1.000 | 4 ms | 65 ms | 163 ms | 2.102 |
| Em fila, com lotes | 1.000 | 3 ms | 70 ms | 489 ms | 570 |

E com a cobrança **fora do ar nos dez primeiros segundos**:

| Versão | Aceitos de 1.000 | Resposta: metade até | Último pagamento |
| --- | --- | --- | --- |
| Ingênua | 369 | 2 ms, quase sempre um erro | 631 pessoas ficaram sem lanche |
| Em fila, com lotes | 1.000 | 3 ms | aos 43,8 segundos |

Foi em um computador de 16 processadores lógicos, com Node.js 26.13, os emuladores oficiais e tudo na mesma máquina. Rodamos três vezes, e a tabela é da primeira. A quantidade de pedidos aceitos e de gravações quase não mudou. A coluna dos 99% mudou bastante, até 525 milésimos na ingênua e 409 na de fila, porque a máquina fazia outros trabalhos ao mesmo tempo. **Confie na metade, e desconfie dos 99%.**

## Como ler

**A resposta ficou rápida porque faz menos.** A API não cobra mais ninguém. Ela grava dois documentos e responde. Os 120 milésimos da cobrança continuam existindo, em outro lugar, onde ninguém está olhando para a tela.

**Os 267 recusados bateram no limite do parceiro.** Chegavam 50 por segundo, e a empresa aceita 30. A ingênua repassa o problema ao torcedor. A fila segura, e o último pagamento sai uns 14 segundos depois do último pedido.

**O lote deixou a tela mais lenta.** De 163 para 489 milésimos. É o preço combinado, a janela de meio segundo. Em troca, as gravações caíram de 2.102 para 570. Quem escolhe a janela escolhe entre as duas colunas.

**Há mais eventos do que o esperado.** Mil pedidos com duas mudanças são 2.000 eventos, e o painel recebeu 2.091. São os avisos que a nuvem de mentira repetiu. Eles foram ignorados.

## Uma armadilha do próprio teste

Na primeira tentativa, a versão ingênua atualizava o painel com uma transação que lia e gravava o documento único. No emulador, ela travou: 730 cobranças feitas, e **nenhum** torcedor atendido em dez segundos. Seria um número ótimo para a nossa propaganda, e injusto. A documentação avisa que o emulador trata disputas de um jeito próprio, com travas que podem levar 30 segundos para soltar.

Trocamos por uma gravação direta, que o emulador aceita bem. Por isso, este laboratório **não prova** o que aconteceria com um documento disputado no Firestore de verdade. Para esse perigo, seguimos a recomendação do Google, e não uma medição nossa.

## Quanto custa um jogo

Aqui não há medição, e sim uma **conta**, com os preços gerais das páginas do Google abertas em 28/12/2026. São Paulo costuma custar mais: refaça com a calculadora oficial. Um pedido completo passa por cinco situações.

| Peça | Para 40 mil pedidos | Preço | Dá |
| --- | --- | --- | --- |
| Gravações no Firestore | 400 mil de pedidos e eventos, 55 mil de painéis | US$ 0,09 por 100 mil | US$ 0,41 |
| Leituras | cerca de 510 mil | US$ 0,03 por 100 mil | US$ 0,15 |
| Eventos apagados | 200 mil | US$ 0,01 por 100 mil | US$ 0,02 |
| Cloud Tasks | 80 mil operações | O primeiro milhão do mês é grátis | US$ 0,00 |
| Pub/Sub | menos de 1 GiB | Os 10 primeiros do mês são grátis | US$ 0,00 |
| Cloud Run | 5 cópias acordadas por 3 horas, com folga | US$ 0,000024 por processador por segundo | US$ 1,30 |

Dá perto de **US$ 2 por jogo**, sem rede, registros e memória. Sem os lotes, seriam uns 20 centavos a mais. Então o lote não se justifica pelo dinheiro. Ele se justifica por não disputar o mesmo documento.

> [!nao] Não leve o 3 para a nuvem.
>
> Três milésimos é o tempo com tudo na mesma máquina. Na nuvem, há rede, criptografia e um Firestore que grava em mais de um lugar. O que viaja é a **comparação**: a resposta deixou de depender da cobrança. Meça de novo lá, com o mesmo programa apontado para o endereço certo.

> [!atencao] O primeiro minuto é outro
>
> O Cloud Run cria cópias conforme o movimento, e a cópia nova leva um tempo para acordar. Um intervalo de jogo vai de zero a tudo em segundos. É o pior caso. Por isso a infraestrutura tem uma chave chamada `dia_de_jogo`, que deixa algumas cópias **acordadas antes do apito**.
