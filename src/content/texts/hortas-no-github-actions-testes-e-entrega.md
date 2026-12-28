> [!definicao]
>
> Testar uma esteira é **não depender do “envia e vê”**. Quanto mais cedo o defeito aparece, menos commits com o nome “arruma ci de novo” o histórico ganha.

> [!analogia] A maquete no túnel de vento
>
> O engenheiro não constrói o avião para descobrir se ele voa. Põe uma **maquete** no túnel de vento e muda a asa quantas vezes quiser. O voo de verdade ainda acontece, com piloto de teste e céu limpo. Só que, até lá, os erros bobos já caíram no chão do laboratório.

```animacao
maquete-no-tunel-gha
```

## Primeiro, as decisões

```js testes/plano.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { afetados, donoDe, planejar, repartir } from "../.github/actions/planejar/plano.mjs";

const projetos = {
  base: { depende: [] },
  regas: { depende: ["base"], publica: true },
  avisos: { depende: ["regas"], publica: true },
  painel: { depende: [], publica: true },
};

test("quem usa o que mudou também é atingido, em corrente", () =>
  assert.deepEqual(afetados(projetos, ["base/a.mjs"]), ["base", "regas", "avisos"]));
test("documento não atinge ninguém", () => assert.deepEqual(afetados(projetos, ["LEIA.md", "docs/a.png"]), []));
test("arquivo comum atinge todos", () => assert.equal(afetados(projetos, ["package.json"]).length, 4));
test("não sei o que mudou: todos", () => assert.equal(afetados(projetos, null).length, 4));
test("nome parecido não confunde", () => assert.equal(donoDe(projetos, "base-nova/a.mjs"), undefined));

test("as partes têm duração parecida e nenhum arquivo se perde", () => {
  const duracoes = { a: 6, b: 4, c: 4, d: 2, e: 2 };
  const partes = repartir(Object.keys(duracoes), duracoes, 6);
  assert.deepEqual(partes.map((p) => p.segundos), [6, 6, 6]);
  assert.deepEqual(partes.flatMap((p) => p.arquivos).sort(), ["a", "b", "c", "d", "e"]);
});
test("nunca passa do máximo de partes", () => {
  const muitos = Array.from({ length: 900 }, (_, i) => `t${i}`);
  assert.equal(repartir(muitos, {}, 1, 20).length, 20);
});
test("nada atingido, nada a testar nem a publicar", () => {
  const plano = planejar({ projetos, mudou: ["LEIA.md"], provas: ["base/x.test.mjs"], duracoes: {}, alvo: 4 });
  assert.deepEqual(plano, { afetados: [], testar: [], publicar: [], fluxos: false });
});
```

Rodam em milésimos de segundo. São a parte da esteira que mais muda e que mais custaria caro errar.

## Depois, os próprios fluxos

```js testes/seguranca.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { saida } from "../.github/actions/planejar/github.mjs";

const rodar = (arquivos) => spawnSync("node", ["ferramentas/rodar-parte.mjs"], {
  env: { PATH: process.env.PATH, ARQUIVOS: JSON.stringify(arquivos) }, encoding: "utf8",
});

test("nome de arquivo com comando dentro é recusado", () => {
  const nome = "painel/testes/$(touch invadido).test.mjs";
  writeFileSync(nome, "");
  try { assert.match(rodar([nome]).stderr, /inválida/); } finally { rmSync(nome); }
  assert.ok(!readdirSync(".").includes("invadido"));
});
test("caminho para fora do repositório é recusado", () => assert.equal(rodar(["../x.test.mjs"]).status, 1));

test("um valor com quebra de linha não cria outra saída", () => {
  const pasta = mkdtempSync(join(tmpdir(), "saida-"));
  process.env.GITHUB_OUTPUT = join(pasta, "s");
  saida("testar", ["a\npublicar=tudo"]);
  assert.equal(readFileSync(join(pasta, "s"), "utf8").trim().split("\n").length, 3);
  rmSync(pasta, { recursive: true });
});

const fluxos = readdirSync(".github/workflows").map((f) => [f, readFileSync(`.github/workflows/${f}`, "utf8")]);
test("toda peça de fora está presa por SHA", () => {
  for (const [nome, texto] of fluxos)
    for (const [, alvo] of texto.matchAll(/uses:\s*(\S+)/g))
      assert.match(alvo, /^[$.]\/|^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/, `${nome}: ${alvo}`);
});
test("todo fluxo começa sem permissão nenhuma", () => {
  for (const [nome, texto] of fluxos) assert.match(texto, /^permissions: \{\}$/m, nome);
});
test("quem escreve não baixa o código do repositório", () => {
  const lancar = fluxos.find(([f]) => f === "_publicar.yml")[1].split(/^ {2}lancar:$/m)[1];
  assert.match(lancar, /contents: write/);
  assert.doesNotMatch(lancar, /actions\/checkout|node |npm /);
});
test("ci-ok aceita trabalho pulado e recusa falha, cancelamento e plano que não rodou", () => {
  const passo = fluxos.find(([f]) => f === "ci.yml")[1].split(/^ {2}ci-ok:$/m)[1].match(/run: \|\n([\s\S]*?)\n {8}env:/)[1];
  const decidir = (PLANO, RESULTADOS) => spawnSync("bash", ["-e", "-c", passo], { env: { PATH: process.env.PATH, PLANO, RESULTADOS } }).status;
  assert.equal(decidir("success", "success skipped skipped"), 0);
  assert.equal(decidir("success", "success failure skipped"), 1);
  assert.equal(decidir("success", "success cancelled skipped"), 1);
  assert.equal(decidir("failure", "failure skipped skipped"), 1);
  assert.equal(decidir("skipped", "skipped skipped skipped"), 1);
});
```

O último teste merece atenção. Ele **recorta do YAML** o comando do `ci-ok` e o executa com cada combinação de resultados. Se alguém “simplificar” a condição, a falha aparece aqui, e não no dia em que um PR quebrado entrar.

```bash
npm test
```

```text
✔ nome de arquivo com comando dentro é recusado
✔ um valor com quebra de linha não cria outra saída
✔ toda peça de fora está presa por SHA
✔ todo fluxo começa sem permissão nenhuma
✔ quem escreve não baixa o código do repositório
✔ ci-ok aceita trabalho pulado e recusa falha, cancelamento e plano que não rodou
ℹ pass 15
ℹ fail 0
```

## O ensaio geral

```bash laboratorio/ensaiar.sh
#!/usr/bin/env bash
# Roda o ci.yml de verdade no seu computador, com o act, em cópias descartáveis. Não precisa de Docker.
# uso: laboratorio/ensaiar.sh
set -euo pipefail
projeto=$(git rev-parse --show-toplevel)
sala=$(mktemp -d -p "${CASA_DO_ENSAIO:-$HOME/.cache}"); trap 'rm -rf "$sala"' EXIT
export ACT_CASA=${ACT_CASA:-$HOME}

ensaiar() { # $1 = título; $2 = comando que faz a mudança
  cd "$sala"; rm -rf copia; git clone -q "$projeto" "$sala/copia"; cd "$sala/copia"
  # o act 0.2.99 ainda não conhece "$/": no ensaio, trocamos pelo caminho antigo
  sed -i 's|uses: \$/|uses: ./|' .github/workflows/ci.yml
  git config user.name Ensaio; git config user.email ensaio@hortas.example
  git commit -qam "chore: prepara o ensaio"
  local base; base=$(git rev-parse HEAD)
  bash -c "$2"; git add -A; git commit -qm "test: ensaio"
  printf '{"pull_request":{"number":1,"base":{"sha":"%s"}}}' "$base" >"$sala/evento.json"
  HOME=$ACT_CASA act pull_request -P ubuntu-latest=-self-hosted -e "$sala/evento.json" \
    --concurrent-jobs 4 --no-cache-server >"$sala/saida.txt" 2>&1 || true
  echo "== $1"
  sed 's/\x1b\[[0-9;]*m//g' "$sala/saida.txt" |
    grep -E '^\[.*(Atingidos|Job (succeeded|failed))' | sed -E 's/^\[([^]]*)\] *(\| )?/  \1: /; s/🏁 *//' | sort
}
ensaiar "um texto" 'echo "Regar cedo." >>LEIA.md'
ensaiar "o painel" 'echo "// nota" >>painel/painel.mjs'
ensaiar "o calendário" 'echo "// nota" >>pacotes/calendario/calendario.mjs'
ensaiar "o calendário, quebrado" 'sed -i "s/% 7/% 6/" pacotes/calendario/calendario.mjs'
```

O `act`, um projeto aberto, normalmente usa contêineres. Com `-self-hosted`, ele roda os passos **direto no seu computador**, e por isso só ensaie fluxos que você leu. O programa cria uma cópia do repositório, faz uma mudança e chama o `ci.yml` de verdade:

```text
== um texto
  CI/ci-ok   : Job succeeded
  CI/planejar: Atingidos: nenhum
  CI/planejar: Job succeeded
== o painel
  CI/ci-ok   : Job succeeded
  CI/planejar: Atingidos: painel
  CI/planejar: Job succeeded
  testar/Testar uma parte/1 de 1: Job succeeded
== o calendário, quebrado
  CI/planejar: Atingidos: pacotes/calendario, servicos/regas, servicos/estoque, servicos/avisos
  CI/planejar: Job succeeded
  testar-1/Testar uma parte/1 de 4: Job succeeded
  testar-2/Testar uma parte/2 de 4: Job succeeded
  testar-3/Testar uma parte/3 de 4: Job failed
  testar-4/Testar uma parte/4 de 4: Job succeeded
```

O ensaio completo levou 18 segundos. No primeiro, houve uma surpresa boa: a esteira **se reprovou**, porque um teste do plano tinha a conta errada.

## Onde o ensaio mente

| Ponto | No `act` 0.2.99 | No GitHub |
| --- | --- | --- |
| Endereço com `$/` | Não conhece, e o ensaio troca por `./` | Recomendado |
| `ci-ok` quando uma parte falha | O `act` para antes dele | Roda, por causa do `always()` |
| Permissões | Ninguém confere | Valem |
| Atestado, ambiente e aprovação | Não existem | Existem |

O `actionlint` 1.7.12 também estranha o `$/` e reclama de três linhas corretas. Conferimos os fluxos com ele depois da mesma troca. Ferramentas correm atrás do GitHub, e vale anotar a data de cada estranheza.

## Primeira semana no GitHub

- [ ] `ci-ok` marcado como verificação obrigatória da `main`
- [ ] Um PR só de texto passa sem ficar esperando
- [ ] Um PR com um teste quebrado **não** consegue entrar
- [ ] Permissão padrão do repositório em “somente leitura”
- [ ] Opção que exige SHA ligada nas configurações de Actions
- [ ] Ambiente `producao` com uma pessoa que aprova
- [ ] `gh attestation verify` conferido no primeiro pacote publicado

## Para ir além

1. **Durações que se atualizam.** Faça um fluxo semanal rodar `medir/duracoes.mjs` e abrir um pull request. Que permissões ele precisa? Só essas.
2. **Do último publicado, e não do último envio.** Troque a base do plano, na `main`, pela etiqueta da última versão de cada projeto. Isso resolve a mudança que ninguém publicou.
3. **Uma ação para outros times.** Mude `planejar` para um repositório próprio e publique versões. O que precisa deixar de ser fixo?

> [!atencao] O que ficou de fora
>
> Não há cache, porque os projetos não têm dependências para baixar: num projeto comum, ele viria logo depois do `setup-node`. Também não publicamos em servidor nenhum. A esteira termina num pacote assinado, e o que fazer com ele é assunto de [entrega](/conceitos/deploy-com-github-actions).
