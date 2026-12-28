> [!definicao]
>
> Uma **esteira de entrega** (*pipeline*) é a sequência de passos automáticos entre “terminei a mudança” e “as pessoas estão usando”. Uma boa esteira é **rápida**, dá sempre a mesma resposta e sabe **desfazer**.

> [!analogia] O remédio, do laboratório à farmácia
>
> A fábrica faz um lote, tira amostras e testa. O vidro que chega à farmácia é o **mesmo que foi testado**, com lacre e número. As primeiras caixas vão para poucas farmácias. Se alguém passa mal, o lote é **recolhido em horas**, porque se sabe exatamente onde ele está.

```animacao
remedio-com-lacre-ci-cd
```

## O que vamos entregar

Um serviço que diz a que horas a maré sobe e desce em 80 portos. Ele tem três partes: um **cálculo** pesado, um **site** e uma **API**. O cálculo é o que dá trabalho à esteira: para cada porto, a maré de um ano é conferida minuto a minuto.

> [!nao] Usar esta tábua num barco
>
> Os portos e os números são **inventados** por um programa. O cálculo soma ondas como na vida real, e o resultado não vale para lugar nenhum. Para navegar, use a tábua oficial da Marinha.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Espera longa | O time junta mudanças para não esperar | Refazer só o que mudou, em paralelo |
| Cache mentiroso | “Passou” com resultado velho | Cada tarefa só enxerga o que declarou |
| Pacote trocado | O que foi testado não é o que foi ao ar | Um pacote só, com impressão digital |
| Versão ruim | Todos veem o erro ao mesmo tempo | Pouca gente primeiro, e volta automática |
| Atropelo | A publicação velha passa por cima da nova | Uma trava e um número de ordem |

## Por que fazer uma esteira à mão

Você provavelmente vai usar [GitHub Actions](/tecnologias/github-actions), GitLab ou parecido. Eles emprestam a máquina e o gatilho. As ideias que tornam a entrega boa são as mesmas em qualquer um, e ficam escondidas atrás de botões. Aqui elas cabem em umas 400 linhas de JavaScript, **sem pacote para instalar**.

No fim, o GitHub Actions entra como deve: chamando a nossa esteira em uma linha.

## As pastas

```arvore
mares/
├── package.json
├── pacotes/
│   ├── calculo/  # a soma das ondas
│   └── portos/  # um arquivo por região
├── apps/
│   ├── tabelas/  # o trabalho pesado
│   ├── site/
│   └── api/
├── esteira/
│   ├── tarefas.mjs  # o que fazer
│   ├── nucleo/  # as decisões
│   ├── infra/  # pastas, processos, cache
│   ├── rodar.mjs
│   └── main.mjs
├── entrega/  # porteiro, publicação e placar
├── medir/
├── testes/
└── .github/
```

```json package.json
{
  "name": "tabua-de-mares",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "portos": "node pacotes/portos/inventar.mjs",
    "esteira": "node esteira/main.mjs",
    "test": "node --test --test-concurrency=2 testes/*.test.mjs",
    "medir": "node medir/esteira.mjs",
    "medir:publicacao": "node medir/publicacao.mjs"
  }
}
```

Você precisa do Node.js 24 e dos comandos `tar` e `gzip`, que já vêm no Linux. No `.gitignore`, ponha `.cache-esteira/`, `entregar/` e `producao/`: são pastas que a esteira cria.

## O serviço

```js pacotes/portos/inventar.mjs
// Portos e números INVENTADOS. Servem para dar trabalho à esteira, nunca para navegar.
import { writeFileSync } from "node:fs";

const REGIOES = ["norte", "nordeste", "leste", "sudeste", "sul"];
let semente = 7;
const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647; // sempre a mesma sequência
const entre = (a, b) => Number((a + (b - a) * sorteio()).toFixed(3));

for (const regiao of REGIOES) {
  const portos = Array.from({ length: 16 }, (_, i) => ({
    nome: `${regiao}-${i + 1}`,
    nivel: entre(1, 3), // altura média, em metros
    ondas: Array.from({ length: 8 }, () => ({ altura: entre(0.02, 0.9), atraso: entre(0, 360) })),
  }));
  writeFileSync(new URL(`${regiao}.json`, import.meta.url), JSON.stringify(portos, null, 1) + "\n");
}
```

```js pacotes/calculo/mare.mjs
// A maré é uma soma de ondas, cada uma com o seu ritmo, em graus por hora.
const RITMOS = [28.9841042, 30, 28.4397295, 15.0410686, 13.9430356, 30.0821373, 14.9589314, 13.3986609];
const RAD = Math.PI / 180;

export function altura(porto, horas) {
  let soma = porto.nivel;
  for (let i = 0; i < RITMOS.length; i++) {
    const { altura, atraso } = porto.ondas[i];
    soma += altura * Math.cos((RITMOS[i] * horas - atraso) * RAD);
  }
  return soma;
}

// Percorre os dias minuto a minuto e anota cada vez que a maré muda de sentido.
export function viradas(porto, dias) {
  const lista = [];
  let antes = altura(porto, -1 / 60), agora = altura(porto, 0);
  for (let minuto = 0; minuto < dias * 1440; minuto++) {
    const depois = altura(porto, (minuto + 1) / 60);
    if (agora > antes && agora >= depois) lista.push({ minuto, tipo: "cheia", metros: Number(agora.toFixed(2)) });
    if (agora < antes && agora <= depois) lista.push({ minuto, tipo: "seca", metros: Number(agora.toFixed(2)) });
    antes = agora;
    agora = depois;
  }
  return lista;
}
```

```js pacotes/calculo/mare.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { altura, viradas } from "./mare.mjs";

const so = (altura) => ({ nivel: 2, ondas: Array.from({ length: 8 }, (_, i) => ({ altura: i ? 0 : altura, atraso: 0 })) });

test("sem ondas, o mar fica parado", () => assert.equal(altura(so(0), 5), 2));

test("cheias e secas se alternam por um ano", () => {
  for (let n = 1; n <= 12; n++) {
    const lista = viradas(so(n / 10), 365);
    assert.ok(lista.length > 1400 && lista.length < 1420, `${lista.length} viradas`);
    lista.forEach((v, i) => i && assert.notEqual(v.tipo, lista[i - 1].tipo));
  }
});
```

```js apps/tabelas/gerar.mjs
// uso: node apps/tabelas/gerar.mjs <regiao>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { viradas } from "../../pacotes/calculo/mare.mjs";

const regiao = process.argv[2];
const portos = JSON.parse(readFileSync(`pacotes/portos/${regiao}.json`, "utf8"));
const tabela = Object.fromEntries(portos.map((porto) => [porto.nome, viradas(porto, 365)]));
mkdirSync("dist/tabelas", { recursive: true });
writeFileSync(`dist/tabelas/${regiao}.json`, JSON.stringify(tabela));
```

```js apps/site/montar.mjs
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const hora = (m) => `${String(Math.floor((m % 1440) / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
mkdirSync("dist/site", { recursive: true });
for (const arquivo of readdirSync("dist/tabelas").sort()) {
  const tabela = JSON.parse(readFileSync(`dist/tabelas/${arquivo}`, "utf8"));
  const secoes = Object.entries(tabela).map(([porto, viradas]) => {
    const linhas = viradas.filter((v) => v.minuto < 1440 * 7)
      .map((v) => `<tr><td>${hora(v.minuto)}<td>${v.tipo}<td>${v.metros} m`);
    return `<h2>${porto}</h2><table>${linhas.join("")}</table>`;
  });
  const pagina = `<!doctype html><html lang="pt-BR"><title>Marés</title><h1>Primeira semana</h1>${secoes.join("")}`;
  writeFileSync(`dist/site/${arquivo.replace("json", "html")}`, pagina);
}
```

```js apps/api/servidor.mjs
import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";

const tabelas = {};
for (const arquivo of readdirSync("dist/tabelas"))
  Object.assign(tabelas, JSON.parse(readFileSync(`dist/tabelas/${arquivo}`, "utf8")));

export const responder = (caminho) => {
  if (caminho === "/saude") return [200, { portos: Object.keys(tabelas).length, versao: process.env.VERSAO }];
  const [, porto, dia] = caminho.match(/^\/mare\/([a-z]+-\d+)\/(\d+)$/) ?? [];
  if (!tabelas[porto]) return [404, { erro: "porto desconhecido" }];
  return [200, tabelas[porto].filter((v) => Math.floor(v.minuto / 1440) === Number(dia))];
};

if (process.env.PORTA) {
  const servidor = createServer((pedido, resposta) => {
    const [status, corpo] = responder(pedido.url);
    resposta.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(corpo));
  });
  servidor.listen(Number(process.env.PORTA), "127.0.0.1");
  process.on("SIGTERM", () => servidor.close(() => process.exit(0)));
}
```

```js apps/api/servidor.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { responder } from "./servidor.mjs";

test("todos os portos carregados", () => assert.equal(responder("/saude")[1].portos, 80));
test("um dia tem de duas a seis viradas", () => {
  const [status, dia] = responder("/mare/sul-3/10");
  assert.equal(status, 200);
  assert.ok(dia.length >= 2 && dia.length <= 6, `${dia.length}`);
});
test("porto que não existe", () => assert.equal(responder("/mare/marte-1/1")[0], 404));
```

## A primeira volta

```bash
npm run portos    # cria os cinco arquivos de portos
npm run esteira
```

```text
feito   tabela:norte       875 ms
feito   tabela:sudeste     874 ms
feito   teste:calculo      628 ms
feito   site               48 ms
feito   teste:api          113 ms
feito   pacote             55 ms
Pronto em 1.9 s
```

Tiramos daqui três linhas de tabela, iguais às outras. Rode de novo sem mudar nada: todas dizem `cache`, e a volta termina quase na hora.

> [!atencao] A pressa é uma questão de segurança
>
> Quando publicar demora e assusta, as pessoas juntam vinte mudanças de uma vez. Se algo quebra, são vinte suspeitos. Esteira rápida deixa a mudança **pequena**, e mudança pequena é fácil de desfazer.
