```ramos
proxy (a única porta aberta)
web: Next.js
api: NestJS
worker: a mesma imagem da API
db: PostgreSQL
cache: Redis, fila e sessões
```

```yaml compose.yaml
name: loja

x-api: &api
  image: loja-api
  build: ./api
  restart: unless-stopped
  environment:
    DATABASE_URL: postgres://app:${DB_PASSWORD:?defina no .env}@db:5432/loja
    REDIS_URL: redis://cache:6379

services:
  proxy:
    image: caddy:2-alpine
    ports: ["80:80"]
    volumes: ["./proxy:/etc/caddy:ro"]
    networks: [frente]
    depends_on:
      api: { condition: service_healthy }

  web:
    build: ./web
    networks: [frente]

  migrate:
    <<: *api
    restart: "no"
    command: ["node", "dist/migrate.js"]
    networks: [fundo]
    depends_on:
      db: { condition: service_healthy }

  api:
    <<: *api
    networks: [frente, fundo]
    healthcheck:
      test: ["CMD", "node", "dist/health.js"]
      interval: 5s
      retries: 10
    depends_on:
      migrate: { condition: service_completed_successfully }
      cache: { condition: service_healthy }

  worker:
    <<: *api
    command: ["node", "dist/worker.js"]
    networks: [fundo]
    depends_on:
      migrate: { condition: service_completed_successfully }
      cache: { condition: service_healthy }

  db:
    image: postgres:18-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD:?defina no .env}
      POSTGRES_DB: loja
    volumes: ["pg-dados:/var/lib/postgresql"]
    networks: [fundo]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d loja"]
      interval: 2s
      retries: 20

  cache:
    image: redis:8-alpine
    command: ["redis-server", "--appendonly", "yes"]
    volumes: ["redis-dados:/data"]
    networks: [fundo]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 2s
      retries: 20

networks:
  frente:
  fundo: { internal: true }

volumes:
  pg-dados:
  redis-dados:
```

```text proxy/Caddyfile
:80 {
  handle_path /api/* {
    reverse_proxy api:3000
  }
  reverse_proxy web:3000
}
```

## A ordem em que sobe

```animacao
ordem-da-stack
```

## As decisões

- **API e worker com a mesma imagem:** o código é o mesmo, e só o comando muda. Um build, uma versão.
- **`x-api`:** guarda o que se repete.
- **`fundo` é `internal`:** banco e cache não falam com a internet.
- **Mesmo domínio para site e API:** o navegador chama `/api`, sem CORS e sem URL fixa no build.

> [!nao] Tudo em um container só
>
> Um container com Nginx, Node e PostgreSQL parece mais simples. Um cai, todos caem. Os logs se misturam, e para atualizar a API você reinicia o banco.

## Para conferir

```bash
docker compose up -d --build --wait
curl -fsS http://localhost/api/health
docker compose exec proxy wget -T 3 -qO- http://db:5432 || echo "isolado, certo"
```

> [!sim] Desafio
>
> Suba três réplicas do worker com `--scale worker=3` e veja a fila andar mais rápido. Depois, derrube o Redis e observe quem percebe.
