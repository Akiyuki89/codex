> [!definicao]
>
> Consulta rápida, para copiar e adaptar. Cada tema tem o próprio artigo.

## Modelo para começar

```yaml .github/workflows/ci.yml
name: CI
on:
  push:
    branches: [main]
  pull_request:
permissions:
  contents: read
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
jobs:
  testes:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7
        with:
          persist-credentials: false
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm test
```

## Gatilhos

| Quero rodar | `on` |
| --- | --- |
| Em PRs | `pull_request` |
| Quando chega na main | `push: branches: [main]` |
| Quando sai uma versão | `push: tags: ["v*"]` |
| Com um botão | `workflow_dispatch` |
| Todo dia às 6h17 | `schedule: - cron: "17 6 * * *"` |
| Quando outro chama | `workflow_call` |

## Passar dados

| De | Para | Como |
| --- | --- | --- |
| Passo | Próximo passo | `echo "X=1" >> "$GITHUB_ENV"` |
| Passo com `id: a` | Outro passo | `echo "x=1" >> "$GITHUB_OUTPUT"` e `steps.a.outputs.x` |
| Job `a` | Outro job | `outputs` no job e `needs.a.outputs.x` |
| Job | Outro job, arquivos | `upload-artifact` e `download-artifact` |
| Execução | Próxima execução | `actions/cache` |

## Condições

| Escrevo | Roda |
| --- | --- |
| `if: github.ref == 'refs/heads/main'` | Só na main |
| `if: failure()` | Só se algo falhou |
| `if: ${{ !cancelled() }}` | Mesmo com falha |
| `if: github.event.pull_request.draft == false` | Só PR pronto |
| `if: contains(needs.*.result, 'failure')` | Se algum job anterior falhou |

## Permissões

| Vou | Preciso |
| --- | --- |
| Baixar código | `contents: read` |
| Criar release ou tag | `contents: write` |
| Comentar em PR | `pull-requests: write` |
| Publicar imagem no GHCR | `packages: write` |
| Entrar na nuvem com OIDC | `id-token: write` |

## Comandos

```bash
gh workflow list                       # workflows do repositório
gh workflow run ci.yml -f chave=valor  # disparar
gh run list --workflow ci.yml          # execuções
gh run watch                           # acompanhar
gh run view --log-failed               # só o erro
gh run rerun ID --failed               # repetir o que falhou
gh run cancel ID                       # cancelar
gh run download ID                     # baixar artefatos
gh secret set NOME --env producao      # segredo do ambiente
gh variable set NOME --body valor      # variável
gh cache list                          # caches guardados
gh cache delete --all                  # limpar caches
```

## Limites

| Item | Limite |
| --- | --- |
| Duração de um job | 6 horas |
| Jobs em uma matrix | 256 |
| Espera por aprovação | 30 dias |
| Cache sem uso | 7 dias |
| Cache incluído por repositório | 10 GB |
| Intervalo mínimo do cron | 5 minutos |

## Lista de segurança

- [ ] `permissions` no topo, com o mínimo
- [ ] Actions travadas por SHA ou lockfile, com Dependabot ligado
- [ ] Nada de `${{ github.event… }}` dentro de `run`
- [ ] OIDC no lugar de chave fixa da nuvem
- [ ] Segredos de produção em um environment restrito à `main`
- [ ] Nenhum `pull_request_target` que baixe o código do PR
- [ ] Nenhum runner próprio em repositório público
- [ ] `timeout-minutes` em todos os jobs
