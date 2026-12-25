```fluxo
deps: npm ci com tudo
build: TypeScript vira JavaScript
prod-deps: npm ci só com produção
runtime: junta dist e node_modules
```

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
WORKDIR /app
COPY package.json package-lock.json ./

FROM base AS deps
RUN --mount=type=cache,target=/root/.npm npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM base AS prod-deps
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

```text .dockerignore
node_modules
dist
.git
.env*
```

## Por que assim

- **`prod-deps` separado:** roda em paralelo com o build e não leva o TypeScript, o Jest e o resto.
- **Arquivos do root, processo do `node`:** a aplicação lê o próprio código, mas não consegue alterá-lo.
- **`node` direto no `CMD`:** o SIGTERM chega. Com `npm start`, pode não chegar.

## No código

A aplicação precisa escutar em **todas** as interfaces. Em `127.0.0.1`, ninguém de fora do container alcança:

```ts main.ts
const app = await NestFactory.create(AppModule);
app.enableShutdownHooks();
await app.listen(process.env.PORT ?? 3000, "0.0.0.0");
```

> [!atencao] Pasta gravável
>
> Se a aplicação grava arquivos, crie a pasta e dê ao usuário antes do `USER`: `RUN mkdir uploads && chown node:node uploads`. Melhor ainda: mande para um storage externo.

> [!atencao] Prisma
>
> O client é gerado no build, então rode `npx prisma generate` e leve o resultado para o estágio final. Se a imagem `slim` reclamar do OpenSSL, instale o pacote `openssl` com `apt-get`.

> [!sim] Com pnpm
>
> Troque por `RUN corepack enable` e `pnpm install --frozen-lockfile`. Para as dependências de produção, `pnpm install --prod --frozen-lockfile`.
