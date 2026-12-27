> [!definicao]
>
> O pacote **`testing/synctest`**, estável desde o Go 1.25, roda um teste dentro de uma **bolha** com **relógio falso**. O tempo pula para a frente quando todas as goroutines da bolha estão paradas, esperando.

> [!analogia] O filme acelerado da flor
>
> Uma flor leva dias para abrir. No documentário, você vê em **três segundos**, porque as horas em que nada acontece foram cortadas. A flor não abriu mais rápido: o filme pulou a espera. O synctest faz isso com o seu teste.

```animacao
filme-da-flor-go
```

## O teste que ninguém gosta

Como testar “a sessão expira em 30 minutos”? Esperar 30 minutos não dá. Trocar por 30 milissegundos deixa o teste **nervoso**: numa máquina lenta, ele falha à toa.

## Dentro da bolha

```go sessao.go
package sessao

import (
	"sync"
	"time"
)

type Sessao struct {
	mu    sync.Mutex
	ativa bool
}

// Nova cria uma sessão que expira sozinha depois do prazo.
func Nova(prazo time.Duration) *Sessao {
	s := &Sessao{ativa: true}
	time.AfterFunc(prazo, func() {
		s.mu.Lock()
		defer s.mu.Unlock()
		s.ativa = false
	})
	return s
}

func (s *Sessao) Ativa() bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.ativa
}
```

```go sessao_test.go
package sessao

import (
	"testing"
	"testing/synctest"
	"time"
)

func TestExpiraEm30Minutos(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		s := Nova(30 * time.Minute)

		time.Sleep(30*time.Minute - time.Nanosecond)
		synctest.Wait()
		if !s.Ativa() {
			t.Error("expirou cedo demais")
		}

		time.Sleep(time.Nanosecond)
		synctest.Wait()
		if s.Ativa() {
			t.Error("devia ter expirado")
		}
	})
}
```

```bash
go test -v
```

```text
=== RUN   TestExpiraEm30Minutos
--- PASS: TestExpiraEm30Minutos (0.00s)
PASS
ok      exemplo    0.002s
```

Trinta minutos conferidos com precisão de **um nanossegundo**, num instante. E sem “às vezes falha”.

## As duas peças

- **`synctest.Test`** cria a bolha. Ali dentro, `time.Now`, `Sleep`, `After` e os prazos do [context](/conceitos/context-no-go) usam o relógio falso.
- **`synctest.Wait`** espera até que todas as outras goroutines da bolha estejam **paradas de vez**. É o jeito de dizer “deixe todo mundo terminar o que estava fazendo”.

O par “dormir e esperar” é tão comum que o **Go 1.27** trouxe `synctest.Sleep`, que faz os dois.

## Um prazo de context

```go prazo_test.go
package sessao

import (
	"context"
	"errors"
	"testing"
	"testing/synctest"
	"time"
)

func TestPrazo(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		ctx, cancelar := context.WithTimeout(t.Context(), 5*time.Second)
		defer cancelar()

		synctest.Sleep(5*time.Second - time.Millisecond)
		if err := ctx.Err(); err != nil {
			t.Fatalf("antes do prazo: %v", err)
		}

		synctest.Sleep(time.Millisecond)
		if err := ctx.Err(); !errors.Is(err, context.DeadlineExceeded) {
			t.Fatalf("depois do prazo: %v", err)
		}
	})
}
```

```bash
go test -v -run Prazo
```

```text
=== RUN   TestPrazo
--- PASS: TestPrazo (0.00s)
PASS
ok      exemplo    0.002s
```

## Pega vazamentos

A bolha só termina quando **todas** as goroutines dela acabam. Uma presa faz o teste falhar:

```go presa_test.go
package sessao

import (
	"testing"
	"testing/synctest"
)

func TestPresa(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		c := make(chan int)
		go func() { c <- 1 }() // ninguém recebe
	})
}
```

```bash
go test -run Presa
```

```text
--- FAIL: TestPresa (0.00s)
panic: deadlock: main bubble goroutine has exited but blocked goroutines remain [recovered, repanicked]

…
```

## Limites da bolha

| Funciona | Não funciona |
| --- | --- |
| `time`, `context`, channels criados **dentro** | Rede de verdade, arquivos, outros programas |
| `sync.WaitGroup`, `sync.Cond` | Mutex não conta como “parado de vez” |
| `httptest.NewTestServer` (Go 1.27), com rede em memória | `httptest.NewServer` comum |

O motivo: esperar pela rede é esperar alguém **de fora**, e a bolha não tem como saber quando ele responde.

> [!nao] Misturar o de dentro com o de fora
>
> Um channel criado antes da bolha não conta como parado, e usar um **de dentro** lá fora derruba o teste. Crie tudo dentro da função.

> [!atencao] Mostre a data
>
> O relógio da bolha começa sempre em 1º de janeiro de 2000, à meia-noite, em UTC. Por isso, um teste que imprime a hora dá o mesmo resultado em qualquer máquina e em qualquer dia.
