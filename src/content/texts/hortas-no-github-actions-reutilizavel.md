> [!definicao]
>
> Um **fluxo reutilizável** é um fluxo que outro chama, como uma função. Com uma matriz do lado de fora, a mesma receita roda **uma vez por parte**, cada uma na sua máquina.

> [!analogia] O balde de fazer castelo
>
> A criança tem um balde só. Enche de areia molhada, vira, e sai uma torre. Muda a areia, e sai outra torre **do mesmo formato**. O balde não sabe se o castelo terá duas torres ou vinte. Quem sabe é a criança.

```animacao
balde-de-castelo-gha
```

## A receita

```yaml .github/workflows/_testar.yml
name: Testar uma parte
on:
  workflow_call:
    inputs:
      nome:
        description: Como a parte aparece na tela
        type: string
        required: true
      arquivos:
        description: Lista de testes, em JSON
        type: string
        required: true

permissions: {}

jobs:
  testes:
    name: ${{ inputs.nome }}
    runs-on: ubuntu-latest
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: 24
          package-manager-cache: false
      - run: node ferramentas/rodar-parte.mjs
        env:
          ARQUIVOS: ${{ inputs.arquivos }}
```

Três detalhes:

- **`permissions` aparece de novo.** O chamado nunca pode mais do que quem chamou. Aqui ele também declara, para ser seguro sozinho.
- **`timeout-minutes: 10`.** O padrão do GitHub é de **seis horas**. Um teste travado queimaria seis horas pagas.
- **`package-manager-cache: false`.** Não há pacotes para guardar, então não há motivo para abrir um cache que outra execução pode alterar.

## A lista atravessa como texto

As entradas de um fluxo chamado são texto, número ou verdadeiro e falso. Não existe entrada do tipo lista. Então ela vira JSON na saída e volta a ser lista do outro lado:

**O caminho da lista**

```fluxo
plano.mjs monta as partes
A saída testar leva o JSON
fromJSON abre a matriz, uma máquina por parte
toJSON transforma os arquivos da parte em texto
A variável ARQUIVOS chega ao programa
```

## Quem recebe desconfia

```js ferramentas/rodar-parte.mjs
// Recebe os arquivos por variável, nunca colados num comando: o nome de um arquivo pode vir de um estranho.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

const arquivos = JSON.parse(process.env.ARQUIVOS);
const estranho = arquivos.find((a) => !/^[\w./-]+\.test\.mjs$/.test(a) || a.includes("..") || !existsSync(a));
if (!arquivos.length || estranho) {
  console.error(`Lista de testes inválida: ${JSON.stringify(estranho ?? arquivos)}`);
  process.exit(1);
}
process.exit(spawnSync(process.execPath, ["--test", "--test-concurrency=2", ...arquivos], { stdio: "inherit" }).status ?? 1);
```

Num pull request de fora, **o nome de um arquivo é escrito por um estranho**. Imagine um teste chamado `$(apagar tudo).test.mjs`. Se o YAML colasse a lista dentro do `run`, o terminal obedeceria.

São duas barreiras. O valor chega por `env`, e o terminal não o interpreta. E `spawnSync` recebe uma **lista**, sem passar por terminal nenhum. A conferência do nome é a terceira, para o dia em que alguém mudar as outras duas.

## Pulado, falhou, cancelado

| Resultado | O que houve | `ci-ok` diz |
| --- | --- | --- |
| `success` | Passou | Sim |
| `skipped` | Não era preciso | Sim |
| `failure` | Quebrou | Não |
| `cancelled` | Alguém ou o tempo parou | Não |

Um cancelado **não** é um pulado. Se a máquina estourou os dez minutos, ninguém sabe se o teste passaria.

> [!nao] `if: success()` no job final
>
> É o padrão quando você não escreve nada, e faz o `ci-ok` ser pulado quando algo falha. Marcado como obrigatório, ele aparece pulado, e o botão de merge **acende**. Teste isso no seu repositório com uma falha de propósito.

> [!atencao] Ação composta ou fluxo?
>
> A ação composta reaproveita **passos** dentro de um *job*. O fluxo reutilizável reaproveita o *job* inteiro, com máquina, permissão e prazo. Como cada parte precisa da própria máquina, aqui só o fluxo serve.
