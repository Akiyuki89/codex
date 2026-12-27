> [!definicao]
>
> Um ***linter*** lê o código e aponta problemas de correção, clareza ou estilo. O **`govulncheck`** procura **falhas de segurança conhecidas** nas suas dependências e na versão do Go.

> [!analogia] O recall do carro
>
> A montadora anuncia: “freio com defeito no modelo X”. Você confere o seu. Um aviso ruim diria “seu carro tem **alguma** peça dessa marca”. Um aviso bom diz: “**o seu** carro tem **esse** freio, e **você o usa**”. O govulncheck é o segundo.

```animacao
recall-do-freio-go
```

## staticcheck

É o linter mais respeitado da comunidade. Instale e rode:

```go main.go
package main

import (
	"fmt"
	"strings"
)

func main() {
	nome := strings.TrimSpace(" Ana ")
	strings.ToUpper(nome) // o resultado foi jogado fora
	fmt.Println(fmt.Sprintf("oi"))
}
```

```bash
go run honnef.co/go/tools/cmd/staticcheck@latest .
```

```text
main.go:10:2: ToUpper doesn't have side effects and its return value is ignored (SA4017)
main.go:11:2: should use fmt.Printf instead of fmt.Println(fmt.Sprintf(...)) (but don't forget the newline) (S1038)
main.go:11:14: unnecessary use of fmt.Sprintf (S1039)
```

Cada aviso tem um código, como `SA4017`. O site staticcheck.dev explica cada um com exemplo.

## golangci-lint

Reúne muitos linters, roda em paralelo e guarda o que já viu. A configuração fica no projeto:

```yaml .golangci.yml
version: "2"
linters:
  default: standard
  enable:
    - bodyclose     # corpo de resposta HTTP sem Close
    - errorlint     # erro comparado com == em vez de errors.Is
    - gosec         # descuidos de segurança
    - rowserrcheck  # rows.Err esquecido
```

```bash
golangci-lint run ./...
```

O conjunto padrão já inclui o `errcheck`, que acusa **erro ignorado**, e o próprio `staticcheck`.

> [!sim] Comece pequeno
>
> Ligue o padrão e mais três ou quatro. Ligar todos num projeto antigo gera milhares de avisos, e o time aprende a ignorar. Há uma opção para cobrar só o que é novo: `--new-from-rev=main`.

## govulncheck

Instale com `go install golang.org/x/vuln/cmd/govulncheck@latest`. Este programa usa uma versão antiga de um pacote, com uma falha já conhecida:

```go go.mod
module exemplo

go 1.27.0

require golang.org/x/text v0.3.5
```

```go main.go
package main

import (
	"fmt"

	"golang.org/x/text/language"
)

func main() {
	t, err := language.Parse("pt-BR")
	fmt.Println(t, err)
}
```

```bash
go mod tidy 2> /dev/null
govulncheck ./...
```

```text
=== Symbol Results ===

Vulnerability #1: GO-2021-0113
    Out-of-bounds read in golang.org/x/text/language
  More info: https://pkg.go.dev/vuln/GO-2021-0113
  Module: golang.org/x/text
    Found in: golang.org/x/text@v0.3.5
    Fixed in: golang.org/x/text@v0.3.7
    Example traces found:
      #1: main.go:10:26: exemplo.main calls language.Parse

Your code is affected by 1 vulnerability from 1 module.
This scan also found 1 vulnerability in packages you import and 2
vulnerabilities in modules you require, but your code doesn't appear to call
these vulnerabilities.
Use '-show verbose' for more details.
```

Repare no detalhe: ele diz **a linha do seu código** que chega à função com defeito. Se o pacote tem uma falha numa função que você nunca chama, ela aparece como observação, e não como alarme.

## O conserto

```bash
go get golang.org/x/text@latest
go mod tidy 2> /dev/null
govulncheck ./...
```

```text
go: upgraded golang.org/x/text v0.3.5 => v0.45.0
No vulnerabilities found.
```

A falha também pode estar **no próprio Go**, em `net/http` ou `crypto/tls`. Nesse caso, o conserto é atualizar o Go para a última correção.

## Na esteira

Está tudo num arquivo pronto em [integração contínua](/conceitos/ci-para-projetos-go):

- [ ] `gofmt -l .` vazio.
- [ ] `go vet ./...`.
- [ ] `golangci-lint run`.
- [ ] `go test -race ./...`.
- [ ] `govulncheck ./...` a cada mudança **e** uma vez por dia: falhas são descobertas em código que ninguém tocou.

> [!nao] Calar sem explicar
>
> O comentário `//nolint` sem motivo vira paisagem. Escreva qual linter e por quê: `//nolint:gosec
>
> nome do arquivo é fixo`.

> [!atencao] Fixe a versão das ferramentas
>
> `@latest` muda sozinho, e a esteira quebra num dia em que ninguém mexeu em nada. Registre a ferramenta no `go.mod` com [go get -tool](/conceitos/go-generate-e-go-tool), e todos usam a mesma.
