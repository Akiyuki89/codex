> [!definicao]
>
> Um programa em Go compilado é **um arquivo só**. A imagem de produção pode ter apenas ele, sem o compilador, sem o código e até sem sistema operacional. Isso se faz com um **Dockerfile em duas etapas**.

> [!analogia] O bolo de encomenda
>
> Para fazer o bolo, você usa forno, batedeira, farinha e a pia. Na hora da entrega, vai **a caixa com o bolo**. Ninguém manda a cozinha junto no caminhão. A primeira etapa é a cozinha. A segunda é a caixa.

```animacao
so-o-bolo-go
```

## O programa

```go main.go
package main

import (
	"fmt"
	"net/http"
	"time"
)

func main() {
	resp, err := http.Get("https://go.dev/VERSION?m=text") // usa certificado
	if err != nil {
		fmt.Println("erro:", err)
		return
	}
	defer resp.Body.Close()
	fmt.Println(resp.StatusCode, time.Now().Location())
}
```

## O Dockerfile

```dockerfile
# etapa 1: a cozinha
FROM golang:1.27 AS cozinha
WORKDIR /src

COPY go.mod go.sum* ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /app .

# etapa 2: a caixa
FROM gcr.io/distroless/static-debian13:nonroot
COPY --from=cozinha /app /app
ENTRYPOINT ["/app"]
```

```bash
docker build -t bolo .
docker run --rm bolo
docker images --format '{{.Repository}} {{.Size}}'
```

```text
200 UTC
bolo 15.1MB
bolo-com-cozinha 1.43GB
```

A última linha é a mesma receita **parando na etapa 1**, com `docker build --target cozinha -t bolo-com-cozinha .`: o compilador, o código e um Linux inteiro.

## Linha por linha

| Trecho | Por quê |
| --- | --- |
| `COPY go.mod go.sum*` primeiro | As dependências mudam pouco. O Docker reaproveita essa camada enquanto elas forem iguais |
| `CGO_ENABLED=0` | [Executável estático](/conceitos/cross-compile-no-go), que não procura bibliotecas |
| `:nonroot` | O programa não roda como administrador |
| `ENTRYPOINT` com colchetes | O programa recebe o sinal de parada direto, e pode [encerrar com calma](/conceitos/timeouts-e-encerramento-gracioso) |

## Qual base usar

| Base | Tem | Use quando |
| --- | --- | --- |
| `scratch` | Nada | Não faz HTTPS nem usa fusos |
| `distroless/static` | Certificados, fusos, usuário comum | Quase sempre |
| `alpine` | Um terminal e um instalador | Precisa rodar outros programas |

O erro clássico da `scratch` é este:

```text
erro: Get "https://go.dev/VERSION?m=text": tls: failed to verify certificate: x509: certificate signed by unknown authority
```

Sem a lista de certificados, o programa não tem como confirmar com quem fala. A `distroless/static` já traz a lista.

## O que não vai para a cozinha

```text .dockerignore
.git
.env
*_test.go
bin/
```

Isso deixa a construção mais rápida e evita que uma senha do `.env` vá parar numa camada.

## Limites no ar

```yaml
services:
  api:
    image: bolo
    mem_limit: 256m
    environment:
      GOMEMLIMIT: 230MiB   # avisa o coletor de lixo
```

O limite de processador o Go [descobre sozinho](/conceitos/scheduler-do-go). O de memória, [você avisa](/conceitos/coletor-de-lixo-do-go).

> [!sim] Para dois processadores
>
> `docker buildx build --platform linux/amd64,linux/arm64` gera as duas. Ponha `FROM --platform=$BUILDPLATFORM` na etapa 1 e compile com `GOOS=$TARGETOS GOARCH=$TARGETARCH`: é bem mais rápido do que imitar o outro processador.

> [!nao] Procurar um terminal lá dentro
>
> `docker exec -it app sh` falha: não há `sh`. É de propósito. Para investigar, use os registros ou `docker debug`. No Kubernetes, `kubectl debug` acrescenta um contêiner com ferramentas ao lado.

> [!atencao] Fuso horário na imagem vazia
>
> Na `scratch`, `time.LoadLocation("America/Recife")` falha. Dá para embutir os fusos no programa com `import _ "time/tzdata"`, ao custo de uns 450 KB.
