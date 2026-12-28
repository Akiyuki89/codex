> [!definicao]
>
> Numa esteira, **arquitetura limpa** é separar três perguntas: **o que** fazer (as tarefas), **em que ordem** (o núcleo) e **onde** (sua máquina, o GitHub ou outro lugar). Trocar a terceira resposta não pode mexer nas duas primeiras.

> [!analogia] O xadrez por telefone
>
> Dois amigos jogam xadrez por telefone. Um deles só pensa e diz: “cavalo para f3”. Quem está do outro lado **mexe a peça**. Quem pensa não toca no tabuleiro. Dá para trocar o tabuleiro de madeira por um de vidro, e o jogo continua igual.

```animacao
xadrez-por-telefone-ci-cd
```

## Quem pode conhecer o quê

| Parte | Responde | Não pode |
| --- | --- | --- |
| `tarefas.mjs` | O que existe para fazer | Saber quando ou onde roda |
| `nucleo/` | O que vem agora? Isto mudou? | Ler arquivo, abrir processo, ver a hora |
| `rodar.mjs` | Como as peças conversam | Saber que o cache é uma pasta |
| `infra/` | Como ler, copiar e executar | Decidir ordem |
| `main.mjs` | Quem é quem | Ter regra |

## As tarefas são dados

```js esteira/tarefas.mjs
// O que a esteira faz. Só dados: nenhuma tarefa sabe quando nem onde vai rodar.
const REGIOES = ["norte", "nordeste", "leste", "sudeste", "sul"];
const tabela = (r) => `tabela:${r}`;

export const tarefas = {
  "teste:calculo": {
    comando: ["node", "--test", "pacotes/calculo/mare.test.mjs"],
    entradas: ["pacotes/calculo"],
  },
  ...Object.fromEntries(REGIOES.map((r) => [tabela(r), {
    comando: ["node", "apps/tabelas/gerar.mjs", r],
    entradas: ["apps/tabelas", "pacotes/calculo/mare.mjs", `pacotes/portos/${r}.json`],
    saidas: [`dist/tabelas/${r}.json`],
  }])),
  "teste:api": {
    comando: ["node", "--test", "apps/api/servidor.test.mjs"],
    entradas: ["apps/api"],
    depende: REGIOES.map(tabela),
  },
  site: {
    comando: ["node", "apps/site/montar.mjs"],
    entradas: ["apps/site"],
    depende: REGIOES.map(tabela),
    saidas: ["dist/site"],
  },
  pacote: {
    // Ordem, data e dono fixos: o mesmo conteúdo gera sempre os mesmos bytes.
    comando: ["sh", "-c", "tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner -c apps/api/servidor.mjs dist | gzip -n > pacote.tgz"],
    entradas: ["apps/api/servidor.mjs"],
    depende: ["site", ...REGIOES.map(tabela), "teste:calculo", "teste:api"],
    saidas: ["pacote.tgz"],
  },
};
```

Quatro campos bastam:

- **`entradas`**: os arquivos que a tarefa lê. É uma promessa, e a esteira vai **cobrar**.
- **`depende`**: de quem ela precisa antes.
- **`saidas`**: o que ela entrega. Um teste não entrega arquivo: entrega um “passou”.
- **`comando`**: o que rodar, sem nenhuma opção secreta da máquina.

As cinco tabelas saem de um laço. Dividimos por região para que uma mudança no Sul não obrigue a recalcular o Norte.

```ramos
pacote
teste:calculo
teste:api, que espera as 5 tabelas
site, que espera as 5 tabelas
```

## O núcleo

```js esteira/nucleo/plano.mjs
// Decide a ordem. Não roda nada, não lê arquivo, não olha o relógio.
export function planejar(tarefas, alvo) {
  const plano = new Map(), caminho = [];
  const visitar = (nome) => {
    if (caminho.includes(nome)) throw new Error(`Dependência em círculo: ${[...caminho, nome].join(" → ")}`);
    if (plano.has(nome)) return;
    if (!tarefas[nome]) throw new Error(`Tarefa desconhecida: ${nome}`);
    caminho.push(nome);
    for (const d of tarefas[nome].depende ?? []) visitar(d);
    caminho.pop();
    plano.set(nome, { nome, depende: [], entradas: [], saidas: [], ...tarefas[nome] });
  };
  visitar(alvo);
  return plano; // o Map já fica na ordem em que dá para executar
}

// Quanto trabalho ainda existe depois de cada tarefa. Quem tem mais pela frente vai primeiro.
export function urgencias(plano, duracoes = {}) {
  const urgencia = new Map();
  for (const t of [...plano.values()].reverse()) {
    const depois = [...plano.values()].filter((o) => o.depende.includes(t.nome)).map((o) => urgencia.get(o.nome));
    urgencia.set(t.nome, (duracoes[t.nome] ?? 1) + Math.max(0, ...depois));
  }
  return urgencia;
}

export function prontas(plano, estado, urgencia) {
  return [...plano.values()]
    .filter((t) => !estado.has(t.nome) && t.depende.every((d) => estado.get(d) === "ok"))
    .sort((a, b) => urgencia.get(b.nome) - urgencia.get(a.nome))
    .map((t) => t.nome);
}
```

`planejar` anda pelas dependências e devolve só o que o alvo precisa. Pediu `teste:calculo`? O plano tem uma tarefa. Se alguém criar um círculo, o erro mostra o caminho inteiro:

```text
Dependência em círculo: a → b → a
```

## A montagem

```js esteira/main.mjs
// uso: node esteira/main.mjs [alvo]
// VAGAS=1 roda uma tarefa por vez; CACHE=/pasta troca o cache; SAIDA=/pasta copia o resultado
import { cpSync } from "node:fs";
import { resolve } from "node:path";
import { arquivosDaPasta } from "./infra/arquivos.mjs";
import { cacheEmPasta } from "./infra/cache.mjs";
import { oficinaEmPasta } from "./infra/oficina.mjs";
import { rodar } from "./rodar.mjs";
import { tarefas } from "./tarefas.mjs";

const raiz = resolve(import.meta.dirname, "..");
const inicio = performance.now();
const { ok, produziu } = await rodar({
  tarefas,
  alvo: process.argv[2] ?? "pacote",
  vagas: Number(process.env.VAGAS ?? 4),
  arquivos: arquivosDaPasta(raiz),
  cache: cacheEmPasta(process.env.CACHE ?? `${raiz}/.cache-esteira`),
  oficina: oficinaEmPasta(raiz),
  maquina: `${process.platform}-${process.arch}-node${process.versions.node}`,
  avisar: ({ nome, resultado, ms, texto }) => {
    console.log(`${resultado.padEnd(7)} ${nome.padEnd(18)} ${ms ? `${ms} ms` : ""}`);
    if (texto) console.log(texto.trimEnd().replace(/^/gm, "    "));
  },
});
console.log(`${ok ? "Pronto" : "Falhou"} em ${((performance.now() - inicio) / 1000).toFixed(1)} s`);
if (ok && process.env.SAIDA) cpSync(produziu.pasta, process.env.SAIDA, { recursive: true });
process.exitCode = ok ? 0 : 1;
```

Aqui moram os nomes concretos. Quer guardar o cache num servidor da empresa? Escreva outra peça com `buscar`, `guardar` e `duracoes`, e troque **uma linha**.

> [!nao] A esteira escrita dentro do YAML
>
> É como quase toda esteira começa: 300 linhas de comandos no arquivo do fornecedor. Só dá para testar enviando um commit e esperando. E, no dia em que o serviço sai do ar, ninguém consegue publicar da própria máquina.

> [!atencao] Não escreva a sua para produção
>
> Para um projeto de verdade, Turborepo, Nx, Bazel e outros fazem o que está aqui, com anos de casos estranhos resolvidos. Escrevemos uma para você saber **o que cobrar** deles e o que significa cada opção.
