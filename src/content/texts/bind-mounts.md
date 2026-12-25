```bash
docker run --rm -v "$PWD":/app -w /app node:24-bookworm-slim node app.js
docker run -v ./nginx.conf:/etc/nginx/conf.d/default.conf:ro nginx:alpine
```

- **À esquerda:** a pasta da sua máquina.
- **À direita:** onde ela aparece lá dentro.
- **`:ro`:** o container só lê.

## Ele cobre o que estava lá

```animacao
bind-mount-cobre
```

A imagem tinha `/app/node_modules`. Você montou sua pasta em `/app`, que não tem. Resultado: `Cannot find module 'express'`.

O arquivo não foi apagado: está **embaixo**. Para deixar uma parte de fora, monte um volume em cima dela:

```yaml compose.yaml
services:
  api:
    build: .
    volumes:
      - ./:/app
      - /app/node_modules
```

> [!sim] Hoje há um jeito melhor
>
> O [Compose Watch](/conceitos/compose-watch) copia só o que você pedir e não esconde nada.

> [!atencao] Bind mount em produção
>
> A aplicação passa a depender de uma pasta que só existe naquele servidor. Use para arquivos de configuração, com `:ro`, e deixe o código **dentro** da imagem.

## tmpfs: na memória

```bash
docker run --rm --read-only --tmpfs /tmp:size=64m minha-api
```

Rápido, não toca no disco e some com o container. Combina com um sistema de arquivos só para leitura. Conta no limite de memória.
