```bash
git clone git@github.com:minha-org/loja.git && cd loja
cp .env.example .env
docker compose up --watch
```

Se precisar de mais do que isso, o README está pedindo ajuda.

## Dois estilos

> [!sim] Só a infraestrutura no Docker
>
> Banco, cache e e-mail falso em containers. O código roda na sua máquina, com `npm run dev`. É o mais rápido e o mais simples de depurar.

> [!sim] Tudo no Docker
>
> O código também. Vale quando a linguagem é difícil de instalar ou quando o ambiente precisa ser idêntico para todos.

## Um exemplo completo

```yaml compose.yaml
services:
  api:
    build: { context: ., target: dev }
    command: ["node", "--watch", "--inspect=0.0.0.0:9229", "src/main.ts"]
    ports:
      - "127.0.0.1:3000:3000"
      - "127.0.0.1:9229:9229"
    depends_on:
      seed: { condition: service_completed_successfully }
    develop:
      watch:
        - { action: sync, path: ./src, target: /app/src }
        - { action: rebuild, path: package-lock.json }

  seed:
    build: { context: ., target: dev }
    command: ["sh", "-c", "npm run migrate && npm run seed"]
    depends_on:
      db: { condition: service_healthy }

  db:
    image: postgres:18
    environment: { POSTGRES_PASSWORD: dev }
    ports: ["127.0.0.1:5432:5432"]
    volumes: ["pg-dados:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 2s
      retries: 15

  email:
    image: axllent/mailpit
    ports: ["127.0.0.1:8025:8025"]

volumes:
  pg-dados:
```

- **Porta 9229:** o depurador do VS Code se conecta nela.
- **`mailpit`:** recebe os e-mails da aplicação e mostra em uma página. Nada sai de verdade.

> [!atencao] O seed vai rodar muitas vezes
>
> Escreva para poder repetir: `INSERT … ON CONFLICT DO NOTHING`.

## Dev Containers

Um arquivo `.devcontainer/devcontainer.json` diz ao VS Code para abrir o projeto **dentro** de um container, com extensões e ferramentas já instaladas. É também o que o GitHub Codespaces usa.

```json .devcontainer/devcontainer.json
{
  "name": "loja",
  "image": "mcr.microsoft.com/devcontainers/typescript-node:24",
  "forwardPorts": [3000],
  "postCreateCommand": "npm ci"
}
```
