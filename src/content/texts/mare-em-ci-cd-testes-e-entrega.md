> [!definicao]
>
> Testar a entrega é **publicar versões ruins de propósito**, num lugar seguro, e conferir se a esteira percebe. A volta atrás que nunca foi usada é uma promessa.

> [!analogia] O guarda-chuva no chuveiro
>
> Você comprou um guarda-chuva para uma viagem longa. Dá para descobrir se ele presta **no meio da tempestade**, com a mala na mão. Ou abrir debaixo do chuveiro, em casa, na véspera. Molha um pouco o banheiro, e só.

```animacao
guarda-chuva-no-chuveiro-ci-cd
```

## A esteira à prova

```js testes/esteira.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { arquivosDaPasta } from "../esteira/infra/arquivos.mjs";
import { cacheEmPasta } from "../esteira/infra/cache.mjs";
import { oficinaEmPasta } from "../esteira/infra/oficina.mjs";
import { planejar, prontas, urgencias } from "../esteira/nucleo/plano.mjs";
import { rodar } from "../esteira/rodar.mjs";
import { tarefas } from "../esteira/tarefas.mjs";
import { jogarFora, sala } from "./apoio.mjs";

const raiz = join(import.meta.dirname, "..");
const t = (depende = []) => ({ comando: ["true"], depende });

test("dependência em círculo é recusada com o caminho", () =>
  assert.throws(() => planejar({ a: t(["b"]), b: t(["a"]) }, "a"), /a → b → a/));

test("quem tem mais trabalho pela frente sai primeiro", () => {
  const plano = planejar({ curta: t(), longa: t(), meio: t(["longa"]), fim: t(["curta", "meio"]) }, "fim");
  assert.deepEqual(prontas(plano, new Map(), urgencias(plano, { longa: 9 })), ["longa", "curta"]);
});

// Uma cópia do projeto, para mexer à vontade.
async function oficinaDeTeste(corpo) {
  const pasta = sala(), projeto = join(pasta, "p");
  cpSync(raiz, projeto, { recursive: true, filter: (f) => !f.includes(".cache-esteira") });
  const correr = async (lista = tarefas, alvo = "pacote", maquina = "teste") => {
    const placar = {};
    const r = await rodar({
      tarefas: lista, alvo, maquina, arquivos: arquivosDaPasta(projeto), cache: cacheEmPasta(join(pasta, "cache")),
      oficina: oficinaEmPasta(projeto), avisar: ({ nome, resultado }) => (placar[nome] = resultado),
    });
    return { ...r, placar, pacote: r.ok && existsSync(join(r.produziu.pasta, "pacote.tgz")) && readFileSync(join(r.produziu.pasta, "pacote.tgz")) };
  };
  const editar = (arquivo, de, para) =>
    writeFileSync(join(projeto, arquivo), readFileSync(join(projeto, arquivo), "utf8").replace(de, para));
  try { await corpo({ correr, editar, pasta }); } finally { jogarFora(pasta); }
}
const quantas = (placar, tipo) => Object.values(placar).filter((r) => r === tipo).length;

test("só o que mudou é refeito, e o pacote é igual byte a byte", () => oficinaDeTeste(async ({ correr, editar, pasta }) => {
  const primeira = await correr();
  assert.equal(quantas(primeira.placar, "feito"), 9);
  assert.equal(quantas((await correr()).placar, "cache"), 9);

  editar("apps/api/servidor.mjs", "import", "// comentário\nimport");
  assert.deepEqual(Object.entries((await correr()).placar).filter(([, r]) => r === "feito").map(([n]) => n).sort(), ["pacote", "teste:api"]);

  editar("apps/api/servidor.mjs", "// comentário\n", "");
  rmSync(join(pasta, "cache"), { recursive: true });
  assert.ok((await correr()).pacote.equals(primeira.pacote), "o mesmo código deu outro pacote");
}));

test("teste que falha impede o pacote e não entra no cache", () => oficinaDeTeste(async ({ correr, editar }) => {
  editar("pacotes/calculo/mare.mjs", "let soma = porto.nivel", "let soma = 0");
  for (let vez = 0; vez < 2; vez++) {
    const { ok, placar } = await correr();
    assert.equal(ok, false);
    assert.equal(placar["teste:calculo"], "falhou");
    assert.equal(placar.pacote, "pulada");
  }
}));

test("entrada esquecida falha, no lugar de mentir", () => oficinaDeTeste(async ({ correr }) => {
  const esquecida = { ...tarefas, "tabela:sul": { ...tarefas["tabela:sul"], entradas: ["apps/tabelas", "pacotes/portos/sul.json"] } };
  assert.equal((await correr(esquecida)).placar["tabela:sul"], "falhou");
}));

test("outra versão do Node não aproveita o cache", () => oficinaDeTeste(async ({ correr }) => {
  await correr(tarefas, "teste:calculo");
  assert.equal((await correr(tarefas, "teste:calculo", "outra")).placar["teste:calculo"], "feito");
}));
```

O teste da entrada esquecida é o que mais protege. Ele tira `pacotes/calculo/mare.mjs` da lista e exige que a tarefa **falhe**. No dia em que alguém “otimizar” a oficina e deixar a tarefa ler a pasta inteira, ele avisa.

## Versões ruins, sob medida

```js testes/apoio.mjs
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as esperar } from "node:timers/promises";

const raiz = join(import.meta.dirname, "..");
export const sala = () => mkdtempSync(join(tmpdir(), "mares-"));

// Faz um pacote pela esteira; `mudar` estraga (ou enfeita) o servidor depois dos testes.
export function pacoteDeTreino(pasta, nome, mudar = (codigo) => codigo) {
  const dentro = join(pasta, nome);
  execFileSync("node", ["esteira/main.mjs"], { cwd: raiz, env: { ...process.env, SAIDA: dentro } });
  execFileSync("tar", ["-xzf", join(dentro, "pacote.tgz"), "-C", dentro]);
  const servidor = join(dentro, "apps/api/servidor.mjs");
  writeFileSync(servidor, mudar(readFileSync(servidor, "utf8")));
  execFileSync("tar", ["-czf", `${dentro}.tgz`, "-C", dentro, "apps", "dist"]);
  return `${dentro}.tgz`;
}
export const enfeitar = (codigo) => `${codigo}\n// versão nova\n`;
export const quebrarNordeste = (codigo) =>
  codigo.replace("const [, porto", 'if (caminho.includes("/nordeste-")) return [500, { erro: "ops" }];\n  const [, porto');
export const atrasar = (codigo) => codigo.replace("resposta.writeHead", "await new Promise((v) => setTimeout(v, 200));\n    resposta.writeHead")
  .replace("(pedido, resposta) =>", "async (pedido, resposta) =>");

export async function ligarPorteiro(porta) {
  if (await fetch(`http://127.0.0.1:${porta}`).catch(() => null)) throw new Error(`A porta ${porta} já tem dono`);
  const processo = spawn("node", [join(raiz, "entrega/porteiro.mjs")], { env: { ...process.env, PORTA: porta, COMANDO: porta + 1 }, stdio: "inherit" });
  const comando = `http://127.0.0.1:${porta + 1}`;
  while (!(await fetch(comando).catch(() => null))) await esperar(50);
  return { url: `http://127.0.0.1:${porta}`, comando, portas: [porta + 2, porta + 3], desligar: () => processo.kill() };
}
export function desligarVersao(casa) {
  try { process.kill(JSON.parse(readFileSync(join(casa, "estado.json"), "utf8")).pid); } catch { /* nenhuma no ar */ }
}

const PORTOS = ["norte-1", "nordeste-2", "leste-3", "sudeste-4", "sul-5"];
export function chamarPublico(url, clientes = 20) {
  const conta = { pedidos: 0, falhas: 0, tempos: [] };
  let aberto = true;
  const gente = Array.from({ length: clientes }, async (_, i) => {
    for (let n = i; aberto; n++) {
      const inicio = performance.now();
      const r = await fetch(`${url}/mare/${PORTOS[n % 5]}/${n % 365}`).then(async (r) => (await r.text(), r)).catch(() => null);
      conta.tempos.push(performance.now() - inicio);
      conta.pedidos++;
      if (!r || r.status >= 500) conta.falhas++;
      await esperar(40);
    }
  });
  return { conta, parar: async () => { aberto = false; await Promise.all(gente); return conta; } };
}
export const jogarFora = (pasta) => rmSync(pasta, { recursive: true, force: true });
```

```js testes/entrega.test.mjs
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { julgar } from "../entrega/julgar.mjs";
import { publicar } from "../entrega/publicar.mjs";
import * as t from "./apoio.mjs";

const m = (total, erros, p95 = 5) => ({ total, erros, p95 });
test("pouca gente: espera", () => assert.equal(julgar(m(20, 0), m(200, 0)).decisao, "esperar"));
test("cinco erros já bastam para voltar", () => assert.equal(julgar(m(20, 5), m(200, 0)).decisao, "voltar"));
test("erro que a versão antiga também tem não condena a nova", () => assert.equal(julgar(m(100, 5), m(900, 45)).decisao, "seguir"));
test("lenta demais: volta", () => assert.equal(julgar(m(100, 0, 210), m(900, 0, 5)).decisao, "voltar"));

let pasta, casa, porteiro, publico, opcoes, boa, nova;
before(async () => {
  pasta = t.sala(); casa = join(pasta, "producao");
  boa = t.pacoteDeTreino(pasta, "boa"); nova = t.pacoteDeTreino(pasta, "nova", t.enfeitar);
  porteiro = await t.ligarPorteiro(28600);
  opcoes = { casa, comando: porteiro.comando, portas: porteiro.portas, avisar: () => {} };
  await publicar({ ...opcoes, pacote: boa, ordem: 1 });
  publico = t.chamarPublico(porteiro.url);
});
after(async () => { await publico.parar(); t.desligarVersao(casa); porteiro.desligar(); t.jogarFora(pasta); });
const noAr = async () => (await fetch(`${porteiro.url}/saude`)).headers.get("x-versao");

test("versão com defeito volta sozinha, e poucos percebem", async () => {
  const antes = await noAr();
  const ruim = t.pacoteDeTreino(pasta, "ruim", t.quebrarNordeste);
  await assert.rejects(publicar({ ...opcoes, pacote: ruim, ordem: 2 }), /Voltou atrás em 10%/);
  assert.equal(await noAr(), antes);
  assert.ok(publico.conta.falhas < 20, `${publico.conta.falhas} falhas`);
});
test("versão lenta volta sozinha", async () => {
  await assert.rejects(publicar({ ...opcoes, pacote: t.pacoteDeTreino(pasta, "lenta", t.atrasar), ordem: 2 }), /p95/);
});
test("versão que nem abre nunca recebe gente", async () => {
  const antes = publico.conta.falhas;
  const morta = t.pacoteDeTreino(pasta, "morta", () => "process.exit(1)");
  await assert.rejects(publicar({ ...opcoes, pacote: morta, ordem: 2 }), /não ficou de pé/);
  assert.equal(publico.conta.falhas, antes);
});
test("versão boa entra sem uma única falha", async () => {
  const antes = publico.conta.falhas;
  const { nome } = await publicar({ ...opcoes, pacote: nova, ordem: 3 });
  assert.equal(await noAr(), nome);
  assert.equal(publico.conta.falhas, antes);
});
test("commit antigo não passa por cima do novo", () =>
  assert.rejects(publicar({ ...opcoes, pacote: boa, ordem: 2 }), /mais velho/));
test("duas publicações ao mesmo tempo: a segunda é recusada", async () => {
  mkdirSync(join(casa, "publicando"));
  await assert.rejects(publicar({ ...opcoes, pacote: boa, ordem: 4 }), /em andamento/);
  rmSync(join(casa, "publicando"), { recursive: true });
});
test("o diário conta a história inteira", () => {
  const linhas = readFileSync(join(casa, "diario.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l).resultado);
  assert.deepEqual(linhas, ["publicou", "voltou", "voltou", "voltou", "publicou", "voltou"]);
});
```

```bash
npm test
```

```text
✔ versão com defeito volta sozinha, e poucos percebem
✔ versão lenta volta sozinha
✔ versão que nem abre nunca recebe gente
✔ versão boa entra sem uma única falha
✔ commit antigo não passa por cima do novo
✔ duas publicações ao mesmo tempo: a segunda é recusada
✔ o diário conta a história inteira
```

São 17 testes, em menos de 20 segundos. Repare que o defeito do Nordeste **passaria** pela esteira: `teste:api` só olha um porto do Sul. É para isso que existe o canário. Teste nenhum cobre tudo.

## O placar

```js entrega/placar.mjs
// uso: node entrega/placar.mjs [producao]
import { readFileSync } from "node:fs";

const linhas = readFileSync(`${process.argv[2] ?? "producao"}/diario.jsonl`, "utf8").trim().split("\n").map(JSON.parse);
const tentativas = linhas.filter((l) => l.resultado !== "igual"), voltas = tentativas.filter((l) => l.resultado === "voltou");
const meio = (lista) => lista.map((l) => l.ms).sort((a, b) => a - b)[Math.floor(lista.length / 2)];
const dias = Math.max(1, (new Date(linhas.at(-1).quando) - new Date(linhas[0].quando)) / 86_400_000);
console.log(`Publicações por dia   ${(tentativas.length / dias).toFixed(1)}`);
console.log(`Voltaram atrás        ${Math.round((100 * voltas.length) / tentativas.length)}%`);
console.log(`Tempo para publicar   ${(meio(tentativas) / 1000).toFixed(1)} s`);
if (voltas.length) console.log(`Tempo para voltar     ${(meio(voltas) / 1000).toFixed(1)} s   último motivo: ${voltas.at(-1).motivo}`);
```

Cada publicação deixa uma linha em `diario.jsonl`. O placar resume:

```text
Publicações por dia   3.0
Voltaram atrás        33%
Tempo para publicar   0.9 s
Tempo para voltar     0.9 s   último motivo: 7 erros em 34 pedidos
```

Um terço de voltas parece ruim, e era um teste com uma versão estragada em três. Num time de verdade, essas são três das [métricas DORA](/conceitos/dora-metrics). Compare o time **com ele mesmo** no mês passado, e com mais ninguém.

## O GitHub Actions entra no fim

```yaml .github/workflows/esteira.yml
name: Esteira
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  montar:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - uses: actions/cache@v6
        with:
          path: .cache-esteira
          key: esteira-${{ github.sha }}
          restore-keys: esteira-
      - run: node esteira/main.mjs
        env:
          SAIDA: entregar
      - run: npm test
      - name: Limpar o que ninguém usa há uma semana
        run: find .cache-esteira -mindepth 1 -maxdepth 1 -mtime +7 -exec rm -r {} +
      - if: github.event_name == 'push'
        uses: actions/upload-artifact@v7
        with:
          name: pacote
          path: entregar/pacote.tgz
          retention-days: 30

  publicar:
    if: github.event_name == 'push'
    needs: montar
    runs-on: [self-hosted, mares]
    environment: producao
    concurrency:
      group: producao
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0 # para contar os commits
          persist-credentials: false
      - uses: actions/download-artifact@v8
        with:
          name: pacote
      - run: node entrega/publicar.mjs pacote.tgz "$(git rev-list --count HEAD)"
        env:
          CASA: /srv/mares/producao
```

```yaml .github/actionlint.yaml
self-hosted-runner:
  labels: [mares]
```

| Do GitHub | Da nossa esteira |
| --- | --- |
| A hora de rodar | O que rodar, e em que ordem |
| Uma máquina limpa | O que dá para aproveitar |
| Guardar a pasta de cache | Decidir se o cache vale |
| Quem pode publicar | Se a versão fica ou volta |

`restore-keys` traz a pasta de cache mais recente, e a nossa chave por conteúdo decide o que serve dela. O segundo *job* roda na máquina `mares`, onde vive o porteiro, porque só ela alcança a porta de comando.

Esse arquivo passou no `actionlint` e **não foi executado no GitHub**. Tudo o que ele chama rodou aqui, na linha de comando. É a vantagem de deixar as regras fora do YAML.

> [!nao] Máquina própria em repositório público
>
> Um *runner* seu roda o código de quem abre um pull request. Num repositório público, isso é entregar o servidor a desconhecidos. Aqui, o *job* da máquina própria só roda depois do `push` na `main`. Mesmo assim, mantenha o repositório privado.

## Antes de confiar nela

- [ ] Uma versão ruim foi publicada de propósito em produção, num horário calmo
- [ ] Duas pessoas sabem publicar sem o GitHub, só com a linha de comando
- [ ] Os pacotes das últimas versões ficam guardados fora do servidor
- [ ] Alguém é avisado quando uma publicação volta atrás
- [ ] Mudança no banco de dados funciona com a versão antiga **e** com a nova
- [ ] O porteiro religa sozinho e volta a apontar para a versão do `estado.json`

## Para ir além

1. **Faxina das versões.** Apague de `versoes/` tudo, menos as cinco últimas. Escreva antes o teste que prova que a versão no ar nunca é apagada.
2. **Cache do time.** Escreva um cache que guarde as pastas num servidor comum. Quem poderia gravar nele? Pense no estrago de um resultado falso.
3. **Tempo até o ar.** Passe a data do commit para o diário e some ao placar quanto tempo uma mudança leva até as pessoas.

> [!atencao] O que ficou de fora
>
> O porteiro guarda as rotas só na memória: se ele cair, precisa ser reapontado. Há um servidor só, e nada aqui lida com mudança de banco de dados, que é a parte mais difícil de desfazer. E o canário só enxerga erros e lentidão. Um preço errado, devolvido depressa e sem erro, passa por ele sorrindo.
