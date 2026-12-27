> [!definicao]
>
> **Rate limiting** é limitar o **ritmo**: “no máximo 5 por segundo”. O módulo `golang.org/x/time/rate` faz isso com um **balde de fichas** (*token bucket*).

> [!analogia] A máquina de fichas do parque
>
> A máquina solta **uma ficha a cada meio segundo**, e o potinho embaixo segura **três**. Chegou depois do almoço, com o potinho cheio? Brinca três vezes seguidas. Depois disso, é uma volta a cada ficha nova. Se ninguém pega, o potinho não passa de três.

```animacao
maquina-de-fichas-go
```

## Dois números

```go main.go
package main

import (
	"fmt"
	"time"

	"golang.org/x/time/rate"
)

func main() {
	lim := rate.NewLimiter(2, 3) // 2 fichas por segundo, potinho de 3
	inicio := time.Now()

	for _, ms := range []int{0, 0, 0, 0, 500, 500, 2500, 2500, 2500, 2500} {
		quando := inicio.Add(time.Duration(ms) * time.Millisecond)
		fmt.Printf("%4d ms: %v\n", ms, lim.AllowN(quando, 1))
	}
}
```

```text
   0 ms: true
   0 ms: true
   0 ms: true
   0 ms: false
 500 ms: true
 500 ms: false
2500 ms: true
2500 ms: true
2500 ms: true
2500 ms: false
```

(O `AllowN` recebe a hora. Isso deixa o exemplo exato, e também serve em testes. No dia a dia, é `Allow()`.)

Leia o resultado:

- Em 0 ms, três passaram na **rajada**. O quarto achou o potinho vazio.
- Em 500 ms, nasceu **uma** ficha. Só um passou.
- Dois segundos depois, nasceram quatro, mas o potinho só segura **três**.

| Número | Diz |
| --- | --- |
| O primeiro, `r` | A média que você aceita, por segundo |
| O segundo, `b` | O maior pulo de uma vez |

Para ritmos lentos, use `rate.Every`: `rate.NewLimiter(rate.Every(time.Minute), 1)` é uma vez por minuto.

## Três maneiras de pedir

| Método | Sem ficha, ele | Bom para |
| --- | --- | --- |
| `Allow()` | Devolve `false` na hora | **Receber** pedidos: responda 429 |
| `Wait(ctx)` | Espera a vez, ou o fim do context | **Fazer** pedidos a uma API com limite |
| `Reserve()` | Guarda a vez e diz quanto falta | Avisar “volte em 3 segundos” |

## Quando o limite é do outro

Um fornecedor aceita 50 chamadas por segundo. Você tem dez goroutines. Um limitador **compartilhado** segura todas juntas:

```go main.go
package main

import (
	"context"
	"fmt"
	"sync"
	"time"

	"golang.org/x/time/rate"
)

func main() {
	lim := rate.NewLimiter(50, 1) // uma a cada 20 ms
	inicio := time.Now()

	var g sync.WaitGroup
	for range 6 {
		g.Go(func() {
			if err := lim.Wait(context.Background()); err != nil {
				return
			}
			// aqui vai a chamada ao fornecedor
		})
	}
	g.Wait()
	// a primeira passa na hora; as outras cinco esperam 20 ms cada
	fmt.Println("levou ao menos 100 ms:", time.Since(inicio) >= 99*time.Millisecond)
}
```

```text
levou ao menos 100 ms: true
```

Se o prazo do context não dá tempo de a ficha chegar, o `Wait` devolve erro **na hora**, sem esperar à toa.

## Na porta da sua API

```go main.go
package main

import (
	"fmt"
	"math"
	"net/http"
	"net/http/httptest"
	"strconv"
	"time"

	"golang.org/x/time/rate"
)

func noRitmo(lim *rate.Limiter, proximo http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		vez := lim.Reserve()
		if falta := vez.Delay(); falta > 0 {
			vez.Cancel() // não vou usar: devolve a ficha
			segundos := int(math.Ceil(falta.Seconds()))
			w.Header().Set("Retry-After", strconv.Itoa(segundos))
			http.Error(w, "calma", http.StatusTooManyRequests)
			return
		}
		proximo.ServeHTTP(w, r)
	})
}

func main() {
	ok := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { fmt.Fprint(w, "ok") })
	h := noRitmo(rate.NewLimiter(rate.Every(10*time.Second), 2), ok)

	for range 3 {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest("GET", "/", nil))
		fmt.Println(w.Code, w.Header().Get("Retry-After"))
	}
}
```

```text
200
200
429 10
```

O `Retry-After` conta a quem foi barrado **quando** voltar. Um cliente bem-educado obedece. Este limite é um só para todo mundo. Para um por cliente, veja o map de limitadores em [segurança de API](/conceitos/seguranca-de-api-em-go).

> [!sim] Limite primeiro o que é caro
>
> Login, envio de e-mail e geração de relatório merecem limites próprios, bem menores que o da listagem de produtos.

> [!nao] Usar time.Sleep entre as chamadas
>
> Dormir 100 ms depois de cada uma não dá dez por segundo: a chamada em si também demora. E, com várias goroutines, cada uma dorme por conta própria.

> [!atencao] Cada cópia do serviço tem o seu balde
>
> Três cópias com limite 10 deixam passar 30. Para um limite único, a conta mora fora, num [Redis](/conceitos/redis-no-go), ou no gateway que fica na frente de todas.
