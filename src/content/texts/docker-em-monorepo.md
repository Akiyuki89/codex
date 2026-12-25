```arvore
loja/
├── apps/
│   ├── api/
│   │   └── Dockerfile
│   └── web/
│       └── Dockerfile
├── packages/
│   └── shared/
├── .dockerignore
├── package.json
└── pnpm-lock.yaml
```

A API usa `packages/shared`, que está **fora** da pasta dela. Então o contexto é a raiz:

```bash
docker build -f apps/api/Dockerfile -t loja-api .
```

## Levar só o necessário

```animacao
monorepo-podado
```

O `turbo prune` cria uma cópia do monorepo só com o que a API usa, já separada em duas partes: os `package.json` e o código.

```dockerfile apps/api/Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
RUN corepack enable
WORKDIR /app

FROM base AS poda
COPY . .
RUN pnpm dlx turbo@2 prune api --docker

FROM base AS build
COPY --from=poda /app/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=poda /app/out/full/ .
RUN pnpm turbo run build --filter=api
RUN pnpm --filter=api --prod deploy --legacy /saida

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /saida ./
USER node
CMD ["node", "dist/main.js"]
```

- **`out/json`:** só os `package.json` e o lockfile. É a camada das dependências, que muda pouco.
- **`out/full`:** o código do que a API usa.
- **`pnpm deploy`:** junta a aplicação e as dependências de produção em uma pasta sem links simbólicos.

> [!nao] `COPY . .` e `pnpm install` direto
>
> Funciona. Mas uma mudança no CSS do site refaz a instalação e a imagem da API.
