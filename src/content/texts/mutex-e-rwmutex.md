> [!definicao]
>
> Um **`Mutex`** (de *mutual exclusion*, exclusão mútua) é uma **trava**. Só uma goroutine por vez passa do `Lock`. As outras esperam até o `Unlock`.

> [!analogia] A chave do banheiro do posto
>
> Há uma chave só, presa num pedaço de madeira. Quem quer usar **pega a chave**, usa e **devolve**. Se está ocupado, espera na fila. E, se alguém leva a chave para casa, ninguém mais usa o banheiro naquele dia.

```animacao
chave-do-posto-go
```

## O problema

Somar 1 parece uma coisa só. São três: **ler**, **somar**, **gravar**. Dois ajudantes leem 10 juntos, os dois gravam 11, e uma venda sumiu. Isso é uma [corrida de dados](/conceitos/data-race-no-go).

## A trava

```go
type Caixa struct {
	mu    sync.Mutex // protege total
	total int
}

func (c *Caixa) Vender(valor int) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.total += valor
}

func (c *Caixa) Total() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.total
}
```

```go
var caixa Caixa
var grupo sync.WaitGroup

for range 1000 {
	grupo.Go(func() { caixa.Vender(1) })
}
grupo.Wait()
fmt.Println(caixa.Total())
```

```text
1000
```

Mil vendas, mil no caixa. Três costumes aparecem aqui:

- A trava mora **junto do dado**, na mesma struct, com um comentário dizendo o que protege.
- `defer c.mu.Unlock()` vem **logo depois** do `Lock`. Assim, nenhuma saída esquece a chave.
- Quem usa o `Caixa` nem sabe da trava. Ela é minúscula e fica escondida.

**Ler também precisa travar.** Ler no meio de uma escrita é corrida do mesmo jeito.

## RWMutex: muitos lendo, um escrevendo

```go
type Precos struct {
	mu    sync.RWMutex
	itens map[string]int
}

func (p *Precos) Ver(nome string) (int, bool) {
	p.mu.RLock() // vários podem estar aqui juntos
	defer p.mu.RUnlock()
	v, ok := p.itens[nome]
	return v, ok
}

func (p *Precos) Mudar(nome string, valor int) {
	p.mu.Lock() // aqui, só um, e ninguém lendo
	defer p.mu.Unlock()
	p.itens[nome] = valor
}

func main() {
	p := &Precos{itens: map[string]int{}}
	p.Mudar("cola", 5)
	fmt.Println(p.Ver("cola"))
}
```

```text
5 true
```

Só compensa com **muita** leitura demorada e pouca escrita. Para trechos curtos, o `Mutex` comum costuma ser igual ou melhor.

## Mutex ou channel?

| Situação | Use |
| --- | --- |
| Várias goroutines mexem no **mesmo** dado | Mutex |
| O dado **passa** de uma para outra | [Channel](/conceitos/channels-no-go) |
| Contador ou bandeira simples | [Atomic](/conceitos/atomic-once-e-pool) |
| Avisar “acabou” ou “pare” | Channel ou [context](/conceitos/context-no-go) |

> [!nao] Segurar a chave durante uma viagem
>
> Não faça chamada de rede, consulta ao banco nem leitura de arquivo com a trava na mão. Todos os outros ficam na fila. Copie o que precisa, destrave e depois trabalhe.

> [!nao] Copiar uma struct com Mutex
>
> A cópia leva **outra** trava, e as duas não se conhecem. Use sempre ponteiro. O `go vet` avisa com `passes lock by value`.

> [!atencao] Travar duas vezes trava você
>
> O Mutex do Go não sabe quem está com a chave. Se `Vender` trava e chama `Total`, que também trava, a goroutine espera por ela mesma, para sempre. Separe uma versão interna sem trava, como `totalSemTrava`, para uso de quem já está com a chave.
