> [!definicao]
>
> Um ***benchmark*** é uma medição de velocidade que roda a mesma função **muitas vezes** e calcula a média. Fica junto dos testes, numa função que começa com `Benchmark`.

> [!analogia] A receita cronometrada
>
> “O caldo em cubo é mais rápido que o caseiro?” Fazer **uma** vez cada não responde: num dia o fogão estava quente, no outro o telefone tocou. Você faz **trinta vezes** cada um, na mesma cozinha, e compara as médias. E anota também quantas panelas sujou.

```animacao
receita-cronometrada-go
```

## Duas formas de juntar textos

```go juntar.go
package texto

import "strings"

func ComMais(partes []string) string {
	s := ""
	for _, p := range partes {
		s += p // cria um texto novo a cada volta
	}
	return s
}

func ComBuilder(partes []string) string {
	var b strings.Builder
	for _, p := range partes {
		b.WriteString(p)
	}
	return b.String()
}
```

```go juntar_test.go
package texto

import (
	"slices"
	"testing"
)

var partes = slices.Repeat([]string{"palavra "}, 200) // fora da medição

func BenchmarkComMais(b *testing.B) {
	for b.Loop() {
		ComMais(partes)
	}
}

func BenchmarkComBuilder(b *testing.B) {
	for b.Loop() {
		ComBuilder(partes)
	}
}
```

```bash
go test -bench=. -benchmem
```

```text
BenchmarkComMais-6             33498         35009 ns/op      169709 B/op         199 allocs/op
BenchmarkComBuilder-6         839193          1398 ns/op        5368 B/op          10 allocs/op
```

## Como ler a linha

| Coluna | Diz |
| --- | --- |
| `-6` no nome | Quantos processadores o Go usou |
| Primeiro número | Quantas vezes rodou |
| `ns/op` | Nanossegundos por vez. Um milhão deles é 1 ms |
| `B/op` | Bytes de memória pedidos por vez |
| `allocs/op` | Quantos **pedidos de memória** por vez |

O `+=` pediu memória a cada volta, quase 200 vezes. O `Builder` cresce em saltos e pede poucas. Menos pedidos, menos trabalho para o [coletor de lixo](/conceitos/coletor-de-lixo-do-go).

## O que o b.Loop resolve

Apareceu no Go 1.24. Em código antigo você verá `for i := 0; i < b.N; i++`. O novo tem duas vantagens:

- O que vem **antes** do laço, como preparar dados, não conta no tempo.
- O compilador não pode **jogar fora** a chamada por achar que ninguém usa o resultado. No jeito antigo, isso gerava benchmarks de 0,3 ns que não mediam nada.

## Comparar de verdade

Uma rodada só mente. Rode dez e deixe a ferramenta `benchstat` fazer a conta. Instale com `go install golang.org/x/perf/cmd/benchstat@latest`.

```bash
go test -bench=ComMais -count=10 -benchtime=200ms > antes.txt
```

Troque o corpo do `ComMais` pelo do `ComBuilder` e meça de novo:

```bash
go test -bench=ComMais -count=10 -benchtime=200ms > depois.txt
benchstat antes.txt depois.txt
```

```text
          │    sec/op     │   sec/op     vs base                │
ComMais-6   37.549µ ± 12%   1.454µ ± 4%  -96.13% (p=0.000 n=10)
```

A última coluna é a variação, e o `p` mostra a chance de ser só acaso: abaixo de 0,05, dá para confiar. Se aparecer um `~`, **não houve diferença** que se possa afirmar.

## Vários tamanhos

Uma função pode ganhar com 10 itens e perder com 10 mil. Use [subtestes](/conceitos/testes-em-tabela-no-go):

```go tamanhos_test.go
package texto

import (
	"fmt"
	"slices"
	"testing"
)

func BenchmarkTamanhos(b *testing.B) {
	for _, n := range []int{10, 1000} {
		lista := slices.Repeat([]string{"x"}, n)
		b.Run(fmt.Sprintf("n=%d", n), func(b *testing.B) {
			for b.Loop() {
				ComBuilder(lista)
			}
		})
	}
}
```

```bash
go test -bench=Tamanhos
```

```text
BenchmarkTamanhos/n=10-6             19443316            60.18 ns/op
BenchmarkTamanhos/n=1000-6             444688          2556 ns/op
```

> [!sim] Meça só o que importa
>
> Antes do benchmark, use o [pprof](/conceitos/pprof-no-go) para saber **qual** função pesa. Deixar dez vezes mais rápida uma função que gasta 1% do tempo não muda nada para quem usa.

> [!nao] Confiar no computador ocupado
>
> Navegador aberto, bateria no modo econômico, máquina compartilhada: tudo isso balança o número. Feche o resto e repita.

> [!atencao] As medidas valem para a sua máquina
>
> Os números desta página são de um computador. No seu, serão outros. O que costuma se repetir é a **proporção** entre as duas versões, medidas lado a lado.
