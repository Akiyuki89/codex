> [!definicao]
>
> Um **gerador de dublês** lê uma [interface](/conceitos/interfaces-no-go) e escreve o tipo falso que a cumpre: responde o que você mandar e **anota** o que pediram.

> [!analogia] O boneco de prova da costureira
>
> Fazer um boneco de pano para provar um cachecol dá pouco trabalho. Para uma armadura com quarenta peças, a costureira usa uma **máquina que copia as medidas** e entrega o boneco pronto. Se a medida mudar, ela roda a máquina outra vez, e não remenda o boneco velho.

```animacao
boneco-de-prova-go
```

## A interface

```go loja.go
package loja

import (
	"context"
	"errors"
	"fmt"
)

//go:generate go tool moq -out estoque_moq_test.go . Estoque

// Estoque é o que a venda precisa do depósito.
type Estoque interface {
	Quantidade(ctx context.Context, item string) (int, error)
	Retirar(ctx context.Context, item string, n int) error
	Repor(ctx context.Context, item string, n int) error
}

var ErrFalta = errors.New("não há peças suficientes")

func Vender(ctx context.Context, e Estoque, item string, n int) error {
	tem, err := e.Quantidade(ctx, item)
	if err != nil {
		return fmt.Errorf("vender %s: %w", item, err)
	}
	if tem < n {
		return ErrFalta
	}
	return e.Retirar(ctx, item, n)
}
```

A linha `//go:generate` guarda o comando perto da interface. Veja [go generate](/conceitos/go-generate-e-go-tool).

## Gerar

```bash
go get -tool github.com/matryer/moq@v0.8.1 2> /dev/null
go generate ./...
grep -A 12 '^type EstoqueMock struct' estoque_moq_test.go
```

```text
type EstoqueMock struct {
    // QuantidadeFunc mocks the Quantidade method.
    QuantidadeFunc func(ctx context.Context, item string) (int, error)

    // ReporFunc mocks the Repor method.
    ReporFunc func(ctx context.Context, item string, n int) error

    // RetirarFunc mocks the Retirar method.
    RetirarFunc func(ctx context.Context, item string, n int) error

    // calls tracks calls to the methods.
    calls struct {
        // Quantidade holds details about calls to the Quantidade method.
```

Cada método virou um **campo** do tipo função. O arquivo termina em `_test.go`, e por isso não entra no programa final.

## Usar

```go loja_test.go
package loja

import (
	"context"
	"errors"
	"testing"
)

func TestVender(t *testing.T) {
	estoque := &EstoqueMock{
		QuantidadeFunc: func(context.Context, string) (int, error) { return 5, nil },
		RetirarFunc:    func(context.Context, string, int) error { return nil },
	}

	if err := Vender(t.Context(), estoque, "cola", 3); err != nil {
		t.Fatal(err)
	}
	chamadas := estoque.RetirarCalls()
	if len(chamadas) != 1 || chamadas[0].N != 3 {
		t.Errorf("retiradas = %+v, esperada uma de 3", chamadas)
	}
}

func TestVenderSemEstoque(t *testing.T) {
	estoque := &EstoqueMock{ // sem RetirarFunc: se alguém chamar, o teste quebra
		QuantidadeFunc: func(context.Context, string) (int, error) { return 1, nil },
	}
	if err := Vender(t.Context(), estoque, "cola", 3); !errors.Is(err, ErrFalta) {
		t.Errorf("erro = %v", err)
	}
}
```

```bash
go test -v . | grep -v '^='
```

```text
--- PASS: TestVender (0.00s)
--- PASS: TestVenderSemEstoque (0.00s)
PASS
ok      exemplo    0.001s
```

O segundo teste tem uma conferência escondida. Se a venda tentasse **retirar** sem estoque, o dublê daria panic, porque você não disse o que responder.

## As ferramentas

| Ferramenta | Estilo | Bom quando |
| --- | --- | --- |
| **moq** | Funções comuns do Go | Você quer ler o teste sem aprender outra língua |
| **gomock** (`go.uber.org/mock`) | `EXPECT().Retirar(...).Times(1)` | Precisa conferir ordem e quantidade com rigor |
| **mockery** | Expectativas, no estilo do `testify` | O projeto já usa `testify` |

As três cumprem a interface. Escolha **uma** por projeto.

## Antes de gerar

- [ ] A interface tem um ou dois métodos? [Escreva à mão](/conceitos/dubles-de-teste-no-go): são dez linhas claras.
- [ ] Ela tem doze métodos, e a função usa dois? Peça uma [interface menor](/conceitos/desenho-de-interfaces-no-go), do tamanho do uso.
- [ ] Dá para usar a peça de verdade? Um arquivo temporário ou um [banco de teste](/conceitos/testes-com-banco-no-go) ensina mais.

Muitas vezes, a dor de gerar um dublê enorme é o aviso de que a interface está grande.

> [!sim] Confira na integração contínua
>
> Rode `go generate ./...` e depois `git diff --exit-code`. Se alguém mudou a interface e esqueceu o dublê, aparece ali.

> [!nao] Conferir cada chamada, em toda parte
>
> `Quantidade` chamada uma vez, com estes argumentos, antes de `Retirar`… Assim o teste vira uma cópia do código. Confira o **resultado** e as ações que mudam o mundo, como uma cobrança.

> [!atencao] Mudou a interface, o compilador ajuda
>
> O arquivo gerado traz uma linha que confere se o dublê ainda cumpre a interface. Um método novo, e o `go vet` aponta na hora qual dublê ficou para trás.
