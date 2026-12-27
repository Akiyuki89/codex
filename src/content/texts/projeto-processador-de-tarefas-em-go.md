> [!definicao]
>
> Vamos construir o motor que muito sistema precisa: recebe uma lista de tarefas, processa **várias ao mesmo tempo**, **tenta de novo** o que falhou por azar e **para com calma** quando mandam.

> [!analogia] A equipe de entregas
>
> Três entregadores e uma pilha de pacotes. Cada um pega o próximo. Ninguém em casa? **Volta mais tarde**, e não bate na porta a cada cinco segundos. Endereço que não existe? **Devolve**, não adianta insistir. Fim do expediente? Terminam a entrega que têm na mão, e o resto fica anotado.

```animacao
equipe-de-entregas-go
```

## 1. O motor

```go motor.go
package main

import (
	"context"
	"errors"
	"math/rand/v2"
	"sync"
	"time"
)

type Tarefa struct{ ID int }

type Resultado struct {
	Tarefa     Tarefa
	Tentativas int
	Err        error
}

// ErrDefinitivo marca falhas que não adianta repetir.
var ErrDefinitivo = errors.New("falha definitiva")

type Motor struct {
	Ajudantes  int
	Tentativas int
	Espera     time.Duration // antes da segunda tentativa; depois dobra
	Fazer      func(context.Context, Tarefa) error
}

func (m *Motor) Rodar(ctx context.Context, tarefas []Tarefa) []Resultado {
	posicoes := make(chan int)
	resultados := make([]Resultado, len(tarefas))

	var equipe sync.WaitGroup
	for range m.Ajudantes {
		equipe.Go(func() {
			for i := range posicoes { // cada posição é de um ajudante só
				resultados[i] = m.tentar(ctx, tarefas[i])
			}
		})
	}

	for i, t := range tarefas {
		select {
		case posicoes <- i:
		case <-ctx.Done():
			resultados[i] = Resultado{Tarefa: t, Err: ctx.Err()} // nem começou
		}
	}
	close(posicoes)
	equipe.Wait()
	return resultados
}

func (m *Motor) tentar(ctx context.Context, t Tarefa) Resultado {
	espera := m.Espera
	for n := 1; ; n++ {
		err := m.Fazer(ctx, t)
		if err == nil || errors.Is(err, ErrDefinitivo) || n == m.Tentativas {
			return Resultado{Tarefa: t, Tentativas: n, Err: err}
		}
		sorteio := rand.N(espera/2 + 1) // para não voltarem todos juntos
		select {
		case <-time.After(espera + sorteio):
			espera *= 2
		case <-ctx.Done():
			return Resultado{Tarefa: t, Tentativas: n, Err: errors.Join(ctx.Err(), err)}
		}
	}
}
```

Três decisões que valem a leitura:

- **Cada ajudante escreve só na posição da tarefa dele.** Não há disputa, então não precisa de trava, e a ordem do relatório é a da entrada.
- **A espera dobra**: 100 ms, 200 ms, 400 ms. Quem está em apuros ganha tempo para se recuperar.
- **O sorteio** espalha as voltas. Sem ele, mil tarefas que falharam juntas voltariam juntas.

## 2. Usar

```go main.go
package main

import (
	"context"
	"errors"
	"fmt"
	"os"
	"os/signal"
	"sync/atomic"
	"time"
)

func main() {
	ctx, parar := signal.NotifyContext(context.Background(), os.Interrupt)
	defer parar()

	var visitas atomic.Int64
	entregar := func(ctx context.Context, t Tarefa) error {
		time.Sleep(10 * time.Millisecond) // no lugar da chamada de rede
		switch {
		case t.ID == 4:
			return fmt.Errorf("endereço 4 não existe: %w", ErrDefinitivo)
		case t.ID == 2 && visitas.Add(1) < 3:
			return errors.New("ninguém em casa")
		}
		return nil
	}

	motor := &Motor{Ajudantes: 3, Tentativas: 5, Espera: 20 * time.Millisecond, Fazer: entregar}
	for _, r := range motor.Rodar(ctx, []Tarefa{{1}, {2}, {3}, {4}, {5}}) {
		fmt.Printf("tarefa %d: tentativas=%d erro=%v\n", r.Tarefa.ID, r.Tentativas, r.Err)
	}
}
```

```bash
go run -race .
```

```text
tarefa 1: tentativas=1 erro=<nil>
tarefa 2: tentativas=3 erro=<nil>
tarefa 3: tentativas=1 erro=<nil>
tarefa 4: tentativas=1 erro=endereço 4 não existe: falha definitiva
tarefa 5: tentativas=1 erro=<nil>
```

A 2 conseguiu na terceira visita. A 4 foi devolvida na primeira.

## 3. Testar o tempo sem esperar

O teste das esperas levaria segundos. Com [synctest](/conceitos/synctest-no-go), o relógio pula:

```go motor_test.go
package main

import (
	"context"
	"errors"
	"testing"
	"testing/synctest"
	"time"
)

func tarefas(n int) []Tarefa {
	ts := make([]Tarefa, n)
	for i := range ts {
		ts[i].ID = i + 1
	}
	return ts
}

func TestAEsperaDobra(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		m := &Motor{Ajudantes: 1, Tentativas: 4, Espera: time.Minute,
			Fazer: func(context.Context, Tarefa) error { return errors.New("caiu") }}

		inicio := time.Now()
		r := m.Rodar(t.Context(), tarefas(1))[0]

		// 1 + 2 + 4 minutos, mais até metade de sorteio
		passou := time.Since(inicio)
		if r.Tentativas != 4 || passou < 7*time.Minute || passou > 11*time.Minute {
			t.Errorf("tentativas=%d, passou %v", r.Tentativas, passou)
		}
	})
}

func TestCancelarNaoPerdeNinguem(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		m := &Motor{Ajudantes: 2, Tentativas: 1,
			Fazer: func(context.Context, Tarefa) error { time.Sleep(time.Minute); return nil }}

		ctx, cancelar := context.WithTimeout(t.Context(), 90*time.Second)
		defer cancelar()

		prontas, canceladas := 0, 0
		for _, r := range m.Rodar(ctx, tarefas(10)) {
			if errors.Is(r.Err, context.DeadlineExceeded) {
				canceladas++
			} else if r.Err == nil {
				prontas++
			}
		}
		if prontas != 4 || canceladas != 6 {
			t.Errorf("prontas=%d canceladas=%d", prontas, canceladas)
		}
	})
}
```

```bash
go test -race -v
```

```text
=== RUN   TestAEsperaDobra
--- PASS: TestAEsperaDobra (0.00s)
=== RUN   TestCancelarNaoPerdeNinguem
--- PASS: TestCancelarNaoPerdeNinguem (0.00s)
PASS
ok      exemplo    1.010s
```

Minutos de espera, conferidos num instante. No segundo teste, os dois ajudantes terminaram duas rodadas (a segunda já estava na mão quando o prazo acabou), e as outras seis ficaram **anotadas**, e não sumidas.

## Antes de ir para produção

- [ ] A tarefa pode rodar duas vezes sem estrago? Quem tenta de novo **vai** repetir alguma. Use uma chave única por tarefa.
- [ ] `Fazer` respeita o `ctx`? Se ignorar, o encerramento demora.
- [ ] Há um limite de tempo por tentativa? Um `context.WithTimeout` dentro do `Fazer` resolve.
- [ ] O que acontece com as que falharam de vez? Elas precisam ir para algum lugar onde alguém as veja.

> [!nao] E se o programa cair?
>
> Esta lista vive na memória. Se o processo morrer, ela some. Para não perder, as tarefas precisam morar num banco ou numa fila, e só ser apagadas **depois** de prontas.

> [!atencao] Quantos ajudantes?
>
> Comece pelo limite de quem você chama, e não pelo seu computador. Se o parceiro aceita dez pedidos por vez, onze ajudantes só geram recusa.
