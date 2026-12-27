> [!definicao]
>
> Uma **dependência** é um módulo feito por outra pessoa que o seu projeto usa. O comando `go get` traz a peça, o `go.mod` anota a versão, e o **`go.sum`** guarda a **impressão digital** do conteúdo.

> [!analogia] A encomenda com lacre
>
> Você pede uma peça pelo catálogo. A nota diz **qual peça e qual modelo** (`go.mod`). O lacre tem um código único (`go.sum`). Se alguém abrir a caixa no caminho e trocar a peça, o código não bate, e você devolve.

```animacao
encomenda-com-lacre-go
```

## Trazer uma peça

O pacote `golang.org/x/text` é mantido pela equipe do Go. Ele sabe, entre outras coisas, escrever números do jeito de cada país.

```bash
go mod init loja
go get golang.org/x/text@v0.40.0
```

```text
go: creating new go.mod: module loja
go: added golang.org/x/text v0.40.0
```

```go main.go
package main

import (
	"golang.org/x/text/language"
	"golang.org/x/text/message"
)

func main() {
	p := message.NewPrinter(language.BrazilianPortuguese)
	p.Printf("Vendemos %d parafusos e faturamos R$ %.2f\n", 1234567, 98765.4)
}
```

```bash
go mod tidy
go run .
```

```text
Vendemos 1.234.567 parafusos e faturamos R$ 98.765,40
```

O `@v0.40.0` pede uma versão exata. Sem ele, vem a mais nova.

## O que ficou anotado

```bash
cat go.mod
wc -l go.sum
```

```text
module loja

go 1.27.5

require golang.org/x/text v0.40.0
2 go.sum
```

- `require` é a lista de compras: **o que** e **qual versão**.
- O `go.sum` você não lê nem edita. Ele é o lacre.

## O dia a dia em quatro comandos

| Comando | Faz |
| --- | --- |
| `go get exemplo.com/peca` | Acrescenta ou atualiza para a mais nova |
| `go get exemplo.com/peca@v1.4.0` | Fixa uma versão |
| `go get exemplo.com/peca@none` | Remove |
| `go mod tidy` | Confere a lista com o que o código realmente importa |

> [!sim] Rode o tidy antes do commit
>
> Trocou um import? Apagou um arquivo? `go mod tidy` deixa a lista igual à realidade.

## Ler o manual

Cada pacote traz a própria documentação. No terminal:

```bash
go doc strings.Fields
```

```text
package strings // import "strings"

func Fields(s string) []string
    Fields splits the string s around each instance of one or more consecutive
    white space characters, as defined by unicode.IsSpace, returning a slice
    of substrings of s or an empty slice if s contains only white space.
    Every element of the returned slice is non-empty. Unlike Split, leading and
    trailing runs of white space characters are discarded.
```

Sem o nome da função, ele resume o pacote inteiro: `go doc strings`. No navegador, o site **pkg.go.dev** mostra o mesmo, com exemplos que você pode executar.

A documentação nasce dos comentários colados em cima de cada função. Escreveu um comentário começando pelo nome dela? Virou documentação.

## Antes de trazer uma peça

- A biblioteca padrão já faz isso? Ela é grande. Veja `slices`, `strings`, `net/http` e `encoding/json`.
- O projeto teve atualização neste ano?
- Quantas outras peças ela puxa junto?

Uma frase conhecida entre quem escreve Go: **copiar um pouco é melhor que depender um pouco**. Para dez linhas, copie.

> [!atencao] O download passa por um intermediário
>
> Por padrão, o Go busca as peças em `proxy.golang.org`, um depósito público que guarda cópias. Se o autor apagar o repositório, o seu projeto ainda compila. Para código privado da empresa, a variável `GOPRIVATE` diz “este aqui, busque direto”.
