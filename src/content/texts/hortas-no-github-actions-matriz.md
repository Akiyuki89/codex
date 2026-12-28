> [!definicao]
>
> Uma **matriz calculada** não está escrita no YAML. Um primeiro *job* pensa, escreve a lista em JSON, e o GitHub abre **uma máquina por item**.

> [!analogia] As sacolas do mercado
>
> A compra tem melancia, arroz, pão e dez pacotinhos de tempero. Quem divide **por quantidade** entrega ao filho duas melancias e à filha dois temperos. Quem tem jeito pega primeiro o mais pesado e vai pondo cada coisa na sacola **mais leve** até ali. Todos sobem a escada no mesmo passo.

```animacao
sacolas-do-mercado-gha
```

## As decisões

```js .github/actions/planejar/plano.mjs
// As decisões. Nada aqui conhece o Git nem o GitHub.
const DOCUMENTO = /\.md$|^docs\//;

export function donoDe(projetos, arquivo) {
  return Object.keys(projetos).filter((p) => arquivo.startsWith(`${p}/`)).sort((a, b) => b.length - a.length)[0];
}

// arquivos = null quer dizer "não sei o que mudou": testa tudo.
export function afetados(projetos, arquivos) {
  const todos = Object.keys(projetos);
  if (!arquivos) return todos;
  const atingidos = new Set();
  for (const arquivo of arquivos) {
    const dono = donoDe(projetos, arquivo);
    if (dono) atingidos.add(dono);
    else if (!DOCUMENTO.test(arquivo)) return todos; // mexeu no que é de todos
  }
  for (let antes = -1; antes !== atingidos.size; ) { // quem usa um atingido também é atingido
    antes = atingidos.size;
    for (const p of todos) if (projetos[p].depende.some((d) => atingidos.has(d))) atingidos.add(p);
  }
  return todos.filter((p) => atingidos.has(p));
}

// Reparte os arquivos em caixas de duração parecida: o mais demorado escolhe primeiro a caixa mais vazia.
export function repartir(arquivos, duracoes, alvo, maximo = 20) {
  const conhecidas = Object.values(duracoes);
  const palpite = conhecidas.length ? conhecidas.reduce((a, b) => a + b) / conhecidas.length : 1;
  const itens = arquivos.map((a) => ({ a, s: duracoes[a] ?? palpite })).sort((x, y) => y.s - x.s || (x.a < y.a ? -1 : 1));
  const total = itens.reduce((soma, i) => soma + i.s, 0);
  const caixas = Array.from({ length: Math.min(maximo, arquivos.length, Math.ceil(total / alvo)) }, () => ({ s: 0, arquivos: [] }));
  for (const { a, s } of itens) {
    const caixa = caixas.reduce((menor, c) => (c.s < menor.s ? c : menor));
    caixa.arquivos.push(a);
    caixa.s += s;
  }
  return caixas.map((c, i) => ({ nome: `${i + 1} de ${caixas.length}`, segundos: Number(c.s.toFixed(1)), arquivos: c.arquivos }));
}

export function planejar({ projetos, mudou, provas, duracoes, alvo }) {
  const lista = afetados(projetos, mudou);
  return {
    afetados: lista,
    testar: repartir(provas.filter((t) => lista.includes(donoDe(projetos, t))), duracoes, alvo),
    publicar: lista.filter((p) => projetos[p].publica),
    fluxos: !mudou || mudou.some((a) => a.startsWith(".github/")),
  };
}
```

`afetados` segue a corrente. O calendário mudou, as regas usam o calendário, os avisos usam as regas: os três são testados.

`repartir` é a regra das sacolas. Ela ordena do mais demorado para o mais rápido e põe cada um na parte mais vazia. O resultado não é sempre o melhor possível, e chega perto com dez linhas:

```text
Atingidos: pacotes/calendario, servicos/regas, servicos/estoque, servicos/avisos
| Parte | Previsão | Arquivos |
| 1 de 4 | 3.5 s | 1 |
| 2 de 4 | 3.2 s | 3 |
| 3 de 4 | 3.1 s | 4 |
| 4 de 4 | 3.1 s | 3 |
```

A primeira parte tem **um arquivo só**. Se dividíssemos por quantidade, ele ganharia mais dois companheiros, e todos esperariam por essa máquina.

## De onde vêm as durações

```js medir/duracoes.mjs
// Cronometra cada arquivo de teste e guarda para o planejador. Rode de vez em quando.
import { execFileSync, spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const duracoes = {};
for (const arquivo of execFileSync("git", ["ls-files", "*.test.mjs"], { encoding: "utf8" }).trim().split("\n")) {
  if (arquivo.startsWith("testes/")) continue;
  const inicio = performance.now();
  if (spawnSync("node", ["--test", arquivo]).status !== 0) throw new Error(`${arquivo} falhou`);
  duracoes[arquivo] = Number(((performance.now() - inicio) / 1000).toFixed(1));
}
writeFileSync("duracoes.json", `${JSON.stringify(duracoes, null, 2)}\n`);
console.log(duracoes);
```

```json duracoes.json
{
  "pacotes/calendario/testes/calendario.test.mjs": 0.1,
  "pacotes/clima/testes/clima.test.mjs": 0.1,
  "painel/testes/painel.test.mjs": 0.1,
  "servicos/avisos/testes/avisos.test.mjs": 0.1,
  "servicos/estoque/testes/estoque.test.mjs": 0.4,
  "servicos/regas/testes/centro.test.mjs": 2.4,
  "servicos/regas/testes/leste.test.mjs": 1.1,
  "servicos/regas/testes/norte.test.mjs": 3.5,
  "servicos/regas/testes/oeste.test.mjs": 0.8,
  "servicos/regas/testes/praia.test.mjs": 0.8,
  "servicos/regas/testes/serra.test.mjs": 0.7,
  "servicos/regas/testes/sul.test.mjs": 1.2,
  "servicos/regas/testes/vila.test.mjs": 1.8
}
```

Rode `npm run duracoes` de vez em quando e envie o arquivo. Ele não precisa ser exato: serve para comparar um teste com outro. Um teste novo, que ainda não está na lista, entra com a duração média.

## O que mudou

```js .github/actions/planejar/git.mjs
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const lista = (texto) => texto.split("\0").filter(Boolean); // -z: nome com espaço ou aspas não quebra a leitura

export const provas = () => lista(git("ls-files", "-z", "*.test.mjs"));

export function mudancasDesde(base) {
  if (!base || /^0+$/.test(base)) return null; // ramo novo: não há com o que comparar
  try { return lista(git("diff", "--name-only", "-z", `${base}...HEAD`)); }
  catch { return null; } // histórico curto ou reescrito: na dúvida, tudo
}
```

São duas desconfianças:

- **Três pontos** em `base...HEAD` comparam com o ponto em que o ramo nasceu. Com dois, o que os colegas fizeram depois pareceria seu.
- **Na dúvida, `null`**, que quer dizer “não sei”, e o plano testa tudo. Um erro aqui nunca pode virar “nada mudou”.

## Falar com o GitHub

```js .github/actions/planejar/github.mjs
import { randomUUID } from "node:crypto";
import { appendFileSync, readFileSync } from "node:fs";

export function baseDoEvento() {
  const evento = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  return evento.pull_request?.base.sha ?? evento.merge_group?.base_sha ?? evento.before ?? null;
}

export function saida(nome, valor) {
  const fim = randomUUID(); // um valor de fora não consegue adivinhar o fim e criar outra saída
  appendFileSync(process.env.GITHUB_OUTPUT, `${nome}<<${fim}\n${JSON.stringify(valor)}\n${fim}\n`);
}

export function resumo(texto) {
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${texto}\n`);
  console.log(texto);
}
```

Uma ação lê o evento num arquivo e responde escrevendo em outro. O `randomUUID` protege essa resposta. Se o fim do valor fosse a palavra fixa `FIM`, um arquivo com nome esperto poderia fechar o texto e inventar outra saída.

## A ação

```js .github/actions/planejar/main.mjs
import { readFileSync } from "node:fs";
import { mudancasDesde, provas } from "./git.mjs";
import { baseDoEvento, resumo, saida } from "./github.mjs";
import { planejar } from "./plano.mjs";

const ler = (arquivo) => JSON.parse(readFileSync(arquivo, "utf8"));
const plano = planejar({
  projetos: ler("projetos.json"),
  duracoes: ler("duracoes.json"),
  mudou: mudancasDesde(baseDoEvento()),
  provas: provas(),
  alvo: Number(process.env.INPUT_ALVO),
});
for (const [nome, valor] of Object.entries(plano)) saida(nome, valor);

resumo(`### Plano\n\nAtingidos: ${plano.afetados.join(", ") || "nenhum"}\n`);
if (plano.testar.length) {
  resumo("| Parte | Previsão | Arquivos |\n| --- | --- | --- |");
  for (const p of plano.testar) resumo(`| ${p.nome} | ${p.segundos} s | ${p.arquivos.length} |`);
}
```

```yaml .github/actions/planejar/action.yml
name: Planejar
description: Descobre o que a mudança atingiu e divide os testes em partes parecidas
inputs:
  alvo:
    description: Quantos segundos cada parte deve durar
    default: "4"
outputs:
  afetados:
    description: Lista de projetos atingidos
  testar:
    description: Partes para a matriz de testes
  publicar:
    description: Projetos atingidos que são publicados
  fluxos:
    description: Se algo em .github mudou
runs:
  using: node24
  main: main.mjs
```

O caminho usual usa o pacote `@actions/core` e exige empacotar tudo numa pasta `dist`. Aqui bastaram quarenta linhas do próprio Node. Sem dependência, não há `dist` para esquecer de atualizar, nem pacote de fora com acesso à sua esteira.

A entrada `alvo` chega como a variável `INPUT_ALVO`. É assim que o GitHub entrega entradas a uma ação em JavaScript.

> [!nao] Matriz vazia
>
> Mudou só o LEIAME, e a lista veio `[]`. O GitHub não aceita matriz sem itens, e o fluxo falha. Por isso o *job* tem `if: needs.planejar.outputs.testar != '[]'`. Ele é pulado, e o `ci-ok` sabe que pulado é aceitável.

> [!atencao] Há um teto
>
> Uma matriz aceita até 256 máquinas por execução, e as contas têm limite de máquinas ao mesmo tempo: 20 no plano gratuito. Nosso `maximo` é 20. Pedir mais só cria fila.
