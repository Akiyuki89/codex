> [!definicao]
>
> Uma **goroutine** é uma função que roda **ao mesmo tempo** que o resto do programa. Você a cria escrevendo **`go`** antes da chamada.

> [!analogia] O ajudante da oficina
>
> Você tem dez pneus para trocar. Sozinho, faz um de cada vez. Então chama um ajudante: “**troque aquele**”, e volta ao seu serviço sem esperar. Go deixa você chamar milhares de ajudantes. Cada um ocupa pouco espaço e sabe uma tarefa só.

```animacao
ajudantes-da-oficina-go
```

## Chamar um ajudante

```go
func trocarPneu(n int) {
	time.Sleep(10 * time.Millisecond) // finge que dá trabalho
	fmt.Println("pneu", n, "pronto")
}

func main() {
	go trocarPneu(1) // manda fazer e segue em frente
	fmt.Println("atendendo o próximo cliente")

	time.Sleep(50 * time.Millisecond) // só para este exemplo
}
```

```text
atendendo o próximo cliente
pneu 1 pronto
```

A segunda mensagem saiu **antes**. O programa não esperou o pneu.

## O engano número um

```go main.go
package main

import "fmt"

func main() {
	go fmt.Println("terminei!")
}
```

Rode: quase sempre, **nada aparece**. Quando a `main` termina, o programa acaba, e os ajudantes vão embora no meio do serviço. Ninguém avisa.

O `time.Sleep` do primeiro exemplo é um remendo: você chuta um tempo e torce. O certo é **esperar de verdade**, com [WaitGroup](/conceitos/waitgroup-no-go):

```go
var grupo sync.WaitGroup

for n := range 3 {
	grupo.Go(func() {
		time.Sleep(time.Duration(n) * 10 * time.Millisecond)
		fmt.Println("pneu", n+1)
	})
}

grupo.Wait() // espera todos
fmt.Println("fechando a oficina")
```

```text
pneu 1
pneu 2
pneu 3
fechando a oficina
```

## Concorrência ou paralelismo?

| | Concorrência | Paralelismo |
| --- | --- | --- |
| Ideia | **Organizar** várias tarefas em andamento | **Executar** várias no mesmo instante |
| Na cozinha | Um cozinheiro cuida de três panelas | Três cozinheiros, uma panela cada |
| Precisa de | Tarefas separadas | Mais de um núcleo no processador |

Você escreve a concorrência. O Go decide o paralelismo, de acordo com os núcleos da máquina. O [scheduler](/conceitos/scheduler-do-go) distribui os ajudantes.

## Por que são leves

Uma *thread* do sistema costuma reservar memória na casa dos megabytes. Uma goroutine começa com uns **2 KB** e cresce se precisar. Dez mil ajudantes cabem com folga:

```go
var grupo sync.WaitGroup
var total atomic.Int64

for range 10_000 {
	grupo.Go(func() { total.Add(1) })
}
grupo.Wait()
fmt.Println(total.Load())
```

```text
10000
```

## A ordem não existe

Rode várias goroutines e a ordem muda a cada vez. Se o seu programa só funciona quando a primeira termina antes da segunda, falta uma combinação entre elas. Essa combinação é o [channel](/conceitos/channels-no-go).

> [!nao] Ajudante sem dono
>
> Antes de escrever `go`, responda: **quando ela termina?** e **quem espera por ela?**. Sem resposta, você está criando um [vazamento](/conceitos/vazamento-de-goroutines).

> [!atencao] O valor de retorno se perde
>
> `go calcular()` joga fora o que a função devolve, inclusive o erro. Para receber, o ajudante precisa pôr o resultado em algum lugar: um channel, uma posição de um slice ou um [errgroup](/conceitos/errgroup-no-go).
