> [!definicao]
>
> Uma **estrutura genérica** é um recipiente que guarda **qualquer tipo**, sem perder a conferência do compilador. Aqui você monta dois que aparecem em quase todo projeto: um **conjunto** e um **cache** com limite.

> [!analogia] A estante da cabeceira
>
> Na cabeceira cabem **três** livros. O que você pega volta para a frente. Chegou um novo e não há lugar? Sai o do **fundo**, que ninguém abre há semanas. Ele não se perde: volta para a biblioteca da sala, que é mais longe.

```animacao
estante-da-cabeceira-go
```

## Um conjunto

```go
// Conjunto guarda itens sem repetição. O valor zero não serve: use NovoConjunto.
type Conjunto[T comparable] map[T]struct{}

func NovoConjunto[T comparable](itens ...T) Conjunto[T] {
	c := make(Conjunto[T], len(itens))
	for _, it := range itens {
		c[it] = struct{}{}
	}
	return c
}

func (c Conjunto[T]) Tem(it T) bool { _, ok := c[it]; return ok }

// EmComum devolve o que está nos dois.
func (c Conjunto[T]) EmComum(outro Conjunto[T]) Conjunto[T] {
	r := NovoConjunto[T]()
	for it := range c {
		if outro.Tem(it) {
			r[it] = struct{}{}
		}
	}
	return r
}
```

```go
ana := NovoConjunto("cola", "fita", "cola")
bia := NovoConjunto("fita", "arame")

fmt.Println(len(ana), ana.Tem("arame"))
fmt.Println(slices.Sorted(maps.Keys(ana.EmComum(bia))))
```

```text
2 false
[fita]
```

Três escolhas que valem para qualquer recipiente:

- **`comparable`**, porque o item vira chave de [map](/conceitos/maps-no-go).
- **`struct{}`** como valor: ele ocupa zero bytes.
- O tipo **é** um map, então `len`, `range` e `delete` já funcionam.

## Um cache com limite

O cache guarda o que foi caro de buscar. Sem limite, ele cresce até derrubar o programa. O critério mais usado é o **LRU** (*least recently used*): sai quem está há mais tempo sem uso.

São duas peças juntas:

| Peça | Responde |
| --- | --- |
| `map` | “Onde está este item?”, na hora |
| [`container/list`](/conceitos/heap-e-listas-no-go) | “Quem é o mais antigo?”, na hora |

```go lru.go
package main

import (
	"container/list"
	"sync"
)

type par[K comparable, V any] struct {
	chave K
	valor V
}

// LRU guarda até max itens. Pode ser usado por várias goroutines.
type LRU[K comparable, V any] struct {
	mu    sync.Mutex
	max   int
	ordem *list.List          // na frente, o mais recente
	itens map[K]*list.Element // chave → elemento da lista
}

func NovoLRU[K comparable, V any](max int) *LRU[K, V] {
	return &LRU[K, V]{max: max, ordem: list.New(), itens: make(map[K]*list.Element)}
}

func (c *LRU[K, V]) Pegar(chave K) (V, bool) {
	c.mu.Lock()
	defer c.mu.Unlock()
	e, ok := c.itens[chave]
	if !ok {
		var zero V // o "nada" de um tipo que ainda não conhecemos
		return zero, false
	}
	c.ordem.MoveToFront(e)
	return e.Value.(par[K, V]).valor, true
}

func (c *LRU[K, V]) Guardar(chave K, valor V) {
	c.mu.Lock()
	defer c.mu.Unlock()
	if e, ok := c.itens[chave]; ok {
		e.Value = par[K, V]{chave, valor}
		c.ordem.MoveToFront(e)
		return
	}
	c.itens[chave] = c.ordem.PushFront(par[K, V]{chave, valor})
	if c.ordem.Len() > c.max {
		ultimo := c.ordem.Back()
		c.ordem.Remove(ultimo)
		delete(c.itens, ultimo.Value.(par[K, V]).chave)
	}
}
```

```go main.go
package main

import "fmt"

func main() {
	c := NovoLRU[string, int](2)
	c.Guardar("cola", 5)
	c.Guardar("fita", 3)

	c.Pegar("cola")        // cola passa para a frente
	c.Guardar("serra", 40) // não cabe: sai a fita

	for _, nome := range []string{"cola", "fita", "serra"} {
		v, ok := c.Pegar(nome)
		fmt.Println(nome, v, ok)
	}
}
```

```bash
go run .
```

```text
cola 5 true
fita 0 false
serra 40 true
```

Repare no `Pegar`: ele **muda** a lista, ao mover para a frente. Por isso a trava é um `Mutex` comum, e não um `RWMutex`: aqui, ler também é escrever.

## Antes de escrever o seu

- [ ] Um slice ou um map puro não resolve?
- [ ] O item precisa ser chave? Então `comparable`. Se não, `any` basta.
- [ ] O valor zero funciona? Se não, ofereça uma função `Novo…` e diga isso no comentário.
- [ ] Quem trava: a estrutura ou quem usa? Escreva a resposta.

> [!sim] Devolva o segundo valor
>
> `Pegar` devolve `(V, bool)`, como o map. Sem o `bool`, ninguém distingue “guardei zero” de “não tenho”.

> [!nao] Cache sem prazo para dado que muda
>
> O LRU só expulsa por falta de espaço. Um preço antigo pode ficar ali para sempre, se for muito consultado. Guarde junto a hora em que o dado vence, e confira no `Pegar`.

> [!atencao] Muita gente pedindo o mesmo item que falta
>
> Se cem pedidos chegam antes de o primeiro terminar de buscar, os cem vão ao banco. Quem resolve isso é o [singleflight](/conceitos/singleflight-no-go), na frente do cache.
