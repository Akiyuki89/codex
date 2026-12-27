> [!definicao]
>
> O ***scheduler*** (escalonador) é a parte do Go que decide **qual goroutine roda agora**. O **`GOMAXPROCS`** é quantas podem rodar **no mesmo instante**.

> [!analogia] O salão com quatro cadeiras
>
> O salão tem **quatro cadeiras** e cem clientes. A gerente senta quem está pronto. Quem está esperando a tinta agir **levanta** e vai para o sofá, e a cadeira atende outro. Quando a tinta fica pronta, a pessoa volta para a fila. Cem clientes, quatro cadeiras, e nenhuma vazia.

```animacao
salao-de-quatro-cadeiras-go
```

## As três peças

| Letra | O que é | No salão |
| --- | --- | --- |
| **G** | A goroutine | O cliente |
| **M** | A *thread* do sistema operacional | O cabeleireiro |
| **P** | A vaga para rodar. Há `GOMAXPROCS` delas | A cadeira |

Cada cadeira tem a sua fila. Se uma fica vazia, ela **pega metade da fila** da vizinha. Uma goroutine que demora demais é interrompida depois de uns 10 ms, para ninguém monopolizar.

## Dez mil goroutines, quantas threads?

```go
fmt.Println("cadeiras:", runtime.GOMAXPROCS(0))

var grupo sync.WaitGroup
for range 10_000 {
	grupo.Go(func() { time.Sleep(50 * time.Millisecond) })
}
time.Sleep(20 * time.Millisecond)
fmt.Println("goroutines:", runtime.NumGoroutine())
grupo.Wait()

threads := pprof.Lookup("threadcreate").Count()
fmt.Println("poucas threads:", threads < 30)
```

```text
cadeiras: 6
goroutines: 10001
poucas threads: true
```

Dez mil esperas não ocuparam cadeira nenhuma. É por isso que um servidor em Go atende milhares de conexões com meia dúzia de threads.

## Ajudar de verdade: conta ou espera?

| O trabalho é… | Mais goroutines que GOMAXPROCS ajudam? |
| --- | --- |
| **Conta** (imagem, criptografia) | Não. Há tantas cadeiras quantas há |
| **Espera** (rede, banco) | Sim. Quem espera não ocupa cadeira |

Para conta, um [worker pool](/conceitos/worker-pool-no-go) com `runtime.GOMAXPROCS(0)` ajudantes é um bom começo.

## No contêiner

Um computador com 64 processadores roda o seu contêiner com limite de **2 CPUs**. Até o Go 1.24, o programa via os 64 e abria 64 cadeiras. O sistema então o **freava** a toda hora, e os pedidos demoravam sem explicação.

Desde o **Go 1.25**, no Linux, ele lê o limite do contêiner. Este programa mostra isso:

```go main.go
package main

import (
	"fmt"
	"runtime"
)

func main() {
	fmt.Println("máquina:", runtime.NumCPU(), "GOMAXPROCS:", runtime.GOMAXPROCS(0))
}
```

O mesmo executável, com três limites:

```bash
docker run --rm --cpus 2 minha-app
docker run --rm --cpus 0.5 minha-app
docker run --rm --cpus 0.5 -e GOMAXPROCS=1 minha-app
```

```text
máquina: 16 GOMAXPROCS: 2
máquina: 16 GOMAXPROCS: 2
máquina: 16 GOMAXPROCS: 1
```

Dois detalhes: com limite abaixo de 2, ele usa **2**, para sempre haver algum paralelismo. E ele **confere de novo** de tempos em tempos, se o limite mudar com o programa no ar.

> [!sim] Aposente o pacote automaxprocs
>
> Em projetos anteriores ao 1.25, era comum importar `go.uber.org/automaxprocs` para isso. Com o `go.mod` em 1.25 ou mais, o Go já faz.

> [!nao] Fixar GOMAXPROCS por palpite
>
> Colocar 100 não deixa cem vezes mais rápido: há mais gente do que cadeira, e elas só trocam de lugar. Deixe o padrão e mude só com medição.

> [!atencao] Limite ou pedido
>
> O Go olha o **limite** de CPU (`limits.cpu` no Kubernetes), e não o pedido mínimo (`requests.cpu`). Sem limite definido, ele usa todos os processadores da máquina.
