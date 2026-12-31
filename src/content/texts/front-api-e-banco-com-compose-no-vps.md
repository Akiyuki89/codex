> [!definicao]
>
> O **Docker Compose** descreve vários contêineres em um arquivo e liga todos com um comando. O **Caddy** é um servidor web que emite o certificado HTTPS sozinho.

> [!analogia] A planta da feira
>
> Uma folha diz onde fica cada barraca, quem fala com quem e qual é o **único portão** de entrada. Entregue a folha, e qualquer equipe monta a mesma feira.

```animacao
planta-da-feira-vps
```

## Os arquivos

```arvore
recados/
  compose.yaml
  .env
  api/
    Dockerfile
    .dockerignore
  web/
    Dockerfile
    Caddyfile
    .dockerignore
```

```yaml compose.yaml
services:
  web:
    build:
      context: ./web
      args:
        VITE_API_URL: /api
    environment:
      DOMINIO: ${DOMINIO}
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - caddy:/data
    depends_on:
      - api
    restart: unless-stopped

  api:
    build: ./api
    environment:
      WEB_URL: https://${DOMINIO}
      DATABASE_URL: postgres://recados:${SENHA_DO_BANCO}@banco:5432/recados
    depends_on:
      banco:
        condition: service_healthy
    restart: unless-stopped

  banco:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: recados
      POSTGRES_DB: recados
      POSTGRES_PASSWORD: ${SENHA_DO_BANCO}
    volumes:
      - banco:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U recados"]
      interval: 5s
      timeout: 3s
      retries: 10
    restart: unless-stopped

volumes:
  caddy:
  banco:
```

O front é construído em uma etapa e servido pelo Caddy na outra:

```dockerfile web/Dockerfile
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
RUN npm run build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
```

```text web/Caddyfile
{$DOMINIO} {
	encode

	handle /api/* {
		uri strip_prefix /api
		reverse_proxy api:3000
	}

	handle {
		root * /srv
		try_files {path} /index.html
		file_server
	}
}
```

O `Dockerfile` da API é o mesmo de [Docker no Heroku](/conceitos/docker-no-heroku). Nos dois `.dockerignore`: `node_modules`, `.env` e `.git`.

## O .env

```properties .env
DOMINIO=recados.exemplo.com
SENHA_DO_BANCO=troque-por-letras-e-numeros
```

Gere a senha com `openssl rand -hex 24`. Letras e números evitam problema dentro do endereço do banco. E `chmod 600 .env`.

## Subir

Antes: o domínio aponta para o VPS, e o Nginx **não** está ligado na mesma máquina (`sudo systemctl disable --now nginx`).

```bash
docker compose up -d --build
docker compose exec api node migrar.js
docker compose ps
docker compose logs -f
```

## Conferido no laboratório

```text
/              200
/sobre         200
/api/saude     200
POST /api/recados   {"id":1,"texto":"Do VPS!"}
```

Reiniciei a API, e o recado continuava lá. As imagens ficaram com 257 MB (API) e 92 MB (web). O teste usou uma porta local, sem o certificado, que só sai com um domínio de verdade.

## Atualizar

```bash
git pull
docker compose up -d --build
docker image prune -f
```

Só o que mudou é recriado.

> [!sim] Sem CORS
>
> Front e API no mesmo endereço, com `/api`. O navegador vê um site só.

> [!nao] Pôr `ports: "5432:5432"` no banco
>
> Ele fica aberto para o mundo. A API o alcança pelo nome `banco`, sem porta publicada.

> [!atencao] `docker compose down -v` apaga o banco
>
> O `-v` remove os volumes. Para parar sem perder nada, `docker compose stop` ou `down` sem o `-v`.
