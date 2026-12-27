> [!definicao]
>
> ***Fuzzing*** é um teste em que o **Go inventa as entradas**. Você escreve uma **regra** que deve valer sempre, e ele tenta milhares de combinações esquisitas até achar uma que a quebre.

> [!analogia] A criança e o brinquedo novo
>
> O fabricante testou o carrinho rodando na mesa. A criança **morde**, joga da escada, põe na água e enfia massinha no motor. Em dez minutos, ela descobre o que o engenheiro não imaginou em um mês. O fuzzing é essa criança, com muita energia e sem cansaço.

```animacao
crianca-e-o-brinquedo-go
```

## A função que parece certa

Inverter um texto. Funciona com “gol”, com “casa”:

```go inverter.go
package texto

func Inverter(s string) string {
	b := []byte(s)
	for i, j := 0, len(b)-1; i < j; i, j = i+1, j-1 {
		b[i], b[j] = b[j], b[i]
	}
	return string(b)
}
```

Que **regra** vale para qualquer texto? Se a entrada é um texto válido, a saída também é. E inverter duas vezes devolve o original.

```go inverter_test.go
package texto

import (
	"testing"
	"unicode/utf8"
)

func FuzzInverter(f *testing.F) {
	f.Add("gol") // exemplos para começar
	f.Add("casa 12")

	f.Fuzz(func(t *testing.T, s string) {
		invertido := Inverter(s)
		if utf8.ValidString(s) && !utf8.ValidString(invertido) {
			t.Errorf("%q virou um texto quebrado: %q", s, invertido)
		}
		if volta := Inverter(invertido); volta != s {
			t.Errorf("ida e volta: %q virou %q", s, volta)
		}
	})
}
```

## Soltar a criança

```bash
go test -fuzz=FuzzInverter -fuzztime=20s
```

```text
--- FAIL: FuzzInverter (0.02s)
    --- FAIL: FuzzInverter (0.00s)
        inverter_test.go:15: "պ" virou um texto quebrado: "\xba\xd5"
FAIL
FAIL    exemplo    0.023s
```

Ele achou sozinho o que faltou no seu teste: uma **letra de mais de um byte**. A função troca bytes, e letras com acento têm [dois ou mais](/conceitos/strings-bytes-e-runes). E ele ainda **encolheu** a entrada até sobrar a menor que quebra.

## O conserto

```go inverter.go
package texto

import "unicode/utf8"

func Inverter(s string) string {
	if !utf8.ValidString(s) {
		return s
	}
	r := []rune(s)
	for i, j := 0, len(r)-1; i < j; i, j = i+1, j-1 {
		r[i], r[j] = r[j], r[i]
	}
	return string(r)
}
```

```bash
go test
ls testdata/fuzz
```

```text
PASS
ok      exemplo    0.002s
FuzzInverter
```

A entrada culpada ficou em `testdata/fuzz`. De agora em diante, todo `go test` comum a repete. Guarde essa pasta no Git.

## Boas regras para conferir

| Regra | Exemplo |
| --- | --- |
| Nunca dá panic | Todo leitor de formato |
| Ida e volta | Codificar e decodificar devolve o mesmo |
| Dois caminhos concordam | A versão rápida e a versão óbvia |
| Sempre dentro de um limite | O resultado nunca passa de 100 |

## Como encaixar no dia a dia

- No `go test` comum, rodam só os exemplos: é rápido.
- Com `-fuzz`, ele procura **para sempre**. Ponha um `-fuzztime`.
- Um pacote e uma função de fuzz por vez.
- Uma boa rotina é deixar alguns minutos por noite na integração contínua.

> [!nao] Fuzz em cima do banco ou da rede
>
> São milhares de chamadas por segundo. Aponte para funções que só dependem da entrada.

> [!atencao] Só alguns tipos entram
>
> A função aceita `string`, `[]byte`, `bool`, `rune`, números inteiros e de ponto flutuante. Para testar uma struct, receba os campos separados e monte lá dentro. Ou receba `[]byte` e passe pelo seu próprio leitor de JSON.
