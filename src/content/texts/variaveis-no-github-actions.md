> [!definicao]
>
> Há três lugares para guardar valores: **`env`**, no próprio arquivo; **`vars`**, nas configurações do GitHub; e **`secrets`**, para o que não pode ser lido.

> [!analogia] Três tipos de recado
>
> `env` é o **bilhete na receita**. `vars` é o **quadro de avisos** da cozinha, que o gerente muda sem reescrever a receita. `secrets` é o **cofre**.

## Escopo: o mais perto vence

```yaml
name: escopos
on: push
permissions: {}
env:
  NIVEL: workflow

jobs:
  mostrar:
    runs-on: ubuntu-latest
    env:
      NIVEL: job
    steps:
      - run: echo "$NIVEL" # job
      - env:
          NIVEL: step
        run: echo "$NIVEL" # step
```

## vars: configuração fora do código

```bash
gh variable set URL_DA_API --body "https://api.exemplo.com"
gh variable set URL_DA_API --env producao --body "https://api.loja.com"
```

```yaml
steps:
  - env:
      URL_DA_API: ${{ vars.URL_DA_API }}
    run: curl -fsS "$URL_DA_API/saude"
```

O mesmo arquivo serve para homologação e produção. Quem muda é o **environment** do job.

## Qual usar

| Valor | Lugar |
| --- | --- |
| `NODE_ENV=test` | `env` |
| Endereço da API, região, nome do bucket | `vars` |
| Senha, token, chave | `secrets` |
| Calculado durante a execução | `GITHUB_ENV` ou output |

> [!nao] Guardar senha em vars
>
> O valor de `vars` aparece **em texto puro** no log e na tela de configurações.

## As que já existem

| Variável | Conteúdo |
| --- | --- |
| `GITHUB_SHA` | O commit |
| `GITHUB_REF_NAME` | Branch ou tag |
| `GITHUB_REPOSITORY` | `dono/repositorio` |
| `GITHUB_RUN_ID` | O número da execução |
| `RUNNER_TEMP` | Pasta temporária, limpa a cada job |
