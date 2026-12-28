> [!definicao]
>
> Medir uma esteira é cronometrar **as mudanças que o time faz de verdade**: um texto, um dado, uma regra. O tempo da primeira volta, com tudo vazio, quase nunca se repete.

> [!analogia] A conta de luz da casa
>
> A conta veio alta. Trocar todas as lâmpadas dá trabalho e quase não muda nada. Com um medidor na tomada, você descobre que o culpado é o **chuveiro**. A mesma medição mostra o que **não** vale a pena trocar.

```animacao
conta-de-luz-ci-cd
```

## Cinco mudanças

```js medir/esteira.mjs
// Quatro situações do dia a dia, com a esteira comum e com a deste projeto.
import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const sala = mkdtempSync(join(tmpdir(), "medir-"));
cpSync(join(import.meta.dirname, ".."), sala, { recursive: true, filter: (f) => !/\.cache-esteira|producao/.test(f) });
const cache = join(sala, "../", `${sala.split("/").pop()}-cache`);
const rodar = (env) => {
  const inicio = performance.now();
  const texto = execFileSync("node", ["esteira/main.mjs"], { cwd: sala, env: { ...process.env, ...env }, encoding: "utf8" });
  return { s: ((performance.now() - inicio) / 1000).toFixed(2), feitas: texto.match(/^feito/gm)?.length ?? 0 };
};
const mudancas = {
  "primeira vez": () => {},
  "nada mudou": () => {},
  "só o texto do site": () => {
    const f = join(sala, "apps/site/montar.mjs");
    writeFileSync(f, readFileSync(f, "utf8").replace("Primeira semana", "Marés da semana"));
  },
  "um porto do sul": () => {
    const f = join(sala, "pacotes/portos/sul.json");
    writeFileSync(f, readFileSync(f, "utf8").replace(/"nivel": [\d.]+/, '"nivel": 2.5'));
  },
  "comentário no cálculo": () => appendFileSync(join(sala, "pacotes/calculo/mare.mjs"), "// revisado\n"),
};
const linhas = [];
for (const [situacao, mudar] of Object.entries(mudancas)) {
  mudar();
  rmSync(`${cache}-vazio`, { recursive: true, force: true });
  const comum = rodar({ VAGAS: "1", CACHE: `${cache}-vazio` });
  const nossa = rodar({ VAGAS: "4", CACHE: cache });
  linhas.push({ situação: situacao, "comum (s)": comum.s, "esta (s)": nossa.s, "tarefas refeitas": `${nossa.feitas} de 9` });
}
console.table(linhas);
for (const p of [sala, cache, `${cache}-vazio`]) rmSync(p, { recursive: true, force: true });
```

A esteira comum roda as mesmas tarefas, uma por vez, sempre do zero. É o que faz um arquivo de comandos sem cache.

```bash
npm run medir
```

```text
┌─────────┬─────────────────────────┬───────────┬──────────┬──────────────────┐
│ (index) │ situação                │ comum (s) │ esta (s) │ tarefas refeitas │
├─────────┼─────────────────────────┼───────────┼──────────┼──────────────────┤
│ 0       │ 'primeira vez'          │ '4.80'    │ '1.85'   │ '9 de 9'         │
│ 1       │ 'nada mudou'            │ '4.74'    │ '0.03'   │ '0 de 9'         │
│ 2       │ 'só o texto do site'    │ '4.76'    │ '0.17'   │ '2 de 9'         │
│ 3       │ 'um porto do sul'       │ '4.84'    │ '1.01'   │ '4 de 9'         │
│ 4       │ 'comentário no cálculo' │ '4.79'    │ '1.71'   │ '6 de 9'         │
└─────────┴─────────────────────────┴───────────┴──────────┴──────────────────┘
```

Uma de quatro rodadas parecidas, com Node.js 26 num computador de 16 processadores lógicos, usando 4 vagas.

| Mudança | De onde veio o ganho |
| --- | --- |
| Primeira vez | Só do paralelo: 2,6 vezes |
| Nada mudou | Só do cache |
| Texto do site | Do cache: as tabelas nem foram abertas |
| Um porto | Da divisão por região: uma tabela, e não cinco |
| Comentário no cálculo | Do paralelo, mais o corte antecipado no fim |

## O que quase não melhorou

A última linha é honesta: quem mexe no coração do sistema refaz quase tudo. Isso está **certo**. Se a esteira terminasse em 0,1 segundo depois de mudar o cálculo, eu desconfiaria do cache.

Para ganhar ali, o caminho é deixar o próprio trabalho mais leve, e não a esteira.

## Traduzindo para uma esteira grande

Nossos segundos são pequenos para você poder repetir. O que se leva daqui é a **proporção**. Num projeto em que a volta leva 20 minutos, descubra primeiro quais mudanças são as mais comuns no seu histórico:

```bash
git log --since="3 months ago" --name-only --format= | cut -d/ -f1-2 | sort | uniq -c | sort -rn | head
```

Se metade dos commits mexe numa pasta só, dividir por pasta rende. Se todo commit mexe na biblioteca comum, o cache ajudará pouco.

## Duas publicações

Agora a outra ponta: vinte pessoas usam o serviço sem parar enquanto a versão troca. Cada cenário é observado por 8 segundos.

```js medir/publicacao.mjs
// Quantas pessoas veem erro quando a versão troca, com 20 delas usando o serviço sem parar.
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";
import { publicar } from "../entrega/publicar.mjs";
import * as t from "../testes/apoio.mjs";

const JANELA = 8000; // cada cenário é observado pelo mesmo tempo
const pasta = t.sala();
const boa = t.pacoteDeTreino(pasta, "boa"), nova = t.pacoteDeTreino(pasta, "nova", t.enfeitar);
const ruim = t.pacoteDeTreino(pasta, "ruim", t.quebrarNordeste);

function abrir(pacote, porta) {
  const casa = pacote.replace(".tgz", "-seca");
  mkdirSync(casa, { recursive: true });
  execFileSync("tar", ["-xzf", pacote, "-C", casa]);
  return spawn("node", ["apps/api/servidor.mjs"], { cwd: casa, env: { PATH: process.env.PATH, PORTA: porta }, stdio: "inherit" });
}
async function trocaSeca(depois) {
  if (await fetch("http://127.0.0.1:28490").catch(() => null)) throw new Error("A porta 28490 já tem dono");
  let servidor = abrir(boa, 28490);
  await esperar(500);
  const publico = t.chamarPublico("http://127.0.0.1:28490");
  await esperar(1000);
  const saiu = new Promise((ok) => servidor.on("exit", ok));
  servidor.kill("SIGKILL"); // o jeito comum: derruba e sobe por cima
  await saiu;
  servidor = abrir(depois, 28490);
  await esperar(JANELA - 1000);
  const conta = await publico.parar();
  servidor.kill();
  return conta;
}
async function aosPoucos(depois, n) {
  const casa = join(pasta, `casa-${n}`), p = await t.ligarPorteiro(28500 + n * 10);
  const opcoes = { casa, comando: p.comando, portas: p.portas, avisar: () => {} };
  await publicar({ ...opcoes, pacote: boa, ordem: 1 });
  const publico = t.chamarPublico(p.url), inicio = Date.now();
  await esperar(1000);
  await publicar({ ...opcoes, pacote: depois, ordem: 2 }).catch(() => {});
  await esperar(JANELA - (Date.now() - inicio));
  const conta = await publico.parar();
  t.desligarVersao(casa); p.desligar();
  return conta;
}
const linha = (cenário, jeito, c) => ({ cenário, jeito, pedidos: c.pedidos, falhas: c.falhas });
console.table([
  linha("versão boa", "troca seca", await trocaSeca(nova)),
  linha("versão boa", "aos poucos", await aosPoucos(nova, 1)),
  linha("versão ruim", "troca seca", await trocaSeca(ruim)),
  linha("versão ruim", "aos poucos", await aosPoucos(ruim, 2)),
]);
t.jogarFora(pasta);
```

```bash
npm run medir:publicacao
```

```text
┌─────────┬───────────────┬──────────────┬─────────┬────────┐
│ (index) │ cenário       │ jeito        │ pedidos │ falhas │
├─────────┼───────────────┼──────────────┼─────────┼────────┤
│ 0       │ 'versão boa'  │ 'troca seca' │ 3901    │ 39     │
│ 1       │ 'versão boa'  │ 'aos poucos' │ 3826    │ 0      │
│ 2       │ 'versão ruim' │ 'troca seca' │ 3900    │ 712    │
│ 3       │ 'versão ruim' │ 'aos poucos' │ 3851    │ 8      │
└─────────┴───────────────┴──────────────┴─────────┴────────┘
```

Em três rodadas, a troca seca da versão boa falhou de 32 a 40 vezes: é o buraco entre desligar uma e ligar a outra. Aos poucos, **zero** nas três.

Na versão ruim, a troca seca falhou de 712 a 728 vezes, e **continuaria falhando** até alguém perceber. Oito segundos é um alguém muito rápido. Aos poucos, foram de 5 a 9 falhas, e ninguém precisou acordar.

> [!nao] Comemorar a média
>
> “A esteira leva em média 3 minutos” mistura a volta de 10 segundos com a de 15 minutos. Olhe por tipo de mudança. É na de 15 que as pessoas desistem de esperar e abrem outra tarefa.

> [!atencao] O canário custa tempo de propósito
>
> Publicar aos poucos levou perto de 1 segundo aqui, porque o movimento era intenso. Num serviço real, cada etapa costuma durar **minutos**, para dar tempo de um vazamento de memória aparecer. Essa demora não é gargalo: é a parte em que a esteira presta atenção.
