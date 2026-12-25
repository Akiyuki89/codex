```dockerfile Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
ENV NODE_ENV=production
USER node
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build -t minha-api:1.0.0 .
docker run --rm -p 127.0.0.1:3000:3000 minha-api:1.0.0
```

## Todas elas

| Instrução | Para quê |
| --- | --- |
| `FROM` | A imagem de partida |
| `WORKDIR` | A pasta de trabalho. Cria se não existir |
| `COPY` | Traz arquivos do contexto ou de outro estágio |
| `ADD` | Como o `COPY`, e ainda baixa URL e abre `.tar` local |
| `RUN` | Executa um comando **durante o build** |
| `CMD` | O que roda **quando o container inicia** |
| `ENTRYPOINT` | O programa fixo do container |
| `ENV` | Variável que fica no container |
| `ARG` | Variável só do build |
| `USER` | Quem executa daqui para a frente |
| `EXPOSE` | Anota a porta usada |
| `HEALTHCHECK` | Como testar se está saudável |
| `LABEL` | Metadados: versão, repositório |
| `VOLUME` | Marca uma pasta como volume |
| `STOPSIGNAL` | O sinal usado pelo `docker stop` |
| `SHELL` | Troca o shell do `RUN` |
| `ONBUILD` | Roda só quando outra imagem partir desta. Raro |

## As que confundem

### `RUN` e `CMD`

O `RUN` acontece uma vez, no build, e o resultado fica gravado. O `CMD` acontece toda vez que o container inicia.

### `COPY` e `ADD`

Use `COPY`. O `ADD` faz coisas a mais, e só vale quando você quer exatamente isso, como baixar um arquivo conferindo o hash com `--checksum`.

### `ARG` e `ENV`

O `ARG` some no fim do build. O `ENV` continua valendo dentro do container.

### `EXPOSE` e `-p`

O `EXPOSE` é um bilhete para quem lê. Ele **não abre** porta nenhuma.

---

> [!nao] Senha em `ARG` ou `ENV`
>
> As duas ficam gravadas na imagem, e o `docker history` mostra. Um Dockerfile não é cofre.

> [!atencao] `VOLUME` no Dockerfile
>
> Ele cria um volume anônimo a cada container, sem você pedir, e eles se acumulam. Prefira declarar o volume no `run` ou no Compose.

## A linha `# syntax`

Ela diz ao BuildKit qual versão da linguagem usar. Com `docker/dockerfile:1`, você recebe os recursos novos, como `RUN --mount`, sem atualizar o Docker.
