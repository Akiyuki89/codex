> [!definicao]
>
> O **cache por conteúdo** guarda o resultado de uma tarefa com um nome calculado a partir das **entradas**. Mesmas entradas, mesmo nome, resultado pronto. Mudou uma letra, muda o nome.

> [!analogia] O alfaiate e as medidas
>
> O alfaiate guarda o molde da sua calça com uma etiqueta: cintura, quadril, comprimento. Você volta com as mesmas medidas? Ele nem pega a fita: a calça **já está pronta**. Mas, se a etiqueta esqueceu a cintura, um dia ele entrega uma calça que não fecha, com toda a confiança.

```animacao
alfaiate-e-medidas-ci-cd
```

## O nome do resultado

```js esteira/nucleo/chave.mjs
import { createHash } from "node:crypto";

const resumo = (texto) => createHash("sha256").update(texto).digest("hex");

// Tudo o que pode mudar o resultado entra aqui. O que ficar de fora vira um cache mentiroso.
export function chaveDaTarefa({ tarefa, arquivos, heranca, maquina }) {
  return resumo(JSON.stringify([
    "v1", // mude para descartar o cache inteiro
    maquina,
    tarefa.comando,
    tarefa.saidas,
    [...arquivos].sort(([a], [b]) => (a < b ? -1 : 1)),
    heranca, // o resumo do que as dependências PRODUZIRAM, e não do código delas
  ]));
}
```

| Entra na chave | O que aconteceria sem ele |
| --- | --- |
| Conteúdo de cada entrada | Mudou o código, veio o resultado velho |
| O comando | Trocou a opção, e nada aconteceu |
| Versão do Node e sistema | Passa aqui, quebra lá |
| Resultado das dependências | O site ficaria com a tabela antiga |

Repare: usamos o **conteúdo**, e nunca a data do arquivo. Um `git clone` põe a data de hoje em tudo.

## A peça que segura a mentira

Esquecer uma entrada é o defeito clássico. A tarefa lê um arquivo que ninguém declarou. O arquivo muda, a chave não, e a esteira responde **“passou”** com o resultado de ontem.

A saída é não deixar a tarefa enxergar o que não declarou:

```js esteira/infra/oficina.mjs
import { spawn } from "node:child_process";
import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Cada tarefa trabalha numa pasta vazia, só com o que declarou. Esqueceu de declarar? Falha na hora.
export function oficinaEmPasta(raiz, { limiteMs = 120_000 } = {}) {
  return {
    async executar(tarefa, herancas) {
      const pasta = await mkdtemp(join(tmpdir(), "oficina-"));
      for (const e of tarefa.entradas) await cp(join(raiz, e), join(pasta, e), { recursive: true });
      for (const h of herancas) await cp(h, pasta, { recursive: true });
      const inicio = performance.now();
      const { codigo, texto } = await new Promise((pronto) => {
        const [programa, ...resto] = tarefa.comando;
        const processo = spawn(programa, resto, {
          cwd: pasta,
          env: { PATH: process.env.PATH, HOME: pasta, LANG: "C.UTF-8", TZ: "UTC" }, // nada da máquina de quem roda
          signal: AbortSignal.timeout(limiteMs),
        });
        let texto = "";
        processo.stdout.on("data", (d) => (texto += d));
        processo.stderr.on("data", (d) => (texto += d));
        processo.on("error", (e) => pronto({ codigo: 1, texto: `${texto}\n${e.message}` }));
        processo.on("close", (codigo) => pronto({ codigo: codigo ?? 1, texto }));
      });
      return { codigo, texto, pasta, ms: Math.round(performance.now() - inicio) };
    },
    limpar: (pasta) => rm(pasta, { recursive: true, force: true }),
  };
}
```

Cada tarefa ganha uma pasta vazia, com cópias **só do declarado**. Esqueceu `pacotes/calculo`? Ela falha agora, na sua frente, com “arquivo não encontrado”. O ambiente também é limpo: a tarefa não vê as variáveis da sua máquina, e o fuso é sempre UTC.

## Ler e resumir

```js esteira/infra/arquivos.mjs
import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

export async function listar(raiz, caminho) {
  if ((await stat(join(raiz, caminho))).isFile()) return [caminho];
  const nomes = await readdir(join(raiz, caminho), { recursive: true, withFileTypes: true });
  return nomes.filter((n) => n.isFile()).map((n) => join(n.parentPath, n.name).slice(raiz.length + 1));
}

export function arquivosDaPasta(raiz) {
  const vistos = new Map(); // o mesmo arquivo serve a várias tarefas: lê uma vez só
  const resumo = (arquivo) => {
    if (!vistos.has(arquivo)) vistos.set(arquivo, readFile(join(raiz, arquivo))
      .then((bytes) => createHash("sha256").update(bytes).digest("hex")));
    return vistos.get(arquivo);
  };
  return {
    async resumir(caminhos) {
      const todos = (await Promise.all(caminhos.map((c) => listar(raiz, c)))).flat();
      return Promise.all(todos.map(async (a) => [a, await resumo(a)]));
    },
  };
}
```

## Guardar sem quebrar

```js esteira/infra/cache.mjs
import { cp, mkdir, readFile, readdir, rename, rm, utimes, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { arquivosDaPasta } from "./arquivos.mjs";

export function cacheEmPasta(raiz) {
  const ler = async (chave) => {
    try { return { ...JSON.parse(await readFile(join(raiz, chave, "registro.json"), "utf8")), pasta: join(raiz, chave, "saidas") }; }
    catch { return null; }
  };
  return {
    async buscar(chave) {
      const achado = await ler(chave);
      if (achado) await utimes(join(raiz, chave), new Date(), new Date()); // marca o uso, para a limpeza por idade
      return achado;
    },
    async guardar(chave, { nome, ms, pasta, saidas }) {
      // Monta ao lado e troca o nome no fim: ninguém enxerga um resultado pela metade.
      const rascunho = join(raiz, `rascunho-${randomUUID()}`);
      await mkdir(join(rascunho, "saidas"), { recursive: true });
      for (const s of saidas) await cp(join(pasta, s), join(rascunho, "saidas", s), { recursive: true });
      const conteudo = await arquivosDaPasta(join(rascunho, "saidas")).resumir(["."]);
      const resumo = createHash("sha256").update(JSON.stringify(conteudo.sort())).digest("hex");
      await writeFile(join(rascunho, "registro.json"), JSON.stringify({ nome, ms, resumo }));
      await rename(rascunho, join(raiz, chave)).catch(() => rm(rascunho, { recursive: true })); // outro chegou antes
      return ler(chave);
    },
    async duracoes() {
      const registros = await Promise.all((await readdir(raiz).catch(() => [])).map(ler));
      return Object.fromEntries(registros.filter(Boolean).map((r) => [r.nome, r.ms]));
    },
  };
}
```

`guardar` monta tudo numa pasta de rascunho e só no fim troca o nome. Trocar o nome é uma operação única: outro processo vê **nada** ou vê **tudo**. Falhas não são guardadas, porque uma falha pode ter sido a rede.

## O corte antecipado

O campo `heranca` esconde a melhor economia. Ele leva o resumo do que as dependências **produziram**, e não do código delas.

Acrescentamos um comentário em `mare.mjs`. O arquivo mudou, então as tabelas e o teste do cálculo são refeitos. Só que as tabelas saem **idênticas**:

```text
feito   tabela:sudeste     902 ms
feito   teste:calculo      626 ms
feito   tabela:sul         793 ms
cache   teste:api
cache   site
cache   pacote
```

Site e pacote nem perceberam. O trabalho parou onde a mudança deixou de importar.

> [!nao] Limpar o cache quando algo parece estranho
>
> Resolve hoje e esconde a causa. Se apagar o cache muda o resultado, falta alguma coisa na chave. Descubra o quê, porque amanhã ninguém vai desconfiar.

> [!atencao] O que a oficina não segura
>
> Uma tarefa ainda pode ler um caminho completo, como `/etc/algo`, ou baixar da internet. E a versão do `tar` não está na chave. Ferramentas como o Bazel fecham essas portas com isolamento do sistema operacional. No nosso caso, a pasta vazia pega o erro que acontece toda semana.
