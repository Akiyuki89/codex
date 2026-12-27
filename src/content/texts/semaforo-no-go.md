> [!definicao]
>
> Um **semáforo** limita **quantos** fazem algo ao mesmo tempo. Ele guarda um número de vagas. Quem chega **ocupa**, e quem sai **devolve**. Um [mutex](/conceitos/mutex-e-rwmutex) é o caso de uma vaga só.

> [!analogia] O estacionamento
>
> A placa diz: **10 vagas**. Um carro ocupa uma. O caminhão ocupa **três**. Se só há duas livres, o caminhão espera na entrada, mesmo que um carro coubesse ali. Quando sai, ele devolve as três de uma vez.

```animacao
estacionamento-go
```

## Vagas iguais: um channel

```go
vagas := make(chan struct{}, 2)
var g sync.WaitGroup
var agora, maximo atomic.Int32

for range 6 {
	g.Go(func() {
		vagas <- struct{}{}        // ocupa
		defer func() { <-vagas }() // devolve

		n := agora.Add(1)
		for m := maximo.Load(); n > m && !maximo.CompareAndSwap(m, n); m = maximo.Load() {
		}
		time.Sleep(5 * time.Millisecond) // o trabalho
		agora.Add(-1)
	})
}
g.Wait()
fmt.Println("no máximo ao mesmo tempo:", maximo.Load())
```

```text
no máximo ao mesmo tempo: 2
```

O channel nem carrega informação: o que conta é o **buffer** cheio ou vazio.

## Vagas com peso

Processar uma foto de celular e um cartaz de 200 MB não é a mesma coisa. O módulo `golang.org/x/sync/semaphore` deixa cada um pedir **o tanto** de que precisa:

```go main.go
package main

import (
	"context"
	"fmt"
	"sync"
	"time"

	"golang.org/x/sync/semaphore"
)

func main() {
	memoria := semaphore.NewWeighted(100) // 100 MB para dividir
	ctx := context.Background()

	imagens := map[string]int64{"foto": 10, "banner": 40, "cartaz": 80}

	var g sync.WaitGroup
	for nome, mb := range imagens {
		g.Go(func() {
			if err := memoria.Acquire(ctx, mb); err != nil {
				fmt.Println(nome, "desistiu:", err)
				return
			}
			defer memoria.Release(mb)
			time.Sleep(10 * time.Millisecond) // foto e banner cabem juntos; cartaz e banner, não
		})
	}
	g.Wait()
	fmt.Println("tudo devolvido:", memoria.TryAcquire(100))
}
```

```text
tudo devolvido: true
```

O limite deixou de ser “três tarefas” e virou “100 MB”, que é o que de fato acaba na máquina.

## Esperar só um pouco

```go main.go
package main

import (
	"context"
	"fmt"
	"time"

	"golang.org/x/sync/semaphore"
)

func main() {
	vagas := semaphore.NewWeighted(1)
	fmt.Println("primeiro:", vagas.TryAcquire(1)) // não espera: sim ou não
	fmt.Println("segundo:", vagas.TryAcquire(1))

	ctx, cancelar := context.WithTimeout(context.Background(), 20*time.Millisecond)
	defer cancelar()
	fmt.Println("terceiro:", vagas.Acquire(ctx, 1)) // espera até o prazo
}
```

```text
primeiro: true
segundo: false
terceiro: context deadline exceeded
```

Num servidor, isso vira uma resposta educada: não conseguiu vaga em dois segundos, devolva **503** em vez de empilhar gente na porta.

## Qual limitador

| Quero limitar | Use |
| --- | --- |
| Quantos rodam juntos, com erro e cancelamento | [errgroup](/conceitos/errgroup-no-go) com `SetLimit` |
| Quantos rodam juntos, em vários pontos do código | Semáforo de channel |
| Memória, conexões ou outro recurso com tamanhos diferentes | `semaphore.Weighted` |
| Quantos **por segundo** | [Rate limiting](/conceitos/rate-limiting-no-go) |
| Uma fila longa, com poucos trabalhadores fixos | [Worker pool](/conceitos/worker-pool-no-go) |

> [!sim] Ocupe antes de abrir a goroutine, se a lista é enorme
>
> Com um milhão de itens e o `Acquire` **dentro** da goroutine, você cria um milhão delas, quase todas paradas. Com ele **antes** do `go`, só existem as que têm vaga.

> [!nao] Pedir mais do que existe
>
> `Acquire(ctx, 200)` num semáforo de 100 nunca vai conseguir. Ele espera até o context acabar. Se o tamanho vem de fora, limite antes: `min(mb, 100)`.

> [!atencao] O grande não morre de fome
>
> O `Weighted` atende na ordem de chegada. Se o caminhão está na frente, os carros esperam atrás dele, mesmo com uma vaga livre. Sem isso, um fluxo constante de carros pequenos deixaria o caminhão na porta para sempre.
