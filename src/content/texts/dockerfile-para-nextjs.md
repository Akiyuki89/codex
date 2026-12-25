```ts next.config.ts
import type { NextConfig } from "next";

const config: NextConfig = { output: "standalone" };

export default config;
```

O build cria `.next/standalone`, com um `server.js` e **só** os pacotes que ele usa.

```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN --mount=type=cache,target=/app/.next/cache npm run build

FROM node:24-bookworm-slim AS runtime
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

> [!nao] Esquecer `static` e `public`
>
> A página abre sem CSS, sem JavaScript e sem imagens. O `standalone` não inclui essas pastas, porque elas costumam ir para uma CDN.

## A pegadinha do `NEXT_PUBLIC_`

O valor é **escrito dentro do JavaScript** durante o `next build`.

```ramos
Variável no Next.js
NEXT_PUBLIC_API_URL: fixada no build
DATABASE_URL: lida quando o container roda
```

Passar `-e NEXT_PUBLIC_API_URL=…` no `docker run` não muda nada no navegador. As saídas:

- **Passar no build:** `ARG NEXT_PUBLIC_API_URL`. Mas aí cada ambiente tem a sua imagem.
- **Ler no servidor:** o Server Component lê a variável e entrega ao cliente. Uma imagem serve para todos.
- **Usar caminho relativo:** `/api`, com um proxy na frente. O mais simples.

> [!atencao] Várias réplicas
>
> O cache de páginas (ISR) fica no disco de **cada** container. Com três réplicas, são três cachês, e o usuário pode ver versões diferentes. Use um *cache handler* compartilhado, como o Redis.
