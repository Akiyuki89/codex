> [!definicao]
>
> O ***trace*** de execução grava **tudo que aconteceu, na ordem**: quando cada goroutine começou, parou, esperou e voltou. Você abre depois, numa linha do tempo.

> [!analogia] A câmera da cozinha
>
> O caderninho do gerente diz: “hoje, quatro horas de fogão”. Isso é o pprof. A **câmera** mostra que às 20h15 os três cozinheiros ficaram parados, olhando o único forno. O total de horas não contaria essa história.

```animacao
camera-da-cozinha-go
```

## O programa que devia ser rápido

Três ajudantes, cada um com 50 ms de trabalho. Em paralelo, daria uns 50 ms no total. Só que todos usam o mesmo forno:

```go main.go
package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"runtime/trace"
	"sync"
	"time"
)

var forno sync.Mutex

func assar(ctx context.Context, bolo string) {
	defer trace.StartRegion(ctx, "assar "+bolo).End()
	forno.Lock()
	defer forno.Unlock()
	time.Sleep(50 * time.Millisecond)
}

func main() {
	arq, err := os.Create("trace.out")
	if err != nil {
		log.Fatal(err)
	}
	defer arq.Close()
	if err := trace.Start(arq); err != nil {
		log.Fatal(err)
	}
	defer trace.Stop()

	inicio := time.Now()
	var grupo sync.WaitGroup
	for _, b := range []string{"cenoura", "fubá", "milho"} {
		grupo.Go(func() { assar(context.Background(), b) })
	}
	grupo.Wait()
	fmt.Println(time.Since(inicio).Round(10 * time.Millisecond))
}
```

```bash
go run .
go tool trace -pprof=sync trace.out > espera.prof
go tool pprof -top espera.prof 2>/dev/null | grep -E 'flat%|Mutex'
```

```text
150ms
      flat  flat%   sum%        cum   cum%
  150.63ms 37.49% 75.00%   150.63ms 37.49%  sync.(*Mutex).Lock
```

Levou o triplo. E o trace diz quanto as goroutines esperaram **na trava**, somando todas: a segunda esperou um bolo, e a terceira, dois.

## Ver o filme

`go tool trace trace.out` abre o navegador. O que olhar primeiro:

| Página | Mostra |
| --- | --- |
| *View trace by proc* | Uma faixa por processador. Buracos são ociosidade |
| *Goroutine analysis* | Por função: quanto rodou, quanto esperou e por quê |
| *User-defined regions* | As partes às quais você deu nome |
| *Synchronization blocking* | Esperas em trava e channel |

O `StartRegion` é o que faz “assar cenoura” aparecer na tela. Sem ele, você vê números de goroutine.

## O gravador de voo

Gravar tudo, o dia todo, daria um arquivo enorme. Desde o **Go 1.25** há o `FlightRecorder`: ele guarda na memória só os **últimos segundos** e joga o resto fora. Quando algo estranho acontece, você salva.

```go
gravador := trace.NewFlightRecorder(trace.FlightRecorderConfig{
	MinAge: 5 * time.Second, // guarde ao menos os últimos 5 s
})
if err := gravador.Start(); err != nil {
	log.Fatal(err)
}
defer gravador.Stop()

inicio := time.Now()
time.Sleep(30 * time.Millisecond) // um pedido que demorou demais

if time.Since(inicio) > 20*time.Millisecond {
	var foto bytes.Buffer
	n, err := gravador.WriteTo(&foto)
	fmt.Println(n > 0, err)
}
```

```text
true <nil>
```

É como a caixa-preta do avião: ninguém olha num voo tranquilo, e é a primeira coisa que se procura depois do susto.

## pprof, trace ou OpenTelemetry?

| Pergunta | Ferramenta |
| --- | --- |
| Que função gasta CPU ou memória? | [pprof](/conceitos/pprof-no-go) |
| Por que está parado, se há processador livre? | trace |
| Em qual dos meus **serviços** o pedido demorou? | [OpenTelemetry](/conceitos/opentelemetry-em-go) |

> [!sim] Colher de um servidor
>
> Com o `net/http/pprof` ligado, `curl -o trace.out 'http://127.0.0.1:6060/debug/pprof/trace?seconds=5'`. Cinco segundos já dão bastante para olhar.

> [!nao] Começar pelo trace
>
> Ele tem detalhe demais. Comece pelo pprof. Use o trace quando a CPU está folgada, e mesmo assim demora.

> [!atencao] Nomes parecidos, coisas diferentes
>
> O *trace* daqui é de **um** programa, por dentro. O *trace* da observabilidade segue **um pedido** por vários serviços. Um não substitui o outro.
