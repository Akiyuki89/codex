> [!definicao]
>
> Numa esteira, **arquitetura limpa** é deixar no YAML só o que é do GitHub: gatilho, ordem, máquina e permissão. O que é do **seu time**, como “quem foi atingido?”, vai para código comum, com testes comuns.

> [!analogia] O interruptor e a fiação
>
> Você aperta o interruptor e a luz acende. Ninguém espera encontrar a **fiação** dentro da tecla. Se ela estivesse ali, trocar a cor da tecla daria choque. O YAML é a tecla: mostra onde apertar. A fiação fica na parede, num desenho que o eletricista consegue testar.

```animacao
interruptor-e-fiacao-gha
```

## Quem pode conhecer o quê

| Peça | Responde | Não pode |
| --- | --- | --- |
| `ci.yml` | Quando, em que ordem, com que permissão? | Calcular nada |
| `planejar/plano.mjs` | O que testar e publicar? | Saber que o GitHub existe |
| `planejar/git.mjs` | O que mudou? | Decidir |
| `planejar/github.mjs` | De onde vem o evento, para onde vai a resposta? | Decidir |
| `_testar.yml` | Como testar **uma** parte? | Saber quantas partes há |
| `_publicar.yml` | Como publicar **um** projeto? | Saber por que foi chamado |

## A ordem das coisas

```yaml .github/workflows/ci.yml
name: CI
on:
  pull_request:
  merge_group:
  push:
    branches: [main]
  workflow_dispatch: # testa e publica tudo de novo, à mão

permissions: {}

concurrency:
  group: ci-${{ github.event_name }}-${{ github.event_name == 'push' && github.run_id || github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  planejar:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    outputs:
      testar: ${{ steps.plano.outputs.testar }}
      publicar: ${{ steps.plano.outputs.publicar }}
      fluxos: ${{ steps.plano.outputs.fluxos }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          filter: blob:none
          persist-credentials: false
      - run: node --test testes/*.test.mjs
      - id: plano
        uses: $/.github/actions/planejar

  testar:
    needs: planejar
    if: needs.planejar.outputs.testar != '[]'
    strategy:
      fail-fast: false
      matrix:
        parte: ${{ fromJSON(needs.planejar.outputs.testar) }}
    permissions:
      contents: read
    uses: $/.github/workflows/_testar.yml
    with:
      nome: ${{ matrix.parte.nome }}
      arquivos: ${{ toJSON(matrix.parte.arquivos) }}

  fluxos:
    needs: planejar
    if: needs.planejar.outputs.fluxos == 'true'
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: zizmorcore/zizmor-action@1b4550e929643b8b26a62303c6bd64814271a4f1 # v0.9.2
        with:
          version: 1.33.1
          advanced-security: false

  ci-ok:
    if: always()
    needs: [planejar, testar, fluxos]
    runs-on: ubuntu-latest
    timeout-minutes: 2
    steps:
      - run: |
          echo "$RESULTADOS"
          test "$PLANO" = success && ! grep -Eq 'failure|cancelled' <<<"$RESULTADOS"
        env:
          PLANO: ${{ needs.planejar.result }}
          RESULTADOS: ${{ join(needs.*.result, ' ') }}

  publicar:
    needs: [planejar, ci-ok]
    if: >-
      contains(fromJSON('["push", "workflow_dispatch"]'), github.event_name)
      && github.ref == 'refs/heads/main' && needs.planejar.outputs.publicar != '[]'
    strategy:
      fail-fast: false
      matrix:
        projeto: ${{ fromJSON(needs.planejar.outputs.publicar) }}
    permissions:
      contents: write
      id-token: write
      attestations: write
    uses: $/.github/workflows/_publicar.yml
    with:
      projeto: ${{ matrix.projeto }}
```

Leia de cima para baixo, como uma conversa:

**Uma mudança no pull request**

```fluxo
planejar: quem foi atingido e em quantas partes
testar: uma máquina por parte, todas juntas
fluxos: se mexeram em .github, um inspetor lê os arquivos
ci-ok: tudo certo?
publicar: só na main, só os atingidos
```

## Quatro linhas que evitam dor de cabeça

- **`permissions: {}`** no topo tira todo o poder. Cada *job* pede o seu, e só ele recebe.
- **`concurrency`** agrupa por pull request e cancela a volta velha quando chega commit novo. Na `main`, o grupo leva o número da execução, então ninguém cancela ninguém: cada mudança ali precisa ser testada **e** publicada.
- **`fail-fast: false`** deixa as outras partes terminarem. Você descobre todos os defeitos de uma vez.
- **`merge_group`** faz o mesmo fluxo responder à [fila de merge](/conceitos/fila-de-merge).

## A resposta única

`ci-ok` é a única verificação que você marca como obrigatória. As partes da matriz mudam de nome e de quantidade a cada mudança. Seria impossível exigir “3 de 4” quando às vezes só existe “1 de 1”.

Ele roda com `if: always()`. Sem isso, se um *job* anterior falhasse, o `ci-ok` seria **pulado**, e o GitHub trata uma verificação pulada como aprovada. O portão abriria justamente no dia do incêndio.

E ele confere o plano à parte. Se o `planejar` quebrar, todo o resto é pulado, e não sobra nenhuma falha à vista para contar.

## O endereço com cifrão
`$/.github/actions/planejar` quer dizer “deste mesmo repositório, **neste mesmo commit**”. O GitHub criou essa escrita em julho de 2026 e passou a recomendá-la. Numa **ação**, a antiga, com `./`, lê o que estiver na pasta de trabalho naquele instante, e um passo anterior pode ter trocado o arquivo. Num **fluxo reutilizável**, como `_testar.yml`, as duas levam ao mesmo commit, e usamos o cifrão só para escrever tudo de um jeito.

A escrita nova pede o *runner* 2.336 ou mais novo. As máquinas do GitHub já o têm; se você usa [máquina própria](/conceitos/self-hosted-runners), confira.

> [!nao] Um fluxo por projeto, copiado e colado
>
> Seis arquivos quase iguais viram seis arquivos diferentes em um mês. O conserto de segurança entra em quatro. Uma peça que recebe o projeto como entrada é consertada uma vez.

> [!atencao] O que sobra no YAML ainda precisa de olho
>
> `if`, `needs` e `permissions` não têm teste automático no GitHub. Por isso o projeto lê os próprios fluxos num teste e [ensaia tudo localmente](/conceitos/hortas-no-github-actions-testes-e-entrega).
