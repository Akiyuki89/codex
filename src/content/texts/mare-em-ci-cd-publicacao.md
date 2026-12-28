> [!definicao]
>
> Na **publicação canário**, a versão nova começa atendendo **pouca gente**. Se ela erra mais ou demora mais que a antiga, todos voltam para a antiga. Se vai bem, a parte dela cresce até 100%.

> [!analogia] Entrar no mar gelado
>
> Ninguém sensato corre e mergulha sem saber a temperatura. Primeiro o **dedão**. Depois até o joelho. Se está gelado demais, você dá dois passos para trás e continua seco. Mergulhar para descobrir é a troca seca: a resposta vem, e vem **no corpo inteiro**.

```animacao
mar-gelado-ci-cd
```

## O porteiro

```js entrega/porteiro.mjs
// Fica na frente do serviço e reparte os pedidos entre as versões.
import { Agent, createServer, request } from "node:http";

export function abrirPorteiro({ porta, portaDeComando }) {
  const agente = new Agent({ keepAlive: true });
  let rotas = []; // [{ nome, porta, peso, total, erros, abertos, tempos }]

  const escolher = () => {
    let ponto = Math.random() * rotas.reduce((s, r) => s + r.peso, 0);
    return rotas.find((r) => (ponto -= r.peso) < 0);
  };
  const publico = createServer((pedido, resposta) => {
    const rota = escolher();
    if (!rota) return resposta.writeHead(503).end();
    const inicio = performance.now();
    let contado = false;
    rota.abertos++;
    const anotar = (erro) => {
      if (contado) return;
      contado = true;
      rota.abertos--; rota.total++; rota.erros += erro ? 1 : 0;
      rota.tempos.push(performance.now() - inicio);
      if (rota.tempos.length > 5000) rota.tempos.shift();
    };
    const ida = request({ agent: agente, port: rota.porta, host: "127.0.0.1", path: pedido.url, method: pedido.method,
      headers: pedido.headers, timeout: 5000 }, (volta) => {
      resposta.writeHead(volta.statusCode, { ...volta.headers, "x-versao": rota.nome });
      volta.pipe(resposta);
      volta.on("close", () => anotar(volta.statusCode >= 500));
    });
    ida.on("timeout", () => ida.destroy(new Error("demorou")));
    ida.on("error", () => { anotar(true); resposta.headersSent ? resposta.destroy() : resposta.writeHead(502).end(); });
    pedido.pipe(ida);
  });

  // Os comandos ficam em outra porta, que só esta máquina alcança.
  const comando = createServer(async (pedido, resposta) => {
    if (pedido.method === "PUT") {
      const novas = JSON.parse(Buffer.concat(await pedido.toArray()).toString());
      rotas = novas.map((n) => {
        const antiga = rotas.find((r) => r.nome === n.nome);
        return Object.assign(antiga ?? { abertos: 0 }, n, { total: 0, erros: 0, tempos: [] }); // etapa nova, conta nova
      });
    }
    resposta.end(JSON.stringify(rotas.map(({ tempos, ...r }) => {
      const ordem = tempos.toSorted((a, b) => a - b);
      return { ...r, p95: Math.round(ordem[Math.floor(ordem.length * 0.95)] ?? 0) };
    })));
  });
  publico.listen(porta, "127.0.0.1");
  comando.listen(portaDeComando, "127.0.0.1");
  return { fechar: () => { publico.close(); comando.close(); agente.destroy(); publico.closeAllConnections(); } };
}

if (import.meta.main) abrirPorteiro({ porta: Number(process.env.PORTA ?? 28480), portaDeComando: Number(process.env.COMANDO ?? 28481) });
```

Ele fica na frente das duas versões. A cada pedido, sorteia para quem mandar, conforme o peso, e anota o resultado. Há duas portas: a do público e a de comando, que só a própria máquina alcança.

Em produção, esse papel costuma ser do [Nginx](/tecnologias/linux), do balanceador da nuvem ou do [Kubernetes](/tecnologias/kubernetes). O nosso é pequeno para você ver a peça inteira.

## A decisão

```js entrega/julgar.mjs
// A decisão mais importante da publicação, sem rede e sem relógio.
// nova e atual: { total, erros, p95 } medidos no mesmo período, com o mesmo público.
export const LIMITES = { amostra: 60, errosAMais: 0.01, lentidao: 2, folgaMs: 50 };

export function julgar(nova, atual, { amostra, errosAMais, lentidao, folgaMs } = LIMITES) {
  const taxa = (m) => (m.total ? m.erros / m.total : 0);
  // Cinco erros já bastam para voltar. Para aprovar, é preciso gente suficiente.
  if (nova.erros >= 5 && taxa(nova) > taxa(atual) + errosAMais)
    return { decisao: "voltar", motivo: `${nova.erros} erros em ${nova.total} pedidos` };
  if (nova.total < amostra) return { decisao: "esperar", motivo: `só ${nova.total} pedidos` };
  if (nova.p95 > atual.p95 * lentidao + folgaMs)
    return { decisao: "voltar", motivo: `p95 de ${nova.p95} ms contra ${atual.p95} ms` };
  return { decisao: "seguir", motivo: `${nova.erros} erros em ${nova.total} pedidos` };
}
```

Três cuidados moram nestas linhas:

- **Comparar com a antiga, e não com zero.** Se o banco está instável, as duas versões erram, e a nova não tem culpa.
- **Pressas diferentes.** Cinco erros a mais bastam para voltar. Para aprovar, é preciso ouvir pelo menos sessenta pedidos.
- **Lenta também é ruim.** Uma versão que responde certo em dois segundos não quebra teste nenhum, e as pessoas vão embora.

## A publicação

```js entrega/publicar.mjs
// uso: node entrega/publicar.mjs <pacote.tgz> <número do commit>
// CASA, COMANDO_URL e PORTAS dizem em qual ambiente
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFileSync, copyFileSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";
import { julgar } from "./julgar.mjs";

const ETAPAS = [10, 50]; // por cento de gente na versão nova, antes dos 100

export async function publicar({ pacote, ordem, casa, comando, portas = [28482, 28483], limite = 30, avisar = console.log }) {
  mkdirSync(join(casa, "versoes"), { recursive: true });
  const trava = join(casa, "publicando");
  try { mkdirSync(trava); } // criar pasta é tudo ou nada: só um consegue
  catch { throw new Error("Já existe uma publicação em andamento"); }
  const inicio = Date.now(), arquivoEstado = join(casa, "estado.json");
  let processo, resultado = "voltou", motivo = "";
  const atual = existsSync(arquivoEstado) ? JSON.parse(readFileSync(arquivoEstado, "utf8")) : null;
  const rotas = (lista) => fetch(comando, { method: "PUT", body: JSON.stringify(lista) });
  const medir = async () => Object.fromEntries((await (await fetch(comando)).json()).map((r) => [r.nome, r]));
  try {
    if (atual && ordem <= atual.ordem) throw new Error(`O commit ${ordem} é mais velho que o publicado (${atual.ordem})`);
    const nome = createHash("sha256").update(readFileSync(pacote)).digest("hex").slice(0, 12);
    if (nome === atual?.nome) { resultado = "igual"; return { resultado, nome }; }

    const pasta = join(casa, "versoes", nome);
    if (!existsSync(pasta)) {
      mkdirSync(`${pasta}.parcial`, { recursive: true });
      execFileSync("tar", ["-xzf", resolve(pacote), "-C", `${pasta}.parcial`]);
      copyFileSync(pacote, join(`${pasta}.parcial`, "pacote.tgz"));
      renameSync(`${pasta}.parcial`, pasta);
    }
    const porta = portas.find((p) => p !== atual?.porta);
    const diario = openSync(join(casa, `${nome}.log`), "a");
    processo = spawn("node", ["apps/api/servidor.mjs"], {
      cwd: pasta, env: { PATH: process.env.PATH, PORTA: String(porta), VERSAO: nome }, detached: true, stdio: ["ignore", diario, diario],
    });
    processo.unref();
    await saudavel(porta, nome);
    avisar(`${nome} respondeu na porta ${porta}`);

    const nova = { nome, porta }, velha = atual && { nome: atual.nome, porta: atual.porta };
    for (const peso of velha ? ETAPAS : []) {
      await rotas([{ ...velha, peso: 100 - peso }, { ...nova, peso }]);
      const fim = Date.now() + limite * 1000;
      let j;
      do {
        await esperar(250);
        const m = await medir();
        j = julgar(m[nome], m[velha.nome]);
      } while (j.decisao === "esperar" && Date.now() < fim);
      avisar(`${String(peso).padStart(3)}%  ${j.decisao}: ${j.motivo}`);
      if (j.decisao !== "seguir") { motivo = j.motivo; throw new Error(`Voltou atrás em ${peso}%: ${j.motivo}`); }
    }
    await rotas([...(velha ? [{ ...velha, peso: 0 }] : []), { ...nova, peso: 100 }]);
    writeFileSync(`${arquivoEstado}.novo`, JSON.stringify({ nome, porta, ordem, pid: processo.pid }));
    renameSync(`${arquivoEstado}.novo`, arquivoEstado);
    avisar("100%  publicado");
    if (velha) await aposentar(medir, velha.nome, atual.pid);
    resultado = "publicou";
    return { resultado, nome };
  } catch (erro) {
    if (processo) { // devolve todo mundo para a versão antiga e só então desliga a nova
      if (atual) await rotas([{ nome: atual.nome, porta: atual.porta, peso: 100 }]).catch(() => {});
      await desligar(processo.pid);
    }
    motivo ||= erro.message;
    throw erro;
  } finally {
    appendFileSync(join(casa, "diario.jsonl"), JSON.stringify({ quando: new Date().toISOString(), ordem, resultado, motivo, ms: Date.now() - inicio }) + "\n");
    rmSync(trava, { recursive: true });
  }
}

async function saudavel(porta, nome) {
  for (let i = 0; i < 100; i++) {
    const r = await fetch(`http://127.0.0.1:${porta}/saude`).catch(() => null);
    const corpo = r?.ok ? await r.json() : {};
    if (corpo.versao === nome && corpo.portos > 0) return; // é ela mesma, e não outra na mesma porta
    await esperar(50);
  }
  throw new Error("A versão nova não ficou de pé em 5 segundos");
}
async function aposentar(medir, nome, pid) {
  for (let i = 0; i < 100 && (await medir())[nome]?.abertos > 0; i++) await esperar(50); // termina quem está sendo atendido
  await desligar(pid);
}
async function desligar(pid) {
  try {
    process.kill(pid, "SIGTERM");
    for (let i = 0; i < 100; i++) { process.kill(pid, 0); await esperar(50); } // sinal 0 só pergunta se existe
    process.kill(pid, "SIGKILL");
  } catch { /* já saiu */ }
}

if (import.meta.main) {
  const [pacote, ordem] = process.argv.slice(2);
  const casa = resolve(process.env.CASA ?? "producao");
  await publicar({
    pacote, ordem: Number(ordem), casa,
    comando: process.env.COMANDO_URL ?? "http://127.0.0.1:28481",
    portas: process.env.PORTAS?.split(",").map(Number),
  })
    .catch((erro) => { console.error(erro.message); process.exitCode = 1; });
}
```

**O caminho feliz**

```fluxo
Pega a trava e confere o número de ordem
Abre o pacote numa pasta com o nome dele
Liga a versão nova na outra porta
Pergunta se ela está bem, e se é ela mesma
10% das pessoas, depois 50%, depois 100%
Espera a antiga terminar quem ela atende
Desliga a antiga e anota no diário
```

Em qualquer erro, o `catch` faz uma coisa só: **devolve todos para a antiga**. Ela continuou ligada o tempo inteiro, então voltar não depende de baixar, montar nem ligar nada.

```text
2b189cf047b2 respondeu na porta 28703
 10%  voltar: 7 erros em 34 pedidos
Voltou atrás em 10%: 7 erros em 34 pedidos
```

## Duas pessoas publicando

`mkdirSync` serve de trava, porque criar uma pasta que já existe dá erro. De duas publicações ao mesmo tempo, uma consegue.

A trava sozinha não basta. A esteira do commit 810 pode ter demorado mais que a do 812. Quando ela finalmente chega, colocaria no ar um código **mais velho**. O número de ordem, que é a contagem de commits, recusa.

> [!nao] A versão que respondeu no lugar da outra
>
> No nosso teste, uma versão boa foi reprovada por lentidão. A causa: a versão **anterior**, reprovada antes, ainda não tinha desligado e ocupava a porta. Ela respondeu “estou bem” no lugar da nova. Desde então, a tela de saúde diz **o nome** da versão, e desligar espera o processo sumir de verdade.

> [!atencao] Pouco movimento, pouca certeza
>
> Num teste com 600 pedidos rápidos, os 10% renderam só 56, abaixo do mínimo de 60. O prazo de 30 segundos venceu, e a publicação voltou. Em serviço com pouca gente, comece em 50%, aumente o prazo ou mande pedidos de teste. O que não pode é aprovar no escuro.
