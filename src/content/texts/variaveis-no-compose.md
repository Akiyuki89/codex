```animacao
env-no-compose
```

- **`.env`:** o Compose lê para trocar os `${...}` **do YAML**.
- **`environment`:** as variáveis que o container recebe.
- **`env_file`:** um arquivo inteiro de variáveis para o container.

```text .env
TAG=1.4.0
DB_PASSWORD=dev
```

```yaml compose.yaml
services:
  api:
    image: ghcr.io/minha-org/api:${TAG:-latest}
    env_file: [.env.api]
    environment:
      DB_PASSWORD: ${DB_PASSWORD:?defina DB_PASSWORD no .env}
      LOG_LEVEL: info
```

> [!atencao] "Está no `.env`, mas o container não vê"
>
> É o esperado. Ter `STRIPE_KEY` no `.env` não a coloca no container. Escreva em `environment` ou use `env_file`.

## Valor padrão e obrigatório

| Escrita | Resultado |
| --- | --- |
| `${TAG}` | O valor. Vazio, com aviso, se faltar |
| `${TAG:-dev}` | `dev`, se faltar |
| `${TAG:?mensagem}` | Não sobe, e mostra a mensagem |
| `$$HOME` | Um `$` de verdade, sem trocar |

## Quem vence

```fluxo
docker compose run -e
environment
env_file
ENV do Dockerfile
```

O de cima vence. E, dentro dos `${...}`, uma variável do **seu terminal** vence o `.env`.

> [!sim] Versione o exemplo
>
> Um `.env.example` com os nomes e valores falsos vai para o Git. O `.env` de verdade fica no `.gitignore`.
