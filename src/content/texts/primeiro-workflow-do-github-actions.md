> [!definicao]
>
> Em cinco minutos, você terá uma máquina na nuvem rodando um comando seu a cada `push`.

## 1. Crie o arquivo

```bash
mkdir -p .github/workflows
```

```yaml .github/workflows/ola.yml
name: Olá

on:
  push:
  workflow_dispatch:

permissions: {}

jobs:
  saudar:
    runs-on: ubuntu-latest
    steps:
      - name: Dizer oi
        run: echo "Olá, eu sou uma máquina nova"

      - name: Mostrar onde estou
        run: |
          echo "Repositório: $GITHUB_REPOSITORY"
          echo "Branch: $GITHUB_REF_NAME"
          echo "Evento: $GITHUB_EVENT_NAME"
          uname -a
```

`permissions: {}` significa **nenhuma permissão**. Este workflow não precisa de nada.

## 2. Envie

```bash
git add .github/workflows/ola.yml
git commit -m "Meu primeiro workflow"
git push
```

## 3. Veja acontecer

```fluxo
Aba Actions do repositório
Escolha o workflow
Clique na execução
Clique no job
Abra cada passo
```

Pelo terminal, com o [GitHub CLI](https://cli.github.com):

```bash
gh run list --limit 5
gh run watch
gh run view --log-failed
```

## O que as cores dizem

| Sinal | Significado |
| --- | --- |
| Amarelo girando | Em execução |
| ✓ verde | Todos os passos terminaram com código 0 |
| ✗ vermelho | Algum comando devolveu outro código |
| Cinza | Pulado ou cancelado |

> [!sim] Um passo falha quando o comando falha
>
> O GitHub olha só o **código de saída**. Zero é sucesso, e qualquer outro número é falha. Por isso, um teste que imprime “ERRO” mas sai com zero fica verde.

> [!atencao] Não apareceu nada?
>
> Confira: o arquivo está em `.github/workflows`? A extensão é `.yml`? Para `workflow_dispatch` e `schedule`, ele precisa estar na **branch padrão**.
