> [!definicao]
>
> **AST** (*abstract syntax tree*, árvore de sintaxe) é o código **desmontado em peças**, cada uma encaixada na maior: o arquivo tem funções, a função tem comandos, o comando tem uma chamada. O gofmt, o go vet e o editor trabalham em cima dela.

> [!analogia] A análise sintática da escola
>
> “O gato comeu o peixe.” A professora não vê letras: vê **sujeito**, **verbo** e **objeto**, num desenho com ramos. Com o desenho, dá para perguntar “quem fez a ação?” em qualquer frase. Procurar a palavra “gato” no texto acharia também o gato da vizinha e o gato de luz.

```animacao
arvore-da-frase-go
```

## Ver a árvore

```go
arvore, err := parser.ParseExpr(`preco * 2 + frete`)
if err != nil {
	panic(err)
}
nivel := 0
ast.Inspect(arvore, func(n ast.Node) bool {
	if n == nil { // terminou de visitar os filhos
		nivel--
		return true
	}
	fmt.Print(strings.Repeat("  ", nivel))
	switch v := n.(type) {
	case *ast.BinaryExpr:
		fmt.Println("operação", v.Op)
	case *ast.Ident:
		fmt.Println("nome", v.Name)
	case *ast.BasicLit:
		fmt.Println("valor", v.Value)
	}
	nivel++
	return true
})
```

```text
operação +
  operação *
    nome preco
    valor 2
  nome frete
```

A multiplicação ficou **dentro** da soma. A árvore já resolveu quem vem primeiro, sem parênteses.

## Uma regra em vinte linhas

A regra do time: teste não dorme. `time.Sleep` em teste deixa tudo lento e falha à toa (há o [synctest](/conceitos/synctest-no-go) para isso).

```go
const codigo = `package loja

import "time"

func TestPedido(t *testing.T) {
	// time.Sleep aqui é só um comentário
	aviso := "time.Sleep num texto"
	_ = aviso
	time.Sleep(2 * time.Second)
}
`
posicoes := token.NewFileSet() // traduz a peça para linha e coluna
arquivo, err := parser.ParseFile(posicoes, "loja_test.go", codigo, 0)
if err != nil {
	panic(err)
}

for n := range ast.Preorder(arquivo) {
	chamada, ok := n.(*ast.CallExpr)
	if !ok {
		continue
	}
	sel, ok := chamada.Fun.(*ast.SelectorExpr) // alguma.coisa()
	if !ok || sel.Sel.Name != "Sleep" {
		continue
	}
	if pacote, ok := sel.X.(*ast.Ident); ok && pacote.Name == "time" {
		fmt.Println(posicoes.Position(chamada.Pos()), "teste não dorme")
	}
}
```

```text
loja_test.go:9:2 teste não dorme
```

Uma busca de texto acharia **três** lugares. A árvore achou o único que é uma **chamada**.

## O nome não basta

E se alguém escreveu `import relogio "time"`? A árvore só conhece a **forma**. Para o significado, entra o `go/types`, que resolve os nomes. O pacote `go/analysis` entrega os dois prontos:

```go semsono/semsono.go
// Package semsono acusa time.Sleep em arquivos de teste.
package semsono

import (
	"go/ast"
	"go/types"
	"strings"

	"golang.org/x/tools/go/analysis"
)

var Analyzer = &analysis.Analyzer{
	Name: "semsono",
	Doc:  "acusa time.Sleep em arquivos de teste",
	Run:  conferir,
}

func conferir(p *analysis.Pass) (any, error) {
	for _, arquivo := range p.Files {
		if !strings.HasSuffix(p.Fset.Position(arquivo.Pos()).Filename, "_test.go") {
			continue
		}
		for n := range ast.Preorder(arquivo) {
			chamada, ok := n.(*ast.CallExpr)
			if !ok {
				continue
			}
			sel, ok := chamada.Fun.(*ast.SelectorExpr)
			if !ok {
				continue
			}
			f, ok := p.TypesInfo.Uses[sel.Sel].(*types.Func)
			if ok && f.FullName() == "time.Sleep" {
				p.Reportf(chamada.Pos(), "teste não dorme: use testing/synctest")
			}
		}
	}
	return nil, nil
}
```

```go cmd/semsono/main.go
package main

import (
	"golang.org/x/tools/go/analysis/unitchecker"

	"exemplo/semsono"
)

func main() { unitchecker.Main(semsono.Analyzer) }
```

```go loja/loja_test.go
package loja

import (
	"testing"
	relogio "time"
)

func TestPedido(t *testing.T) {
	relogio.Sleep(relogio.Millisecond)
}
```

O `unitchecker` faz a ferramenta falar com o [`go vet`](/conceitos/go-vet-e-go-fix):

```bash
go mod tidy 2> /dev/null
go build -o semsono-bin ./cmd/semsono
go vet -vettool=./semsono-bin ./loja
```

```text
loja/loja_test.go:9:2: teste não dorme: use testing/synctest
```

Achou, mesmo com o apelido. O `FullName` devolve o nome de verdade.

## Os pacotes

| Pacote | Faz |
| --- | --- |
| `go/scanner` | Separa o texto em palavras |
| `go/parser` | Monta a árvore |
| `go/ast` | As peças, e como passear por elas |
| `go/types` | Tipos e significado dos nomes |
| `go/format` | Escreve a árvore de volta, já formatada |
| `golang.org/x/tools/go/packages` | Carrega um projeto inteiro |
| `golang.org/x/tools/go/analysis` | A forma comum das ferramentas |

## Escrever a própria, ou não?

- A regra é geral? Alguém já fez: veja a lista do [golangci-lint](/conceitos/linters-e-govulncheck).
- É “não use tal função”? O linter `forbidigo`, com uma linha de configuração, resolve.
- É uma regra **do seu projeto**, que as revisões repetem toda semana? Vale a tarde.

> [!sim] Descubra o nome das peças
>
> O site do pacote `go/ast` tem dezenas de tipos. Em vez de decorar, escreva um exemplo pequeno e mostre a árvore com `ast.Print(posicoes, arquivo)`.

> [!nao] Mudar código com troca de texto
>
> Uma busca e troca muda também comentários, textos e nomes parecidos. Para mudanças em muitos arquivos, use `gofmt -r 'a.Velho(x) -> a.Novo(x)' -w .`, que troca pela árvore.

> [!atencao] O analisador também se testa
>
> O pacote `analysistest` lê arquivos de exemplo com comentários `// want "teste não dorme"` e confere se o aviso sai naquela linha, e só nela.
