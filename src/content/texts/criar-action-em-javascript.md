> [!definicao]
>
> Uma **action em JavaScript** é um programa Node que o runner executa. Ela lê entradas, trabalha e devolve saídas.

> [!analogia] Do bilhete ao robô de cozinha
>
> A action composta é uma lista de tarefas. A action em JavaScript é um **aparelho**: tem lógica, trata erro e funciona igual em qualquer cozinha.

## Os três arquivos

```yaml action.yml
name: Validar título do PR
description: Confere se o título segue o padrão do time
inputs:
  tipos:
    description: Tipos aceitos, separados por vírgula
    default: feat,fix,docs,chore
outputs:
  tipo:
    description: O tipo encontrado
runs:
  using: node24
  main: dist/index.js
```

```js src/index.js
import * as core from "@actions/core";
import * as github from "@actions/github";

try {
  const tipos = core.getInput("tipos").split(",").map((t) => t.trim());
  const titulo = github.context.payload.pull_request?.title ?? "";
  const tipo = titulo.match(/^(\w+)(\(.+\))?!?: .+/)?.[1];

  if (!tipo || !tipos.includes(tipo)) {
    core.setFailed(`Título fora do padrão. Use um destes: ${tipos.join(", ")}`);
  } else {
    core.setOutput("tipo", tipo);
    core.info(`Tipo encontrado: ${tipo}`);
  }
} catch (erro) {
  core.setFailed(erro instanceof Error ? erro.message : String(erro));
}
```

```yaml Usando
- uses: loja/validar-titulo@v1
  with:
    tipos: feat,fix
```

Aqui o título é lido **pelo programa**, e não montado em um comando. Por isso, não há [injeção de script](/conceitos/injecao-de-script).

## Empacotar

O runner **não** instala dependências. Junte tudo em um arquivo e envie ao repositório:

```bash
npx esbuild src/index.js --bundle --platform=node --target=node24 \
  --format=cjs --outfile=dist/index.js
git add dist/index.js
```

> [!atencao] O dist precisa acompanhar o código
>
> É fácil mudar `src` e esquecer de gerar de novo. Coloque no CI um passo que gera e falha se houver diferença: `git diff --exit-code dist`.

## Os três tipos de action

| Tipo | Escolha quando |
| --- | --- |
| Composta | São só comandos em sequência |
| JavaScript | Há lógica ou API, em qualquer sistema |
| Docker | Precisa de ferramentas próprias. Só roda em Linux e demora mais para iniciar |
