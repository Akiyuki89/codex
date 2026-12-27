> [!definicao]
>
> Uma **corrida de dados** (*data race*) acontece quando duas [goroutines](/conceitos/goroutines) acessam o **mesmo** dado ao mesmo tempo, **uma delas escreve** e não há nada coordenando. O **detector** do Go encontra isso com a opção `-race`.

> [!analogia] Dois escrevendo na mesma lousa
>
> Um apaga o 10 para escrever 11. O outro também leu 10, e também escreve 11. A lousa diz 11, e deveria dizer 12. Ninguém viu nada de errado, porque cada um fez a sua parte certinho. A **câmera** da sala mostraria os dois na lousa no mesmo segundo.

```animacao
dois-na-mesma-lousa-go
```

## O flagra

```go main.go
package main

import (
	"fmt"
	"sync"
)

func main() {
	var grupo sync.WaitGroup
	vendas := 0

	for range 2 {
		grupo.Go(func() {
			vendas++ // ler, somar e gravar
		})
	}
	grupo.Wait()
	fmt.Println(vendas)
}
```

```bash
go run -race .
```

```text
==================
WARNING: DATA RACE
Read at 0x00c0000180b8 by goroutine 9:
  main.main.func1()
      /home/ana/data-race-no-go/main.go:14 +0x2e

Previous write at 0x00c0000180b8 by goroutine 8:
  main.main.func1()
      /home/ana/data-race-no-go/main.go:14 +0x44

Goroutine 9 (running) created at:
  sync.(*WaitGroup).Go()
      /usr/local/go/src/sync/waitgroup.go:238 +0x72

Goroutine 8 (finished) created at:
  sync.(*WaitGroup).Go()
      /usr/local/go/src/sync/waitgroup.go:238 +0x72
==================
2
Found 1 data race(s)
exit status 66
```

## Como ler o relatório

| Trecho | Diz |
| --- | --- |
| `Read at` ou `Write at` | O que uma goroutine estava fazendo, e em qual linha |
| `Previous write at` | O que a outra tinha feito no mesmo endereço |
| `Goroutine … created at` | Onde cada uma nasceu |

As duas primeiras apontam `main.go:14`. É o `vendas++`.

Sem o `-race`, o programa imprime `2` quase sempre. **Quase.** É por isso que esse defeito passa pelos testes e aparece no dia de maior movimento.

## Os consertos

```go
var grupo sync.WaitGroup
var vendas atomic.Int64

for range 2 {
	grupo.Go(func() { vendas.Add(1) })
}
grupo.Wait()
fmt.Println(vendas.Load())
```

```text
2
```

| Conserto | Quando |
| --- | --- |
| [Atomic](/conceitos/atomic-once-e-pool) | É um contador ou uma bandeira |
| [Mutex](/conceitos/mutex-e-rwmutex) | São vários campos, um map ou uma lista |
| [Channel](/conceitos/channels-no-go) | O dado pode ser entregue a um dono só |
| Cada um com a sua cópia | Dá para juntar tudo no fim |

## Onde ela se esconde

- [ ] Um map lido por muitos e escrito por um.
- [ ] Uma variável de fora usada dentro da função do `go`.
- [ ] Um `append` no mesmo slice, por várias goroutines.
- [ ] Um campo que um pedido HTTP grava e outro lê.
- [ ] Um `bool` do tipo “pode parar”, lido num laço.

O servidor HTTP cria **uma goroutine por pedido**. Então todo dado guardado na struct do servidor é compartilhado, mesmo que você nunca tenha escrito `go`.

> [!sim] Ligue nos testes
>
> `go test -race ./...` no seu computador e na integração contínua. O programa fica mais lento e usa mais memória com o detector, então ele não costuma ir para produção.

> [!nao] É só um contador, não tem problema
>
> Não existe corrida inofensiva. O compilador e o processador podem reorganizar leituras e escritas contando que não há disputa. O resultado pode ser um valor que ninguém gravou.

> [!atencao] Silêncio não é atestado
>
> O detector observa o que **rodou**. Se o teste não passou por aquele caminho, ou se as goroutines não se cruzaram, ele não tem o que dizer. Um aviso dele, porém, é sempre verdadeiro.
