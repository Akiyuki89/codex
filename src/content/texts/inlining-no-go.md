> [!definicao]
>
> Antes de gerar o executável, o compilador do Go **reescreve** o seu programa para ficar mais rápido. As duas mudanças mais úteis de conhecer são o **inlining** (embutir a função no lugar da chamada) e a **eliminação de conferências** de limite.

> [!analogia] A receita que manda para outra página
>
> “Faça o molho, **ver página 40**.” Você marca a página, vai, volta. Se o molho é só “sal e limão”, o editor escreve isso **ali mesmo** e poupa a viagem. Se o molho tem vinte passos, a receita ficaria enorme, e ele deixa na página 40.

```animacao
receita-na-outra-pagina-go
```

## Ver as decisões

```go soma.go
package soma

import "strings"

func dobro(n int) int { return n * 2 }

func Total(itens []int) int {
	t := 0
	for _, v := range itens {
		t += dobro(v)
	}
	return t
}

func Pontuar(s string, vetadas []string) int {
	pontos := 0
	for _, v := range vetadas {
		if strings.Contains(s, v) {
			return 0
		}
	}
	for i, r := range s {
		switch {
		case r >= '0' && r <= '9':
			pontos += 3
		case r >= 'A' && r <= 'Z':
			pontos += 2 + i%2
		case r == '-', r == '_', r == '.', r == ' ':
			pontos++
		default:
			pontos += len(s) - i
		}
	}
	return pontos
}
```

```bash
go build -gcflags=-m=2 . 2>&1 | grep -E 'inline|inlining' | cut -c1-90
```

```text
./soma.go:5:6: can inline dobro with cost 4 as: func(int) int { return n * 2 }
./soma.go:7:6: can inline Total with cost 22 as: func([]int) int { t := 0; for loop; retur
./soma.go:15:6: cannot inline Pontuar: function too complex: cost 147 exceeds budget 80
./soma.go:10:13: inlining call to dobro
./soma.go:18:22: inlining call to strings.Contains
./soma.go:18:22: inlining call to strings.Index
```

Cada função tem um **custo**, contado em operações. O orçamento é **80**. A `dobro` custa quase nada, e foi copiada para dentro do laço. A `Pontuar` passou, e continua sendo chamada.

## Por que isso importa

A viagem até a função custa um ou dois nanossegundos. O ganho maior vem **depois**: com o corpo à vista, o compilador enxerga mais. Ele nota contas repetidas, valores fixos e objetos que podem ficar na [pilha](/conceitos/escape-analysis-no-go).

Por isso, em Go, funções pequenas com bons nomes **não custam nada**. Não junte tudo numa função gigante “para ir mais rápido”. O efeito costuma ser o contrário.

## As conferências de limite

`s[i]` esconde uma pergunta: “`i` está dentro?”. É ela que gera o [panic](/conceitos/panic-e-recover) em vez de ler memória alheia. Quando o compilador **prova** que está dentro, a pergunta some:

```go limite.go
package soma

func Quatro(s []byte) uint32 { // linha 3
	return uint32(s[0]) | uint32(s[1])<<8 | uint32(s[2])<<16 | uint32(s[3])<<24
}

func QuatroComDica(s []byte) uint32 {
	_ = s[3] // se este cabe, os outros também
	return uint32(s[0]) | uint32(s[1])<<8 | uint32(s[2])<<16 | uint32(s[3])<<24
}

func Somar(itens []int) int {
	t := 0
	for i := range itens {
		t += itens[i]
	}
	return t
}
```

```bash
go build -gcflags=-d=ssa/check_bce . 2>&1 | grep limite
```

```text
./limite.go:4:17: Found IsInBounds
./limite.go:4:32: Found IsInBounds
./limite.go:4:50: Found IsInBounds
./limite.go:4:69: Found IsInBounds
./limite.go:8:7: Found IsInBounds
```

- A linha 4 tem **quatro** conferências, uma por posição.
- Com a dica da linha 8, sobrou **uma**.
- O `for range` não aparece: ele não precisa de nenhuma.

O pacote `encoding/binary` usa exatamente essa dica.

## Pedir para não embutir

```go
//go:noinline
func medir(n int) int { return n * 2 }

func main() { fmt.Println(medir(21)) }
```

```text
42
```

Serve em testes de desempenho e na investigação de um defeito, quando você quer ver a função na pilha. Não existe um “embuta sempre”: a decisão é do compilador. Quem o convence é o [PGO](/conceitos/pgo-no-go), com dados de uso.

## O que mais ele faz

| Mudança | Exemplo |
| --- | --- |
| Conta feita na compilação | `60 * 60 * 24` já vira `86400` |
| Código sem efeito some | Um `if` com constante falsa não vai para o executável |
| Chamada por interface vira direta | Quando ele sabe qual é o tipo concreto |
| Objeto fica na pilha | O ponteiro não sai da função |

> [!sim] Deixe o caminho comum pequeno
>
> Uma função com um atalho no começo e um corpo raro e longo não cabe no orçamento. Separe: o atalho numa função pequena, que é embutida, e o resto em outra. O `sync.Mutex.Lock` é escrito assim.

> [!nao] Escrever código estranho para agradar o compilador
>
> Cada versão do Go fica mais esperta, e o truque de hoje vira ruído amanhã. O lugar para isso é o trecho que o [perfil](/conceitos/pprof-no-go) apontou, com um comentário e um [benchmark](/conceitos/benchmarks-no-go).

> [!atencao] Depurar com tudo desligado
>
> Variáveis “otimizadas” somem do depurador. Compile com `go build -gcflags='all=-N -l'`: `-N` desliga as melhorias, e `-l`, o inlining. O [Delve](/conceitos/depurar-no-go) já faz isso quando ele mesmo compila.
