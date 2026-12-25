> [!nao] Funciona, mas dói
>
> ```dockerfile
> FROM node
> COPY . .
> ENV DB_PASSWORD=123456
> RUN apt-get update
> RUN apt-get install -y curl vim
> RUN npm install
> CMD npm start
> ```

O que há de errado:

- **`FROM node`:** hoje é uma versão, amanhã é outra.
- **`COPY . .` primeiro:** qualquer mudança refaz a instalação.
- **Senha no `ENV`:** vai junto com a imagem, para todo mundo.
- **`apt-get update` separado:** a lista fica velha no cache, e a instalação falha meses depois.
- **`vim`:** peso e superfície de ataque, sem uso.
- **`npm install`:** pode mudar versões. O `npm ci` segue o lockfile.
- **`CMD npm start`:** o sinal de parada não chega à aplicação.
- **Falta o `USER`:** tudo roda como root.

> [!sim] O mesmo, arrumado
>
> ```dockerfile
> # syntax=docker/dockerfile:1
> FROM node:24-bookworm-slim
> WORKDIR /app
> COPY package.json package-lock.json ./
> RUN npm ci --omit=dev
> COPY . .
> USER node
> CMD ["node", "server.js"]
> ```

## Instalar pacotes do sistema

```dockerfile
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*
```

Tudo na **mesma** instrução: atualizar, instalar e limpar.

## Conferir antes de construir

```bash
docker build --check .
docker run --rm -i hadolint/hadolint < Dockerfile
```

O primeiro já vem com o Docker. O segundo é mais exigente.

## Lista antes de publicar

- [ ] Base oficial, com versão.
- [ ] `.dockerignore` com `.env`, `.git` e `node_modules`.
- [ ] Dependências antes do código.
- [ ] Multi-stage, se houver build.
- [ ] Nenhuma senha em `ARG`, `ENV` ou `COPY`.
- [ ] `USER` que não seja root.
- [ ] `CMD` com colchetes.
- [ ] Um processo principal por container.

> [!dominio]
>
> O sucesso do build não garante saúde em produção. A imagem precisa **rodar**, responder e parar direito.
