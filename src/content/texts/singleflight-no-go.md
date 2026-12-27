> [!definicao]
>
> O **`singleflight`** (voo único) junta chamadas **iguais** e **simultâneas**. A primeira vai buscar. As outras esperam por ela e recebem **a mesma** resposta.

> [!analogia] Quem vai ao portão perguntar
>
> O ônibus da excursão atrasou. Trinta pessoas querem saber quanto falta. Se **todas** forem ao portão, o porteiro enlouquece. Então vai **uma**, e volta com a resposta para as trinta. Quem perguntar daqui a dez minutos vai precisar de outra ida: a resposta velha já não vale.

```animacao
uma-vai-ao-portao-go
```

## O problema

A página inicial lê os mais vendidos do cache. O item vence às 12h00. Nesse segundo, chegam cem pedidos, os cem veem o cache vazio, e os **cem** vão ao banco fazer a mesma consulta pesada. Isso se chama *cache stampede*, a debandada.

## Um voo só

```go main.go
package main

import (
	"fmt"
	"sync"
	"sync/atomic"
	"time"

	"golang.org/x/sync/singleflight"
)

var idas atomic.Int32

func consultarBanco() (string, error) {
	idas.Add(1)
	time.Sleep(50 * time.Millisecond) // consulta pesada
	return "cola, fita, serra", nil
}

func main() {
	var voo singleflight.Group
	var g sync.WaitGroup
	var juntos atomic.Int32

	for range 100 {
		g.Go(func() {
			_, _, dividido := voo.Do("mais-vendidos", func() (any, error) {
				return consultarBanco()
			})
			if dividido {
				juntos.Add(1)
			}
		})
	}
	g.Wait()
	fmt.Println("receberam:", juntos.Load(), "idas ao banco:", idas.Load())
}
```

```text
receberam: 100 idas ao banco: 1
```

O primeiro argumento é a **chave**. Chaves diferentes voam separadas: `produto:7` e `produto:9` não se esperam.

O terceiro valor devolvido diz se a resposta foi dividida com alguém. É útil para medir se a técnica está ajudando.

## Junto do cache

```go main.go
package main

import (
	"fmt"
	"sync"

	"golang.org/x/sync/singleflight"
)

type Precos struct {
	mu     sync.RWMutex
	cache  map[string]int
	voo    singleflight.Group
	buscar func(item string) (int, error)
}

func (p *Precos) De(item string) (int, error) {
	p.mu.RLock()
	v, ok := p.cache[item]
	p.mu.RUnlock()
	if ok {
		return v, nil // caminho de quase sempre
	}

	r, err, _ := p.voo.Do(item, func() (any, error) {
		v, err := p.buscar(item)
		if err != nil {
			return 0, err // erro não vai para o cache
		}
		p.mu.Lock()
		p.cache[item] = v
		p.mu.Unlock()
		return v, nil
	})
	if err != nil {
		return 0, err
	}
	return r.(int), nil // o resultado vem como any
}

func main() {
	p := &Precos{cache: map[string]int{}, buscar: func(item string) (int, error) {
		fmt.Println("fui ao banco por", item)
		return len(item), nil
	}}
	fmt.Println(p.De("cola"))
	fmt.Println(p.De("cola"))
}
```

```text
fui ao banco por cola
4 <nil>
4 <nil>
```

Cada peça tem um papel: o **cache** responde rápido, o **singleflight** segura a debandada, o **banco** trabalha uma vez.

## Quando serve

| Situação | Serve? |
| --- | --- |
| Ler o mesmo item, muita gente junta | Sim |
| Renovar um token que acabou de vencer | Sim |
| Criar um pedido, cobrar um cartão | **Não**: cada um é um pedido de verdade |
| Dado que depende de quem pergunta | Só se o usuário estiver **na chave** |

A última linha é a perigosa. Com a chave `"meu-saldo"`, a Bia recebe o saldo da Ana. A chave precisa conter **tudo** o que muda a resposta: `"saldo:ana"`.

> [!nao] Usar o context do primeiro que chegou
>
> Se a função usa o `ctx` da Ana, e a Ana fecha o navegador, os outros 99 recebem “cancelado”. Dentro do voo, use `context.WithoutCancel(ctx)` com um [prazo próprio](/conceitos/context-no-go).

> [!sim] Quem não pode esperar usa DoChan
>
> `voo.DoChan` devolve um channel. Com um [`select`](/conceitos/select-no-go) entre ele e o `ctx.Done()`, cada um desiste no seu tempo, sem atrapalhar o voo.

> [!atencao] Vale dentro de um processo
>
> Com cinco cópias do serviço, são cinco voos: cinco consultas em vez de cem por cópia. Quase sempre basta. Para um voo só entre todas, a trava teria de morar fora, como no [Redis](/conceitos/redis-no-go).
