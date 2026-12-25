Para **construir**, você precisa de compilador, TypeScript, testes. Para **rodar**, não precisa de nada disso.

> [!analogia]
>
> É a cozinha e o prato. A bagunça da cozinha não vai para a mesa.

```animacao
multi-stage
```

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
CMD ["node", "dist/main.js"]
```

Cada `FROM` começa do zero. A imagem final é **só o último estágio**: o código-fonte, o TypeScript e o cache do npm ficam para trás.

## Parar em um estágio

```dockerfile
FROM node:24-bookworm-slim AS base
WORKDIR /app
COPY package.json package-lock.json ./

FROM base AS dev
RUN npm ci
CMD ["npm", "run", "dev"]

FROM base AS test
RUN npm ci
COPY . .
RUN npm test
```

```bash
docker build --target dev -t minha-api:dev .
docker build --target test .
```

> [!atencao] Estágio que ninguém usa não roda
>
> O BuildKit só constrói o que a imagem final precisa. Se você tem um estágio de testes solto, o build normal **pula** ele. Rode com `--target test`.

> [!sim] Copie de outra imagem
>
> `COPY --from=caddy:2-alpine /usr/bin/caddy /usr/bin/` pega um programa pronto, sem instalar nada.
