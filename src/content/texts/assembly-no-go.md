> [!definicao]
>
> O processador só entende **instruções** muito pequenas: copie isto, some aquilo, pule se for zero. **Assembly** é a forma escrita dessas instruções. O compilador traduz o seu Go para elas.

> [!analogia] A receita para o robô
>
> Para uma pessoa, você diz “bata os ovos”. Para um braço de robô: abra a pinça, desça dez centímetros, feche, suba. É a **mesma receita**, em passos miúdos. Quase ninguém escreve assim. Mas, se o robô está lento, vale **olhar** a lista e achar o passo que ele repete à toa.

```animacao
receita-do-robo-go
```

## Ler o que saiu

```go main.go
package main

import "fmt"

//go:noinline
func Tres(v []int) int {
	return v[0] + v[1] + v[2]
}

//go:noinline
func TresComAviso(v []int) int {
	_ = v[2] // confere o maior primeiro
	return v[0] + v[1] + v[2]
}

func main() {
	fmt.Println(Tres([]int{1, 2, 3}), TresComAviso([]int{1, 2, 3}))
}
```

```bash
GOARCH=amd64 go build -trimpath -o app .
go tool objdump -s 'main.Tres$' app | awk 'NR>1 && !/NOPL/ {print $1, $4, $5, $6}'
```

```text
main.go:6 PUSHQ BP
main.go:6 MOVQ SP, BP
main.go:6 MOVQ AX, 0x10(SP)
main.go:7 TESTQ BX, BX
main.go:7 JBE 0x499e79
main.go:7 CMPQ BX, $0x1
main.go:7 JBE 0x499e74
main.go:7 MOVQ 0(AX), CX
main.go:7 ADDQ 0x8(AX), CX
main.go:7 CMPQ BX, $0x2
main.go:7 JBE 0x499e6f
main.go:7 ADDQ 0x10(AX), CX
main.go:7 MOVQ CX, AX
main.go:7 POPQ BP
main.go:7 RET
main.go:7 CALL runtime.panicBounds(SB)
main.go:7 CALL runtime.panicBounds(SB)
main.go:7 CALL runtime.panicBounds(SB)
```

As instruções são de um processador amd64, o dos PCs comuns. Num arm64, como o dos Macs novos, os nomes mudam, e a ideia é a mesma:

| Instrução | Faz |
| --- | --- |
| `MOVQ a, b` | Copia 8 bytes de a para b |
| `ADDQ a, b` | Soma a em b |
| `CMPQ` e `JBE` | Compara, e pula se for menor ou igual |
| `CALL runtime.panicBounds` | O panic de índice fora do limite |

`AX`, `BX` e `CX` são **registradores**, as gavetas dentro do processador. O slice chegou em dois deles: o endereço em `AX` e o tamanho em `BX`.

## A conferência repetida

Repare: três comparações. O Go confere **cada** índice, para nunca ler fora do slice. Na segunda função, a linha `_ = v[2]` diz ao compilador que há pelo menos três itens. Ele mesmo conta as conferências que sobraram:

```bash
go build -gcflags=-d=ssa/check_bce . 2>&1 | grep main.go
```

```text
./main.go:7:10: Found IsInBounds
./main.go:7:17: Found IsInBounds
./main.go:7:24: Found IsInBounds
./main.go:12:7: Found IsInBounds
```

Três na primeira função, **uma** na segunda. Isso só importa num laço que roda milhões de vezes. Antes de mexer, prove com um [benchmark](/conceitos/benchmarks-no-go) que há o que ganhar.

## Escrever à mão

A função é declarada em Go, **sem corpo**. O corpo mora num arquivo `.s`:

```go soma/soma.go
// Package soma tem uma função escrita em assembly, para estudo.
package soma

// Somar devolve a + b. O corpo está em soma_amd64.s.
func Somar(a, b int64) int64
```

```text soma/soma_amd64.s
#include "textflag.h"

// func Somar(a, b int64) int64
TEXT ·Somar(SB), NOSPLIT, $0-24
	MOVQ a+0(FP), AX
	ADDQ b+8(FP), AX
	MOVQ AX, ret+16(FP)
	RET
```

```go soma/soma_test.go
package soma

import "testing"

func TestSomar(t *testing.T) {
	if v := Somar(2, 40); v != 42 {
		t.Fatal(v)
	}
}
```

```bash
go vet ./soma && go test ./soma
```

```text
ok      exemplo/soma    (cached)
```

O `FP` aponta para os parâmetros: `a` no byte 0, `b` no 8, o resultado no 16. O `go vet` confere esses números com a declaração em Go.

Só que esta versão é **pior** do que `a + b`. Uma função em assembly nunca é [embutida](/conceitos/inlining-no-go) em quem chama, e é preciso escrever outra para cada processador.

## Várias contas de uma vez

O ganho de verdade vem do **SIMD**: uma instrução que soma quatro ou oito números ao mesmo tempo. O pacote `simd` oferece isso em Go comum. Ele ainda é um **experimento**, e só existe ao compilar com `GOEXPERIMENT=simd`:

```go lote/main.go
//go:build goexperiment.simd

package main

import (
	"fmt"
	"simd"
)

func Somar(v []int32) int32 {
	var parcial simd.Int32s // vários totais, lado a lado
	n := parcial.Len()
	for len(v) >= n {
		parcial = parcial.Add(simd.LoadInt32s(v))
		v = v[n:]
	}
	var total int32
	caixa := make([]int32, n)
	parcial.Store(caixa)
	for _, x := range append(caixa, v...) { // junta os totais e a sobra
		total += x
	}
	return total
}

func main() {
	v := make([]int32, 1001)
	for i := range v {
		v[i] = int32(i)
	}
	fmt.Println(Somar(v))
}
```

```bash
GOEXPERIMENT=simd go run ./lote
```

```text
500500
```

O mesmo código usa a largura que o processador tiver. Por ser experimento, a forma ainda pode mudar: não ponha numa biblioteca pública.

## Antes de chegar aqui

1. O [pprof](/conceitos/pprof-no-go) aponta esta função?
2. Dá para fazer menos trabalho, com outro algoritmo?
3. Dá para [alocar menos](/conceitos/escape-analysis-no-go)?
4. Já existe pronto? `math/bits`, `bytes`, `crypto` e `slices` usam instruções especiais por baixo.

Só depois disso faz sentido ler instruções.

> [!sim] Veja no navegador
>
> O site Compiler Explorer (godbolt.org) mostra Go de um lado e as instruções do outro, com cores ligando as linhas. Use com exemplos seus, e não com código da empresa.

> [!nao] Copiar assembly de um blog
>
> Ele costuma ser de uma versão antiga do Go, de outro processador, e sem teste. Um erro ali corrompe a memória sem dar panic. Se precisar mesmo, compare com uma versão em Go puro por [fuzzing](/conceitos/fuzzing-no-go).

> [!atencao] A maior parte já está feita
>
> Os lugares em que assembly compensa, como criptografia, somas de conferência e busca de texto, já estão na biblioteca padrão, testados em cada processador.
