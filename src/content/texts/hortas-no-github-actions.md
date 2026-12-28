> [!definicao]
>
> Uma **esteira de monorepo** atende vários projetos no mesmo repositório. O trabalho dela é responder a três perguntas a cada mudança: **quem foi atingido**, **como dividir os testes** e **quem pode publicar**.

> [!analogia] O mutirão de sábado
>
> Vinte vizinhos chegam à horta às oito. Se todos forem regar, o portão continua quebrado. Se cada um escolher sozinho, três pegam a mesma enxada. Dona Lúcia anda pela horta às sete, **anota só o que precisa** e entrega a cada um um papel com tarefas do mesmo tamanho. Ao meio-dia, todos terminam juntos.

```animacao
mutirao-de-sabado-gha
```

## O que vamos construir

As hortas de um bairro têm um serviço de regas, um de estoque de sementes, um de avisos e um painel. Eles dividem dois pacotes: clima e calendário.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Testar tudo sempre | Trocar uma cor espera os testes de seis projetos | A matriz é calculada pela mudança |
| Verificação que não responde | O PR de documentação trava para sempre | Um *job* final que sempre dá a resposta |
| Código de estranhos | Uma ação de terceiros é trocada por outra | Tudo preso ao commit exato |
| Crachá mestre | Um teste malicioso publica uma versão | Permissão zero, e escrita só em um lugar |
| Pacote sem origem | Ninguém prova de onde veio o arquivo | Atestado assinado pelo próprio GitHub |

## As pastas

```arvore
hortas/
├── projetos.json  # quem usa quem
├── duracoes.json  # quanto cada teste demora
├── package.json
├── pacotes/
├── servicos/
├── painel/
├── .github/
│   ├── actions/
│   │   └── planejar/  # a ação própria
│   ├── workflows/
│   │   ├── ci.yml  # a ordem das coisas
│   │   ├── _testar.yml  # testa uma parte
│   │   └── _publicar.yml  # publica um projeto
│   ├── dependabot.yml
│   └── CODEOWNERS
├── ferramentas/
├── laboratorio/  # ensaio no seu computador
├── medir/
└── testes/  # testes da própria esteira
```

O sublinhado no nome marca os fluxos que só são **chamados por outros**. É um costume, e não uma regra do GitHub.

```json package.json
{
  "name": "hortas",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "criar": "node ferramentas/criar-hortas.mjs",
    "test": "node --test testes/*.test.mjs",
    "duracoes": "node medir/duracoes.mjs",
    "medir": "node medir/estrategias.mjs"
  }
}
```

```json projetos.json
{
  "pacotes/clima": { "depende": [] },
  "pacotes/calendario": { "depende": [] },
  "servicos/regas": { "depende": ["pacotes/clima", "pacotes/calendario"], "publica": true },
  "servicos/estoque": { "depende": ["pacotes/calendario"], "publica": true },
  "servicos/avisos": { "depende": ["servicos/regas"], "publica": true },
  "painel": { "depende": [], "publica": true }
}
```

## Os projetos

São curtos, porque o assunto é a esteira. O de regas é o pesado:

```js servicos/regas/regas.mjs
import { temMutirao } from "../../pacotes/calendario/calendario.mjs";
import { chuva } from "../../pacotes/clima/clima.mjs";

// Quantos litros cada canteiro recebe no dia. A terra guarda metade da água do dia anterior.
export function planejarRegas(horta, canteiros, dias) {
  const umidade = new Float64Array(canteiros).fill(20);
  let litros = 0, secos = 0;
  for (let dia = 0; dia < dias; dia++) {
    const agua = chuva(horta, dia);
    for (let c = 0; c < canteiros; c++) {
      umidade[c] = umidade[c] * 0.5 + agua + (temMutirao(dia) ? 2 : 0);
      if (umidade[c] < 12) { litros += 18 - umidade[c]; umidade[c] = 18; }
      if (umidade[c] < 10) secos++;
    }
  }
  return { litros: Math.round(litros), secos };
}
```

```js ferramentas/criar-hortas.mjs
// Um arquivo de teste por horta. A simulação de cada uma tem um tamanho, como na vida real.
import { writeFileSync } from "node:fs";

const HORTAS = { norte: 22000, sul: 7500, leste: 6000, oeste: 5000, centro: 15000, serra: 4000, praia: 4000, vila: 11000 };
for (const [horta, canteiros] of Object.entries(HORTAS))
  writeFileSync(new URL(`../servicos/regas/testes/${horta}.test.mjs`, import.meta.url), `import test from "node:test";
import assert from "node:assert/strict";
import { planejarRegas } from "../regas.mjs";

test("cem anos sem canteiro seco: ${horta}", () => {
  const { litros, secos } = planejarRegas("${horta}", ${canteiros}, 36500);
  assert.equal(secos, 0);
  assert.ok(litros > 0);
});
`);
```

Esse programa cria oito arquivos de teste, um por horta, com durações bem diferentes. É o que acontece em todo projeto real: poucos testes gastam quase todo o tempo.

```js pacotes/clima/clima.mjs
// Chuva inventada, sempre a mesma para a mesma horta e o mesmo dia.
export function chuva(horta, dia) {
  let n = dia * 2654435761;
  for (const letra of horta) n = Math.imul(n ^ letra.charCodeAt(0), 1597334677);
  const sorte = ((n ^ (n >>> 15)) >>> 0) / 4294967296;
  return sorte < 0.7 ? 0 : Math.round((sorte - 0.7) * 100); // em milímetros
}
```

```js pacotes/clima/testes/clima.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { chuva } from "../clima.mjs";

test("mesmo dia, mesma chuva", () => assert.equal(chuva("norte", 40), chuva("norte", 40)));
test("chove em cerca de um terço dos dias", () => {
  const dias = Array.from({ length: 3650 }, (_, d) => chuva("sul", d)).filter(Boolean).length;
  assert.ok(dias > 900 && dias < 1300, `${dias}`);
});
```

```js pacotes/calendario/calendario.mjs
export const diaDaSemana = (dia) => ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"][dia % 7];
export const temMutirao = (dia) => diaDaSemana(dia) === "sáb";
```

```js pacotes/calendario/testes/calendario.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { diaDaSemana, temMutirao } from "../calendario.mjs";

test("a semana dá a volta", () => assert.equal(diaDaSemana(7), "seg"));
test("mutirão é no sábado", () => assert.equal(temMutirao(5), true));
```

```js servicos/estoque/estoque.mjs
import { temMutirao } from "../../pacotes/calendario/calendario.mjs";

// Sementes gastas até um dia: um pouco sempre, bastante no mutirão.
export const gastas = (dia) => Array.from({ length: dia + 1 }, (_, d) => (temMutirao(d) ? 40 : 3)).reduce((a, b) => a + b, 0);
export const acabaEm = (pacotes) => { let dia = 0; while (gastas(dia) < pacotes * 100) dia++; return dia; };
```

```js servicos/estoque/testes/estoque.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { acabaEm, gastas } from "../estoque.mjs";

test("uma semana tem seis dias calmos e um mutirão", () => assert.equal(gastas(6), 58));
test("mais pacotes duram mais", () => {
  for (let p = 1; p < 60; p++) assert.ok(acabaEm(p + 1) > acabaEm(p));
});
```

```js servicos/avisos/avisos.mjs
import { planejarRegas } from "../regas/regas.mjs";

export const mensagem = (horta, canteiros) =>
  `Horta ${horta}: separem ${planejarRegas(horta, canteiros, 7).litros} litros para a semana.`;
```

```js servicos/avisos/testes/avisos.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { mensagem } from "../avisos.mjs";

test("diz quantos litros separar", () => assert.match(mensagem("norte", 12), /^Horta norte: separem \d+ litros/));
```

```js painel/painel.mjs
// Nome de horta vem de gente: nunca vira HTML sem passar por aqui.
const limpar = (t) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const cartao = ({ nome, litros }) => `<article><h2>${limpar(nome)}</h2><p>${litros} litros</p></article>`;
```

```js painel/testes/painel.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { cartao } from "../painel.mjs";

test("nome estranho não vira código", () =>
  assert.equal(cartao({ nome: "<b>oi", litros: 3 }), "<article><h2>&#60;b&#62;oi</h2><p>3 litros</p></article>"));
```

```bash
npm run criar
git init && git add -A && git commit -m "build: começa"
```

## O que rodou onde

Seja qual for o tutorial, pergunte isto. Aqui, os fluxos de teste rodaram **no nosso computador**, com o `act`, um programa que executa os arquivos do GitHub Actions localmente. A publicação, o atestado e a aprovação só existem nos servidores do GitHub: **não os executamos**. Cada artigo repete o aviso no ponto certo.

> [!atencao] Comece menor
>
> Com dois projetos, o [filtro de pastas](/conceitos/monorepo-no-github-actions) resolve em dez linhas. Esta esteira se paga quando os testes passam de uns dez minutos ou quando os projetos dependem uns dos outros.
