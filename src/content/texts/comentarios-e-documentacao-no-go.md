> [!definicao]
>
> Em Go, o comentário escrito **logo acima** de uma função, de um tipo ou de um pacote é a **documentação** dele. O comando **`go doc`** e o site pkg.go.dev leem esse comentário e montam o manual.

> [!analogia] A plaquinha do museu
>
> A plaquinha fica **ao lado** do quadro. Diz o nome da obra e, numa frase, o que você está vendo. Se ela estivesse num livro guardado em outra sala, ninguém leria, e um dia o livro falaria de um quadro que já saiu dali.

```animacao
plaquinha-do-museu-go
```

## Os dois formatos

```go
// Uma linha: vai até o fim dela.

/*
Várias linhas.
Aparece mais no texto de abertura de um pacote grande.
*/

idade := 30 // também pode vir depois do código
fmt.Println(idade)
```

No dia a dia, use `//`, até para textos de várias linhas.

## Escrever a plaquinha

```go frete.go
// Package frete calcula o preço de entrega de uma encomenda.
package frete

import "errors"

// ErrPeso indica um peso zero ou negativo.
var ErrPeso = errors.New("frete: peso inválido")

// Calcular devolve o preço da entrega, em centavos, para um peso em gramas.
//
// Até 1 kg, o preço é fixo. Acima disso, cada quilo a mais, mesmo incompleto,
// custa 300 centavos. Se gramas não for positivo, o erro é [ErrPeso].
func Calcular(gramas int) (int, error) {
	if gramas <= 0 {
		return 0, ErrPeso
	}
	extras := max(0, (gramas-1)/1000) // quilos além do primeiro
	return 1500 + extras*300, nil
}
```

Repare em quatro hábitos:

- A frase começa com o **nome**: “`Calcular` devolve…”. Assim ela faz sentido sozinha numa busca.
- O comentário fica **colado** à função. Com uma linha em branco no meio, ele deixa de ser documentação.
- `//` sozinho separa parágrafos.
- `[ErrPeso]`, entre colchetes, vira **link** no site.

## Ler o manual

```bash
go doc . Calcular
```

```text
package frete // import "exemplo"

func Calcular(gramas int) (int, error)
    Calcular devolve o preço da entrega, em centavos, para um peso em gramas.

    Até 1 kg, o preço é fixo. Acima disso, cada quilo a mais, mesmo incompleto,
    custa 300 centavos. Se gramas não for positivo, o erro é ErrPeso.
```

Funciona igual com a biblioteca padrão, sem internet:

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

| Comando | Mostra |
| --- | --- |
| `go doc strings` | O resumo do pacote |
| `go doc -all strings` | Tudo do pacote |
| `go doc -src strings.Fields` | O código-fonte |
| `go doc -http` | Abre o manual no navegador, no seu computador |

## O exemplo que não envelhece

Num arquivo de teste, uma função chamada `Example…` aparece no manual **e** é conferida pelo `go test`:

```go frete_test.go
package frete

import "fmt"

func ExampleCalcular() {
	preco, err := Calcular(2500)
	fmt.Println(preco, err)
	// Output: 2100 <nil>
}
```

```bash
go test -v .
```

```text
=== RUN   ExampleCalcular
--- PASS: ExampleCalcular (0.00s)
```

Se alguém mudar a conta e esquecer o manual, o teste falha. Veja mais em [cobertura e ajudantes de teste](/conceitos/cobertura-e-ajudantes-de-teste).

## Avisar que algo ficou velho

```go
// SomarCentavos soma dois preços.
// Deprecated: use [Somar], que aceita qualquer quantidade.
func SomarCentavos(a, b int) int { return Somar(a, b) }

// Somar devolve o total dos preços.
func Somar(precos ...int) int {
	total := 0
	for _, p := range precos {
		total += p
	}
	return total
}

func main() {
	fmt.Println(SomarCentavos(100, 50))
}
```

O editor risca o nome antigo, e quem usa sabe para onde ir. O código de quem não mudou continua funcionando.

> [!sim] Comente o porquê
>
> “Espera 200 ms porque a impressora ignora o segundo pedido antes disso” é ouro. O código já conta **o que** faz. Só você sabe **por que** foi preciso.

> [!nao] Repetir o código em português
>
> `i++
>
> soma 1 em i` não ajuda ninguém. E, quando o código mudar, o comentário vai mentir.

> [!atencao] Só o que tem letra maiúscula vai para o manual
>
> Nomes [não exportados](/conceitos/pacotes-no-go) ficam de fora, a menos que você peça com `go doc -u`. Se é difícil escrever a frase de um nome exportado, talvez ele nem devesse ser público.
