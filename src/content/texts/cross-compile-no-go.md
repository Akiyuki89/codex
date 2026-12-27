> [!definicao]
>
> ***Cross-compile*** é compilar numa máquina para rodar **em outra**, com sistema ou processador diferente. Em Go, são duas variáveis antes do `go build`.

> [!analogia] A fábrica de carregadores
>
> A mesma fábrica, em Manaus, faz o carregador com o plugue **do Brasil**, o **europeu** e o **inglês**. O que carrega o celular é igual por dentro. Muda a ponta. Ninguém precisa abrir uma fábrica em Londres para vender lá.

```animacao
fabrica-de-plugues-go
```

## Três plugues

```go main.go
package main

import (
	"fmt"
	"runtime"
)

var versao = "dev" // trocada na compilação

func main() {
	fmt.Println("agenda", versao, runtime.GOOS, runtime.GOARCH)
}
```

```bash
GOOS=linux   GOARCH=arm64 go build -o agenda-linux-arm64 .
GOOS=windows GOARCH=amd64 go build -o agenda.exe .
GOOS=darwin  GOARCH=arm64 go build -o agenda-mac .
ls
```

```text
agenda-linux-arm64
agenda-mac
agenda.exe
go.mod
main.go
```

| Quero para | `GOOS` | `GOARCH` |
| --- | --- | --- |
| Servidor comum | `linux` | `amd64` |
| Servidor ARM, Raspberry Pi | `linux` | `arm64` |
| Windows | `windows` | `amd64` |
| Mac com chip da Apple | `darwin` | `arm64` |

A lista toda sai com `go tool dist list`. São dezenas.

## Sem depender de nada

Alguns pacotes, como o de rede, podem usar bibliotecas em C do sistema. O executável então só roda onde elas existem, e quebra numa imagem vazia. Desligue:

```bash
CGO_ENABLED=0 go build -o agenda .
```

O resultado é **estático**: um arquivo só, que roda em qualquer Linux daquele processador. Ao compilar para outro sistema, o Go já desliga sozinho.

## Gravar a versão

“Qual versão está no ar?” O executável pode responder. A opção `-X` troca o valor de uma variável de texto:

```bash
go build -ldflags="-X main.versao=1.4.0" -o agenda .
./agenda
```

```text
agenda 1.4.0 linux amd64
```

Além disso, o Go **anota sozinho** com que versão e opções foi feito:

```bash
go version -m agenda | grep -E 'agenda|GOOS|GOARCH|ldflags'
```

```text
agenda: go1.27.5
    build    -ldflags="-X main.versao=1.4.0"
    build    GOARCH=amd64
    build    GOOS=linux
```

Dentro de um repositório Git, ele também guarda o *commit* (`vcs.revision`). No programa, tudo isso sai do pacote `runtime/debug`:

```go
if info, ok := debug.ReadBuildInfo(); ok {
	fmt.Println(info.GoVersion)
}
```

```text
go1.27.5
```

## Mais leve

```bash
CGO_ENABLED=0 go build -o normal .
CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o enxuto .
du -k normal enxuto
```

```text
2288    normal
1476    enxuto
```

| Opção | Tira |
| --- | --- |
| `-s -w` | Informações usadas só pelo [depurador](/conceitos/depurar-no-go) |
| `-trimpath` | Os caminhos das pastas do seu computador |

As mensagens de `panic` continuam com arquivo e linha.

> [!sim] Uma ferramenta para publicar
>
> Para gerar todos os sistemas, compactar e criar a página de versão, muita gente usa o GoReleaser. Veja [como configurar](/conceitos/goreleaser-no-go). Ele chama o mesmo `go build` desta página.

> [!nao] Testar só no seu sistema
>
> Compilar para Windows não prova que funciona no Windows. Caminhos com `\`, permissões e fim de linha mudam. Use `filepath.Join` e rode os testes lá, na integração contínua.

> [!atencao] Usa um pacote em C?
>
> Aí o truque das duas variáveis não basta: é preciso um compilador C para o outro sistema. É um bom motivo para preferir a versão em Go puro, como no [SQLite](/conceitos/database-sql-no-go).
