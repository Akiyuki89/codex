> [!definicao]
>
> No **teste em tabela**, cada linha é um caso: um nome, a entrada e o resultado esperado. Um laço passa por todas. O **`t.Run`** transforma cada linha num **subteste** com nome próprio.

> [!analogia] A prova com gabarito
>
> O professor não escreve um texto para corrigir cada questão. Ele tem uma **folha com duas colunas**: questão e resposta certa. Desce o dedo e compara. Questão nova? Mais uma linha no gabarito.

```animacao
prova-com-gabarito-go
```

## A tabela

```go frete.go
package loja

import "errors"

var ErrPeso = errors.New("peso inválido")

// Frete devolve o preço em centavos. Acima de 100 reais de compra, é grátis.
func Frete(pesoKg, compra int) (int, error) {
	switch {
	case pesoKg <= 0:
		return 0, ErrPeso
	case compra >= 10_000:
		return 0, nil
	case pesoKg <= 5:
		return 1_500, nil
	}
	return 1_500 + (pesoKg-5)*200, nil
}
```

```go frete_test.go
package loja

import (
	"errors"
	"testing"
)

func TestFrete(t *testing.T) {
	casos := []struct {
		nome   string
		peso   int
		compra int
		quero  int
		erro   error
	}{
		{nome: "leve", peso: 2, compra: 5_000, quero: 1_500},
		{nome: "no limite do peso", peso: 5, compra: 5_000, quero: 1_500},
		{nome: "um quilo a mais", peso: 6, compra: 5_000, quero: 1_700},
		{nome: "grátis", peso: 30, compra: 10_000, quero: 0},
		{nome: "peso zero", peso: 0, compra: 5_000, erro: ErrPeso},
	}

	for _, c := range casos {
		t.Run(c.nome, func(t *testing.T) {
			obtido, err := Frete(c.peso, c.compra)
			if !errors.Is(err, c.erro) {
				t.Fatalf("erro = %v, esperado %v", err, c.erro)
			}
			if obtido != c.quero {
				t.Errorf("Frete(%d, %d) = %d, esperado %d", c.peso, c.compra, obtido, c.quero)
			}
		})
	}
}
```

```bash
go test -v
```

```text
=== RUN   TestFrete
=== RUN   TestFrete/leve
=== RUN   TestFrete/no_limite_do_peso
=== RUN   TestFrete/um_quilo_a_mais
=== RUN   TestFrete/grátis
=== RUN   TestFrete/peso_zero
--- PASS: TestFrete (0.00s)
    --- PASS: TestFrete/leve (0.00s)
    --- PASS: TestFrete/no_limite_do_peso (0.00s)
…
```

A tabela mostra **as regras** da função. Quem chega ao projeto lê as cinco linhas e entende o frete.

## Rodar um caso só

O nome do subteste entra depois da barra. Espaços viram sublinhado:

```bash
go test -v -run 'TestFrete/um_quilo'
```

```text
=== RUN   TestFrete
=== RUN   TestFrete/um_quilo_a_mais
--- PASS: TestFrete (0.00s)
    --- PASS: TestFrete/um_quilo_a_mais (0.00s)
PASS
ok      exemplo    0.002s
```

## Por que nomear os campos

`{"leve", 2, 5000, 1500, nil}` também compila. Daqui a um mês, ninguém lembra qual número é qual. Com os nomes, o que não importa naquele caso pode ficar de fora: o `erro` vazio já é `nil`.

## Ao mesmo tempo

Quando os casos demoram e não dividem nada, `t.Parallel()` no começo do subteste os roda juntos:

```go lento_test.go
package loja

import (
	"testing"
	"time"
)

func TestLento(t *testing.T) {
	for _, nome := range []string{"a", "b", "c", "d"} {
		t.Run(nome, func(t *testing.T) {
			t.Parallel()
			time.Sleep(100 * time.Millisecond)
		})
	}
}
```

```bash
go test -run TestLento -parallel 4
```

```text
PASS
ok      exemplo    0.102s
```

Quatro esperas de 0,1 segundo, e o total não chegou perto de 0,4.

> [!nao] Paralelo com coisa dividida
>
> Se dois testes usam o mesmo arquivo, a mesma tabela do banco ou uma variável global, em paralelo eles brigam, e a falha aparece **às vezes**. Dê a cada um a própria pasta com `t.TempDir()`.

## Quando a tabela atrapalha

Se cada linha precisa de um `if` diferente dentro do laço, ou de seis campos que só um caso usa, separe em **duas funções de teste**. A tabela serve para o mesmo caminho com dados diferentes.

> [!atencao] O caso que faltava
>
> Achou um defeito em produção? Antes de consertar, ponha uma linha na tabela que o **reproduz** e veja o teste falhar. Depois conserte. Aquele defeito nunca mais volta sem avisar.
