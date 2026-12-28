> [!definicao]
>
> **Medir a migração** é acompanhar, etapa por etapa, o que o cliente sente: erros, tempo de espera e, aqui, livros vendidos em dobro. Comparar só o começo com o fim esconde o que mais importa em uma troca sem parada, que é **o meio**.

> [!analogia] A câmera no cruzamento
>
> A prefeitura vai trocar um cruzamento por uma rotatória. Ela instala uma câmera **uma semana antes**, e a câmera continua filmando durante a obra e depois dela. Assim dá para saber se o trânsito melhorou, e também em que terça-feira a obra atrapalhou, e por quê.

```animacao
camera-no-cruzamento-sebo
```

## Quem liga tudo

Este arquivo serve à medição e aos testes. Ele cria o banco, liga as duas lojas, a portaria e um serviço de e-mail de mentira, que demora 120 milésimos para responder.

```ts testes/apoio.ts
import { type ChildProcess, spawn } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";
import { criarBanco } from "../laboratorio/criar-banco.ts";

const raiz = join(import.meta.dirname, "..");

// Um serviço de e-mail que demora, cai e conta quantas vezes cada aviso chegou.
export function correioFalso(porta: number, demora = 120) {
  const estado = { noAr: true, tentativas: 0, avisos: new Map<string, number>() };
  const http = createServer(async (pedido, resposta) => {
    const corpo = Buffer.concat(await pedido.toArray()).toString();
    await esperar(demora);
    estado.tentativas++;
    if (!estado.noAr) return resposta.writeHead(503).end();
    const chave = String(pedido.headers["idempotency-key"] ?? corpo);
    estado.avisos.set(chave, (estado.avisos.get(chave) ?? 0) + 1);
    resposta.end("ok");
  }).listen(porta, "127.0.0.1");
  return Object.assign(estado, { fechar: () => { http.close(); http.closeAllConnections(); } });
}

export async function ligar(porta: number) {
  const pasta = mkdtempSync(join(tmpdir(), "sebo-")), banco = join(pasta, "loja.db"), rotas = join(pasta, "rotas.json");
  const url = (n: number) => `http://127.0.0.1:${porta + n}`;
  if (await fetch(url(0)).catch(() => null)) throw new Error(`A porta ${porta} já tem dono`);
  criarBanco(banco);
  const mudarRotas = async (r: Record<string, unknown>) => { writeFileSync(rotas, JSON.stringify(r)); await esperar(500); };
  await mudarRotas({});
  const correio = correioFalso(porta + 3);
  const abrir = (arquivo: string, env: Record<string, string>) =>
    spawn("node", [join(raiz, arquivo)], { stdio: "inherit", env: { PATH: process.env.PATH, BANCO: banco, CORREIO: url(3), ...env } });
  const processos: Record<string, ChildProcess> = {
    antiga: abrir("antigo/loja.cjs", { PORTA: String(porta + 1) }),
    nova: abrir("src/main.ts", { PORTA: String(porta + 2) }),
    portaria: abrir("portaria/portaria.ts", { PORTA: String(porta), ANTIGA: url(1), NOVA: url(2), ROTAS: rotas, DIFERENCAS: join(pasta, "diferencas.jsonl") }),
  };
  for (const n of [0, 1, 2]) while (!(await fetch(`${url(n)}/livros?busca=x`).catch(() => null))) await esperar(50);
  const derrubar = (nome: string) => new Promise<void>((ok) => {
    const p = processos[nome];
    if (!p || p.exitCode !== null || p.signalCode) return ok();
    p.once("exit", () => ok());
    p.kill();
  });
  return {
    pasta, banco, url, correio, mudarRotas, derrubar,
    placar: async () => (await fetch(`${url(0)}/portaria`)).json() as Promise<Record<string, number>>,
    async desligar() {
      await Promise.all(Object.keys(processos).map(derrubar));
      correio.fechar();
      rmSync(pasta, { recursive: true, force: true });
    },
  };
}
export const comprar = async (url: string, codigo: number, cliente = "ana", uf = "SP") => {
  const r = await fetch(`${url}/comprar`, { method: "POST", body: JSON.stringify({ codigo, cliente, uf }) });
  return { status: r.status, corpo: await r.json() as { pedido?: number; valor?: number; frete?: number } };
};
```

## A mudança inteira em um programa

```ts medir/mudanca.ts
// A mudança inteira com a loja aberta: 20 pessoas compram sem parar enquanto as peças são trocadas.
import { DatabaseSync } from "node:sqlite";
import { setTimeout as esperar } from "node:timers/promises";
import { conferirPedidos, copiarPedidos } from "../migracao/copiar.ts";
import { abrirBanco } from "../src/infra/banco.ts";
import { comprar, ligar } from "../testes/apoio.ts";

const casa = await ligar(28810), loja = casa.url(0);
let compras: number[] = [], pedidos = 0, erros = 0, aberta = true;
const visitante = async (i: number) => {
  for (let n = 0; aberta; n++) {
    const cliente = `cliente${(i * 97 + n * 13) % 1500}`, uf = ["SP", "RJ", "AM", "BA"][n % 4]!;
    // de cada três compras, uma é do "livro do momento", que todos querem
    const codigo = n % 3 ? 6001 + Math.floor(Math.random() * 6000) : 6001 + (Math.floor(Date.now() / 300) % 6000);
    for (const caminho of [`/livros?busca=${n % 50}`, `/frete?codigo=${codigo}&uf=${uf}&cliente=${cliente}`]) {
      const r = await fetch(loja + caminho).then(async (r) => (await r.arrayBuffer(), r.status), () => 599);
      pedidos++;
      if (r >= 500) erros++;
    }
    const inicio = performance.now();
    const status = await comprar(loja, codigo, cliente, uf).then((r) => r.status, () => 599);
    pedidos++;
    if (status === 201) compras.push(performance.now() - inicio);
    if (status >= 500) erros++;
    await esperar(20);
  }
};
const gente = Array.from({ length: 20 }, (_, i) => visitante(i));
const consulta = new DatabaseSync(casa.banco, { readOnly: true });
const duplicados = () => (consulta.prepare("select count(*) n from (select 1 from movto where id > 6000 group by cod_prod having count(*) > 1)").get() as { n: number }).n;

const linhas: Record<string, string | number>[] = [];
async function etapa(nome: string, segundos: number, durante?: () => Promise<unknown>) {
  compras = []; pedidos = 0; erros = 0;
  const antes = duplicados();
  await Promise.all([esperar(segundos * 1000), durante?.()]);
  const o = compras.toSorted((a, b) => a - b), p = (q: number) => Math.round(o[Math.floor(o.length * q)] ?? 0);
  linhas.push({ etapa: nome, pedidos, erros, compras: o.length, "p50 ms": p(0.5), "p99 ms": p(0.99), "vendidos 2 vezes": duplicados() - antes });
}
const nova = (porcento = 100) => ({ modo: "nova", porcento });

await etapa("1. tudo na antiga", 5);
casa.correio.noAr = false;
await etapa("2. antiga, correio fora", 3);
casa.correio.noAr = true;
await casa.mudarRotas({ "/frete": { modo: "sombra" }, "/livros": { modo: "sombra" } });
await etapa("3. frete na sombra", 5);
const placar = await casa.placar();
await casa.mudarRotas({ "/frete": nova(), "/livros": nova(), "/comprar": nova(10) });
await etapa("4. 10% compram na nova", 5);
await casa.mudarRotas({ "/frete": nova(), "/livros": nova(), "/comprar": nova() });
const banco = abrirBanco(casa.banco);
await etapa("5. todos na nova + cópia", 5, () => copiarPedidos(banco));
await casa.derrubar("antiga");
await etapa("6. antiga desligada", 5);
casa.correio.noAr = false;
await etapa("7. nova, correio fora", 3);
casa.correio.noAr = true;
aberta = false;
await Promise.all(gente);
const parados = () => (consulta.prepare("select count(*) n from caixa_de_saida where situacao = 'esperando'").get() as { n: number }).n;
const inicio = Date.now(); // o entregador recupera os avisos atrasados
while (parados() && Date.now() - inicio < 30_000) await esperar(100);
const recuperou = ((Date.now() - inicio) / 1000).toFixed(1);
console.table(linhas);
console.log("Comparação na sombra:", placar);
console.log("Pedidos copiados:", conferirPedidos(banco).iguais ? "os dois lados batem" : conferirPedidos(banco));
console.log(`Caixa de saída vazia ${recuperou} s depois da volta do correio:`, { ...banco.prepare("select count(*) avisos, sum(situacao = 'entregue') entregues from caixa_de_saida").get() });
banco.close(); consulta.close();
await casa.desligar();
```

Cada visitante procura um livro, pede o frete e compra. A cada três compras, uma é do **livro do momento**, que todos querem ao mesmo tempo. É assim que o defeito da venda dupla aparece no laboratório em segundos, e não uma vez por mês.

```bash
npm run mudanca
```

| Etapa | Pedidos | Erros | Compras | Metade até | 99% até | Vendidos em dobro |
| --- | --- | --- | --- | --- | --- | --- |
| 1. Tudo na antiga | 2.328 | 0 | 641 | 122 ms | 160 ms | 14 |
| 2. Antiga, sem e-mail | 1.325 | 418 | 0 | — | — | 0 |
| 3. Frete na sombra | 2.824 | 0 | 635 | 122 ms | 127 ms | 14 |
| 4. 10% compram na nova | 3.522 | 0 | 665 | 122 ms | 128 ms | 14 |
| 5. Todos na nova, copiando | 11.616 | 0 | 1.426 | 2 ms | 6 ms | 0 |
| 6. Antiga desligada | 10.809 | 0 | 891 | 2 ms | 9 ms | 0 |
| 7. Nova, sem e-mail | 6.848 | 0 | 392 | 1 ms | 7 ms | 0 |

Foi em um computador de 16 processadores lógicos, com Node.js 26.13 e tudo na mesma máquina. As etapas duram cinco segundos, e as sem e-mail, três. Rodamos três vezes. As compras em dobro ficaram entre 12 e 15 por etapa na antiga, e os tempos variaram pouco: a metade das compras da nova ficou sempre em 1 ou 2 milésimos.

## Como ler a tabela

**A sombra não pesou.** As etapas 1 e 3 têm o mesmo tempo, embora a nova estivesse calculando tudo em paralelo.

**Na etapa 4 os livros em dobro continuam.** Noventa por cento das pessoas ainda compram na antiga, e ela não respeita a regra. O ganho completo só chega quando **a última compra** sai de lá. Quem mede só a parte nova anuncia a vitória cedo demais.

**A cópia não apareceu.** Na etapa 5, seis mil pedidos mudaram de tabela com a loja vendendo, e 99% das compras ficaram em até 6 milésimos.

**As compras caem na etapa 6, e não é lentidão.** O laboratório tem seis mil livros à venda, e eles estão acabando. O visitante escolhe um livro já vendido e recebe “livro já vendido”, que é a resposta certa. Um número sozinho pareceria um problema.

## De onde vieram os 120 milésimos

A nova não faz contas mais depressa. Ela **deixou de esperar**. O tempo da compra antiga é quase todo do serviço de e-mail, e esse tempo ainda existe: foi para o entregador, onde ninguém está olhando para uma tela.

| Parte da compra | Antiga | Nova |
| --- | --- | --- |
| Esperar o e-mail | 120 ms | Depois da resposta |
| O resto | cerca de 2 ms | 1 a 2 ms |

Isso também explica o defeito. A pergunta “está disponível?” envelhecia 120 milésimos antes de virar “vendido”. **A lentidão e a venda dupla eram o mesmo problema**, visto de dois lados.

> [!nao] O ganho depende do e-mail do laboratório.
>
> Escolhemos 120 milésimos para o serviço de e-mail. Se o seu responde em 20, o ganho será menor. Se às vezes leva três segundos, será enorme. Leve o método para a sua loja, e não o número.

> [!atencao] O que o laboratório não prova
>
> O laboratório tem um computador, uma loja e vinte visitantes. Ele prova que **a ordem das etapas funciona** e que os defeitos somem. Não prova quantos clientes a loja aguenta, nem como a rede entre servidores se comporta. Em um sistema real, cada etapa dura dias, e entre uma e outra alguém olha os gráficos antes de seguir.
