> [!definicao]
>
> Um **dublê** (*test double*) substitui uma dependência no teste: um banco, um e-mail, um relógio. Em Go, basta um tipo que sirva na mesma **[interface](/conceitos/interfaces-no-go)**.

> [!analogia] O manequim da autoescola
>
> Para treinar primeiros socorros, ninguém quebra uma perna de verdade. Usa-se um **manequim**: tem o tamanho certo, dobra onde deve e não reclama. Ele ensina o movimento. Só não diz se o remédio funciona. Para isso, é preciso gente.

```animacao
manequim-de-treino-go
```

## O código que precisa de alguém

```go cobranca.go
package loja

import (
	"context"
	"fmt"
)

// Cobrador é tudo o que o fechamento precisa do meio de pagamento.
type Cobrador interface {
	Cobrar(ctx context.Context, cliente string, centavos int) error
}

type Fechamento struct {
	Cobrador Cobrador
}

func (f Fechamento) Finalizar(ctx context.Context, cliente string, itens []int) (int, error) {
	total := 0
	for _, preco := range itens {
		total += preco
	}
	if total == 0 {
		return 0, fmt.Errorf("carrinho vazio")
	}
	if err := f.Cobrador.Cobrar(ctx, cliente, total); err != nil {
		return 0, fmt.Errorf("finalizar compra: %w", err)
	}
	return total, nil
}
```

A interface tem **um método**, do tamanho do que o `Fechamento` usa. O cliente do cartão de verdade pode ter trinta.

## O dublê

```go cobranca_test.go
package loja

import (
	"context"
	"errors"
	"testing"
)

type cobradorFalso struct {
	erro   error // o que responder
	cobrou []int // o que pediram
}

func (c *cobradorFalso) Cobrar(_ context.Context, _ string, centavos int) error {
	c.cobrou = append(c.cobrou, centavos)
	return c.erro
}

func TestFinalizarCobraOTotal(t *testing.T) {
	falso := &cobradorFalso{}
	total, err := Fechamento{falso}.Finalizar(t.Context(), "ana", []int{500, 300})

	if err != nil || total != 800 {
		t.Fatalf("total = %d, erro = %v", total, err)
	}
	if len(falso.cobrou) != 1 || falso.cobrou[0] != 800 {
		t.Errorf("cobranças = %v, esperado uma de 800", falso.cobrou)
	}
}

func TestFinalizarComCartaoRecusado(t *testing.T) {
	recusado := errors.New("cartão recusado")
	_, err := Fechamento{&cobradorFalso{erro: recusado}}.Finalizar(t.Context(), "ana", []int{500})
	if !errors.Is(err, recusado) {
		t.Errorf("erro = %v, esperado %v dentro", err, recusado)
	}
}

func TestCarrinhoVazioNaoCobra(t *testing.T) {
	falso := &cobradorFalso{}
	if _, err := (Fechamento{falso}).Finalizar(t.Context(), "ana", nil); err == nil {
		t.Error("esperava erro")
	}
	if len(falso.cobrou) != 0 {
		t.Error("cobrou um carrinho vazio")
	}
}
```

```bash
go test -v | grep -E '^(---|ok|PASS)'
```

```text
--- PASS: TestFinalizarCobraOTotal (0.00s)
--- PASS: TestFinalizarComCartaoRecusado (0.00s)
--- PASS: TestCarrinhoVazioNaoCobra (0.00s)
PASS
ok      exemplo    0.002s
```

O caso do cartão recusado seria difícil de provocar no sistema de verdade. Aqui, é um campo.

## Os três tipos mais comuns

| Tipo | Faz | Exemplo |
| --- | --- | --- |
| *Stub* | Responde sempre o que você mandou | `erro: recusado` |
| *Spy* | Anota o que pediram | `cobrou []int` |
| *Fake* | Funciona de verdade, de um jeito simplificado | Um repositório com um map |

O `cobradorFalso` é os dois primeiros juntos.

## Uma função já é um dublê

Para trocar só uma coisa, como a hora, nem precisa de interface:

```go
type Loja struct {
	Agora func() time.Time
}

func (l Loja) Aberta() bool {
	h := l.Agora().Hour()
	return h >= 8 && h < 18
}

func main() {
	as := func(h int) func() time.Time {
		return func() time.Time { return time.Date(2026, 12, 27, h, 0, 0, 0, time.UTC) }
	}
	fmt.Println(Loja{Agora: as(10)}.Aberta(), Loja{Agora: as(18)}.Aberta())
}
```

```text
true false
```

No programa de verdade, `Agora: time.Now`. Para interfaces grandes, há os [dublês gerados](/conceitos/mocks-gerados-no-go). (Para testar esperas e prazos, veja o [synctest](/conceitos/synctest-no-go).)

> [!nao] Dublê de tudo
>
> Se o teste confere que a função A chamou B, que chamou C, **nessa ordem**, ele copiou o código, e quebra a cada mudança. Use dublê para o que é lento, caro ou de fora. O resto, use de verdade.

> [!atencao] O banco falso mente
>
> Um map não tem chave repetida recusada, nem transação, nem ordem de colunas. Para a camada que fala com o banco, teste com um **banco de verdade**, descartável. O [Testcontainers](/conceitos/testcontainers) sobe um PostgreSQL só para o teste. O passo a passo está em [testes com banco](/conceitos/testes-com-banco-no-go).
