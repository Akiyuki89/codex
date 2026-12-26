> [!definicao]
>
> Há dois jeitos de observar um pipeline: **de dentro**, medindo comandos durante a execução, e **de fora**, ouvindo os eventos que a plataforma envia.

> [!analogia] Relógio no pulso ou câmera na pista
>
> O **relógio no pulso** do corredor mede cada passada, mas ele precisa usá-lo. A **câmera na pista** filma todo mundo sem pedir nada, só que não vê o batimento cardíaco.

## De dentro, com otel-cli

```yaml .github/workflows/ci.yml
name: ci
on:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  testes:
    runs-on: ubuntu-latest
    env:
      OTEL_EXPORTER_OTLP_ENDPOINT: ${{ secrets.OTLP_ENDPOINT }}
      OTEL_EXPORTER_OTLP_HEADERS: ${{ secrets.OTLP_HEADERS }}
      OTEL_EXPORTER_OTLP_PROTOCOL: http/protobuf
      OTEL_SERVICE_NAME: ci-loja
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - name: Instalar o otel-cli
        env:
          VERSAO: 0.4.5
        run: |
          curl -fsSL "https://github.com/equinix-labs/otel-cli/releases/download/v${VERSAO}/otel-cli_${VERSAO}_linux_amd64.tar.gz" \
            | tar -xz -C "$RUNNER_TEMP" otel-cli
          echo "$RUNNER_TEMP" >> "$GITHUB_PATH"
      - run: otel-cli exec --name "npm ci" -- npm ci
      - run: otel-cli exec --name "npm test" -- npm test
```

Cada `run` aqui vira um trace separado. Para uma árvore só, junte os comandos em um script e use o `otel-cli` por fora, como em [Traces no pipeline](/conceitos/traces-no-pipeline).

## De fora, com o Collector

O receiver `github` da distribuição contrib recebe os **webhooks** de `workflow_run` e `workflow_job`. Com eles, monta o trace de cada execução.

| | De dentro | De fora |
| --- | --- | --- |
| Muda o workflow | Sim | Não |
| Vê o tempo na fila | Não | Sim |
| Vê dentro do comando | Sim | Não |
| Precisa de endereço público | Não | Sim, para o webhook |

## No GitLab CI

A ideia é a mesma, e muda só o arquivo:

```yaml .gitlab-ci.yml
testes:
  image: node:24
  variables:
    OTEL_SERVICE_NAME: ci-loja
  script:
    - otel-cli exec --name "npm ci" -- npm ci
    - otel-cli exec --name "npm test" -- npm test
```

> [!atencao] Pull request de fork não tem segredos
>
> Nesse caso, as variáveis chegam vazias. Garanta que o teste rode mesmo sem telemetria, e nunca troque o gatilho para “dar um jeito”: veja [pull_request_target](/conceitos/pull-request-target).
