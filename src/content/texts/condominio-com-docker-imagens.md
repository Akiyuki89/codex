> [!definicao]
>
> Construir **em estágios** é usar uma imagem grande para trabalhar e outra pequena para entregar. As ferramentas, os testes e os restos de obra ficam na primeira e nunca chegam ao servidor.

> [!analogia] O navio na garrafa
>
> O artesão usa pinças, cola, lixa e uma bancada inteira. O que ele vende é **a garrafa com o navio**. Ninguém leva a bancada para a sala. Uma imagem comum leva: compilador, testes e até o manual da pinça.

```animacao
navio-na-garrafa-docker
```

## A portaria, em Node.js

```dockerfile portaria/Dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine AS base
WORKDIR /app

FROM base AS pacotes
# Só a lista de pacotes entra aqui. Mudar o código não repete a instalação.
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --ignore-scripts

FROM base AS testes
COPY package.json ./
COPY src src
COPY testes testes
RUN node --test && touch /passou

FROM base
ENV NODE_ENV=production
# Sem os testes aprovados, este arquivo não existe e a construção para.
COPY --from=testes /passou /passou
COPY --from=pacotes /app/node_modules node_modules
COPY package.json ./
COPY src src
ARG VERSAO=local
ENV VERSAO=$VERSAO
USER node
EXPOSE 3000
CMD ["node", "src/main.ts"]
```

```text portaria/.dockerignore
node_modules
.env*
*.md
```

São quatro estágios, e a **ordem** é a parte pensada:

| Você mudou | O que é refeito |
| --- | --- |
| Uma linha em `src/` | Testes e a cópia final, em cerca de 1,5 s |
| Um pacote | A instalação e o que vem depois |
| Nada | Nada |

Se o `COPY src` viesse antes do `npm ci`, qualquer vírgula reinstalaria tudo.

O estágio `testes` tem um truque. O BuildKit **pula** estágios de que ninguém precisa. O arquivo vazio `/passou` cria essa necessidade: a imagem final o copia, ele só existe se os testes passarem, e sem ele a construção para.

`--mount=type=cache` guarda os pacotes baixados entre construções, **fora** da imagem.

## O avisador, em Go

```dockerfile avisador/Dockerfile
# syntax=docker/dockerfile:1
FROM golang:1.27-alpine AS oficina
WORKDIR /src
COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod go mod download
COPY *.go ./
RUN --mount=type=cache,target=/go/pkg/mod --mount=type=cache,target=/root/.cache/go-build \
    go vet ./... && go test ./... \
 && CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o /avisador .

# Vazia de verdade: nem sistema, nem shell, nem gerenciador de pacotes.
FROM scratch
COPY --from=oficina /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/
COPY --from=oficina /avisador /avisador
USER 65532:65532
ENTRYPOINT ["/avisador"]
```

`scratch` é uma imagem **sem nada**. Go permite isso porque `CGO_ENABLED=0` produz um arquivo único, que não procura bibliotecas no sistema. Faltavam só os certificados para falar HTTPS, e eles vêm da oficina.

O que se ganha com o vazio:

- **Menos para baixar:** 4 MB, contra 130 MB com o compilador junto.
- **Menos para corrigir:** nenhum pacote do sistema para receber alerta de segurança. Sobram o Go e as bibliotecas que você escolheu.
- **Menos para o invasor:** não há `sh`, `curl` nem `apk`.

O que se perde é a visita: `docker exec avisador sh` falha, porque não há `sh`. Para olhar por dentro, use `docker debug` ou um contêiner de ferramentas na mesma rede.

## Quanto cada escolha pesa

| Imagem | Ingênua, no disco | Do projeto, no disco | Para baixar |
| --- | --- | --- | --- |
| portaria | 1,64 GB | 245 MB | 411 MB contra 62 MB |
| avisador | 640 MB | 16 MB | 130 MB contra 4 MB |

Estas são as ingênuas, do jeito que muitos tutoriais ensinam:

```dockerfile medir/ingenuo/portaria.Dockerfile
FROM node:24
WORKDIR /app
COPY . .
RUN npm install
CMD ["node", "src/main.ts"]
```

```dockerfile medir/ingenuo/avisador.Dockerfile
FROM golang:1.27-alpine
WORKDIR /src
COPY . .
RUN go build -o /avisador .
CMD ["/avisador"]
```

> [!nao] Esquecer o .dockerignore
>
> Sem ele, `COPY . .` leva o `node_modules` do seu computador, o `.env` com senhas e o histórico do Git. O segredo fica gravado numa camada **para sempre**, mesmo que uma linha adiante o apague.

> [!atencao] Alpine tem um custo escondido
>
> Alpine usa a biblioteca `musl`, e não a `glibc`. Pacotes do Node.js com código nativo podem não ter versão pronta para ela e passar minutos compilando. O nosso só usa `pg`, que é JavaScript puro. Com imagem ou criptografia nativas, teste `node:24-slim` antes de decidir.
