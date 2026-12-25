Sem o Compose, subir uma API com banco e cache são cinco comandos longos, na ordem certa. Com ele, é um arquivo.

```animacao
compose-sobe-tudo
```

```yaml compose.yaml
services:
  api:
    build: .
    ports: ["127.0.0.1:3000:3000"]
    environment:
      DATABASE_URL: postgres://app:dev@db:5432/loja
      REDIS_URL: redis://cache:6379
    depends_on:
      db: { condition: service_healthy }

  db:
    image: postgres:18
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: dev
      POSTGRES_DB: loja
    volumes: ["pg-dados:/var/lib/postgresql"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d loja"]
      interval: 5s
      retries: 10

  cache:
    image: redis:8-alpine

volumes:
  pg-dados:
```

```bash
docker compose up -d --build
docker compose ps
docker compose down
```

## As partes do arquivo

- **`services`:** os containers. O nome de cada um vira **endereço** na rede.
- **`volumes`:** os dados que precisam durar.
- **`networks`:** opcional. O Compose já cria uma para o projeto.
- **`build`:** constrói a partir de um Dockerfile.
- **`image`:** usa uma imagem pronta.

## O nome do projeto

O Compose usa o nome da pasta como prefixo: `loja-api-1`, `loja_pg-dados`. Assim, dois projetos não se misturam. Para escolher, ponha `name: loja` na primeira linha.

> [!nao] A linha `version: "3.8"`
>
> Ela não serve mais para nada, e o Compose avisa que está obsoleta. Pode apagar.

> [!nao] `localhost` na `DATABASE_URL`
>
> Dentro da API, `localhost` é a própria API. O banco se chama `db`.

> [!atencao] Uma máquina só
>
> O Compose não move containers para outro servidor quando um cai. Para isso existem o Kubernetes, o ECS e o Swarm.
