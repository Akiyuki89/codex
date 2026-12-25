Seu notebook pode ser `arm64`, e o servidor, `amd64`. Um programa compilado para um não roda no outro:

```text
exec /app/server: exec format error
```

```animacao
uma-tag-duas-plataformas
```

## Construir para as duas

```bash
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t ghcr.io/minha-org/api:1.4.0 --push .
```

O resultado é um **índice** que aponta para as duas. Quem baixa recebe a sua, sem pedir.

```bash
docker buildx imagetools inspect ghcr.io/minha-org/api:1.4.0
```

> [!atencao] `Multi-platform build is not supported`
>
> Em um Docker que ainda guarda imagens do jeito antigo, o builder padrão não aceita duas plataformas. Crie um com `docker buildx create --driver docker-container --use`, ou ligue o *containerd image store*, que já é o padrão em instalações novas desde o Docker 29.

## Três formas de fazer

| Forma | Velocidade | Quando |
| --- | --- | --- |
| **Emulação (QEMU)** | Lenta | O mais simples. Não muda o Dockerfile |
| **Compilação cruzada** | Rápida | Go, Rust, e etapas que não dependem do processador |
| **Uma máquina de cada tipo** | A mais rápida | CI com runner `arm64` |

## Compilação cruzada

O estágio de build roda no **seu** processador e gera o binário para o **outro**:

```dockerfile
# syntax=docker/dockerfile:1
FROM --platform=$BUILDPLATFORM golang:1.26 AS build
ARG TARGETOS TARGETARCH
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -o /api .

FROM scratch
COPY --from=build /api /api
ENTRYPOINT ["/api"]
```

- **`BUILDPLATFORM`:** onde o build está rodando.
- **`TARGETPLATFORM`:** para quem é a imagem. `TARGETOS` e `TARGETARCH` são as partes.

> [!sim] Rodar a outra arquitetura para testar
>
> `docker run --rm --platform linux/amd64 alpine uname -m` responde `x86_64`, mesmo em um Mac com Apple Silicon. É emulação: serve para testar, e não para medir velocidade.
