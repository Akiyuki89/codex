> [!definicao]
>
> Cada valor mora num de dois lugares. A **pilha** (*stack*) é o espaço da função, que some quando ela termina. O ***heap*** é um espaço comum, que o [coletor de lixo](/conceitos/coletor-de-lixo-do-go) limpa. A **escape analysis** é o compilador decidindo qual dos dois usar.

> [!analogia] A mesa e o depósito
>
> Você trabalha com os papéis na **mesa**. Ao sair, passa o braço, e ela fica limpa: não custa nada. Já o que **outra pessoa vai usar depois** vai para o **depósito**, com etiqueta. Alguém terá de passar lá, de tempos em tempos, para ver o que ainda serve.

```animacao
mesa-e-deposito-go
```

## Quem escapa

```go main.go
package main

import "fmt"

type Ponto struct{ X, Y int }

func somar() int {
	p := Ponto{1, 2} // só esta função usa
	return p.X + p.Y
}

func criar() *Ponto {
	p := Ponto{1, 2} // quem chamou vai usar depois
	return &p
}

func main() {
	fmt.Println(somar())
	fmt.Println(criar().X)
}
```

Pergunte ao compilador o que ele decidiu:

```bash
go build -gcflags='-m -l' . 2>&1 | grep -v '^#'
```

```text
./main.go:13:2: moved to heap: p
./main.go:18:13: ... argument does not escape
./main.go:18:19: somar() escapes to heap
./main.go:19:13: ... argument does not escape
./main.go:19:21: criar().X escapes to heap
```

O `p` de `criar` foi **movido para o heap**: o endereço dele saiu da função, e a mesa seria limpa cedo demais. O de `somar` nem foi citado: ficou na pilha.

Os outros dois são os números passados ao `Println`. Ele recebe `any`, e guardar um valor numa interface costuma levá-lo ao heap.

> Em C, devolver o endereço de uma variável local é um defeito grave. Em Go, é normal e seguro, por causa desta análise.

## Os motivos mais comuns

| O valor escapa quando… | Exemplo |
| --- | --- |
| O endereço sai da função | `return &p` |
| É guardado em algo que vive mais | `cache[id] = &p` |
| Entra numa interface | `fmt.Println(x)` |
| Uma goroutine ou closure o segura | `go func() { usa(x) }()` |
| O tamanho só se sabe na hora | `make([]byte, n)` com `n` grande |

## Quanto custa

```go custo_test.go
package main

import "testing"

var guardado *Ponto

func BenchmarkPilha(b *testing.B) {
	for b.Loop() {
		somar()
	}
}

func BenchmarkHeap(b *testing.B) {
	for b.Loop() {
		guardado = criar()
	}
}
```

```bash
go test -bench=. -benchmem
```

```text
BenchmarkPilha-6       1000000000             0.4399 ns/op           0 B/op           0 allocs/op
BenchmarkHeap-6        156617767             7.588 ns/op          16 B/op           1 allocs/op
```

São nanossegundos. Um pedido desses não importa. **Milhões por segundo**, sim, porque cada um deixa trabalho para o coletor.

## Ponteiro nem sempre é mais rápido

É comum pensar: “vou devolver ponteiro para não copiar”. Copiar uma struct de poucos campos é quase de graça. O ponteiro pode forçar o heap e sair mais caro.

| Use valor | Use ponteiro |
| --- | --- |
| Struct pequena, que só se lê | Precisa [alterar o original](/conceitos/ponteiros-no-go) |
| Coisas como ponto, preço, data | Struct grande, ou com trava dentro |

> [!sim] Dar o tamanho de antemão
>
> `make([]T, 0, 100)` faz um pedido só, em vez de vários enquanto cresce. É o ganho mais barato que existe, e deixa o código igual.

> [!nao] Torcer o código para fugir do heap
>
> Primeiro meça com [benchmark](/conceitos/benchmarks-no-go) e [pprof](/conceitos/pprof-no-go). Na maioria dos programas, o gargalo é o banco, e não a pilha.

> [!atencao] A pilha cresce sozinha
>
> Cada goroutine começa com uma pilha pequena, de alguns KB, e o Go a aumenta quando falta. Por isso dá para ter dezenas de milhares delas, e uma recursão funda não estoura cedo.
