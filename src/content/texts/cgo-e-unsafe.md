> [!definicao]
>
> O **cgo** permite chamar código em **C**. O **`unsafe`** permite mexer na memória **sem a conferência** do compilador. São saídas de emergência: existem, funcionam e cobram um preço.

> [!analogia] O intérprete e a proteção da serra
>
> O **cgo** é um intérprete numa reunião com estrangeiros: resolve, mas cada frase passa por ele e demora um pouco. O **unsafe** é tirar a capa de proteção da serra para um corte difícil. Dá para fazer. E, se escorregar, ninguém segura.

```animacao
interprete-e-serra-go
```

## cgo: falar com C

O código C vai num comentário **colado** no `import "C"`:

```go main.go
package main

/*
#include <stdlib.h>
#include <string.h>

static int somar(int a, int b) { return a + b; }
*/
import "C"

import (
	"fmt"
	"unsafe"
)

func main() {
	fmt.Println(C.somar(2, 3))

	texto := C.CString("oficina") // copia para a memória do C
	defer C.free(unsafe.Pointer(texto))
	fmt.Println(C.strlen(texto))
}
```

```bash
go run .
```

```text
5
7
```

A memória do C **não** é do [coletor de lixo](/conceitos/coletor-de-lixo-do-go). O que o `CString` pediu, você devolve com `free`.

## O preço

| O que muda | Por quê |
| --- | --- |
| Precisa de um compilador C | Na sua máquina e na de quem compila |
| [Compilar para outro sistema](/conceitos/cross-compile-no-go) fica difícil | É preciso um compilador C **de lá** |
| Cada chamada custa mais | O Go troca de pilha para entrar no C |
| Um erro no C derruba tudo | Sem `panic`, sem `recover` |

Medindo a mesma soma dos dois lados. O cgo não é aceito dentro de arquivos de teste, então a função em C fica num arquivo comum:

```go somas.go
package main

/*
static int somarC(int a, int b) { return a + b; }
*/
import "C"

func SomarC(a, b int) int { return int(C.somarC(C.int(a), C.int(b))) }

//go:noinline
func SomarGo(a, b int) int { return a + b }
```

```go somas_test.go
package main

import "testing"

func BenchmarkGo(b *testing.B) {
	for b.Loop() {
		SomarGo(2, 3)
	}
}

func BenchmarkC(b *testing.B) {
	for b.Loop() {
		SomarC(2, 3)
	}
}
```

```bash
go test -bench=.
```

```text
BenchmarkGo-6       1000000000             0.6227 ns/op
BenchmarkC-6        53951222            24.07 ns/op
```

São dezenas de nanossegundos. Não faz diferença em mil chamadas grandes. Em milhões de chamadas pequenas, faz.

> [!sim] Procure antes a versão em Go
>
> Para SQLite, compressão, imagem e criptografia, já existem pacotes em Go puro. Um pouco mais lentos, às vezes, e sem nenhum desses custos.

## unsafe: o lado tranquilo

`Sizeof` só responde uma pergunta: quantos bytes ocupa. E mostra algo curioso:

```go
type Espalhada struct {
	Ativo  bool  // 1 byte
	Total  int64 // 8 bytes
	Aberto bool  // 1 byte
}
type Arrumada struct {
	Total  int64
	Ativo  bool
	Aberto bool
}

fmt.Println(unsafe.Sizeof(Espalhada{}), unsafe.Sizeof(Arrumada{}))
```

```text
24 16
```

Os mesmos campos, tamanhos diferentes. O processador gosta de números grandes em posições alinhadas, e o Go deixa **vãos** para isso. Do maior para o menor, sobra menos vão. Só importa se você guarda milhões delas.

## unsafe: o lado perigoso

Converter `[]byte` em `string` faz uma cópia. Dá para evitar, prometendo **nunca mais** alterar os bytes:

```go
b := []byte("oficina")
s := unsafe.String(unsafe.SliceData(b), len(b)) // sem cópia

b[0] = 'X' // quebrou a promessa
fmt.Println(s)
```

```text
Xficina
```

Uma string em Go **nunca muda**. Esta mudou. Todo o resto do programa confia nessa regra: chaves de map, comparações, cache. O defeito aparece longe daqui.

> [!nao] Ler num tutorial e colar
>
> Um `unsafe.Pointer` mal usado pode funcionar por meses e falhar numa atualização do Go. O `go vet` pega parte. Se precisar mesmo, isole numa função pequena, com o motivo e um teste.

> [!atencao] Quem usa de verdade
>
> A própria biblioteca padrão e pacotes que conversam com o sistema operacional. Num serviço comum, o número esperado de `import "unsafe"` é zero.
