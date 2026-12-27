> [!definicao]
>
> O **`sync.Cond`** (de *condition*) serve para uma goroutine **dormir até que algo mude**, como “a fila deixou de estar vazia”. Quem muda, avisa. Quem dorme, acorda e **confere**.

> [!analogia] O sino da cantina
>
> Ninguém fica em pé na frente do balcão perguntando “já tem bolo?”. Todos sentam. Saiu uma fornada, a cozinheira **toca o sino**. Quem ouve levanta e vai **olhar**. Se quem chegou antes levou o último pedaço, você senta outra vez.

```animacao
sino-da-cantina-go
```

## O jeito cansativo

```go
for len(balcao) == 0 { // pergunta milhões de vezes por segundo
}
```

Isso ocupa um núcleo inteiro para não fazer nada, e ainda é uma [corrida de dados](/conceitos/data-race-no-go).

## Uma fila que faz esperar

```go
type Balcao struct {
	mu   sync.Mutex
	sino *sync.Cond
	pao  []string
}

func NovoBalcao() *Balcao {
	b := &Balcao{}
	b.sino = sync.NewCond(&b.mu) // o sino usa a mesma trava dos dados
	return b
}

func (b *Balcao) Por(p string) {
	b.mu.Lock()
	b.pao = append(b.pao, p)
	b.mu.Unlock()
	b.sino.Signal() // acorda um
}

func (b *Balcao) Pegar() string {
	b.mu.Lock()
	defer b.mu.Unlock()
	for len(b.pao) == 0 { // for, e não if
		b.sino.Wait() // solta a trava, dorme, acorda com a trava
	}
	p := b.pao[0]
	b.pao = b.pao[1:]
	return p
}

func main() {
	b := NovoBalcao()
	var g sync.WaitGroup
	for range 2 {
		g.Go(func() { fmt.Println("peguei", b.Pegar()) })
	}
	b.Por("pão")
	b.Por("pão")
	g.Wait()
}
```

```text
peguei pão
peguei pão
```

## O que o Wait faz

**Dentro de um Wait**

```fluxo
Solta a trava, para outros poderem mudar os dados
Dorme, sem gastar processador
Alguém chama Signal ou Broadcast
Pega a trava de volta e segue a partir dali
```

Entre o aviso e a sua vez de pegar a trava, outra goroutine pode ter passado na frente e levado o pão. Por isso o **`for`**: acordou, conferiu, e, se não vale, dorme de novo.

## Signal ou Broadcast

| Aviso | Acorda | Use quando |
| --- | --- | --- |
| `Signal()` | **Uma** goroutine | Entrou um item, e só um pode pegá-lo |
| `Broadcast()` | **Todas** | A mudança interessa a todos: “fechou”, “a configuração mudou” |

Na dúvida, `Broadcast`. Acordar gente à toa custa um pouco. Deixar alguém dormindo custa um programa travado.

## Quase sempre, um channel

A própria documentação recomenda: em casos simples, prefira channels. Compare o aviso “pode começar”:

```go
largada := make(chan struct{})
var g sync.WaitGroup
var correram atomic.Int32

for range 3 {
	g.Go(func() {
		<-largada // todos esperam
		correram.Add(1)
	})
}
close(largada) // acorda todos, e quem chegar depois nem espera
g.Wait()
fmt.Println("correram:", correram.Load())
```

```text
correram: 3
```

| Situação | Melhor |
| --- | --- |
| Avisar todos, **uma** vez | `close` de um [channel](/conceitos/channels-com-buffer-e-fechamento) |
| Entregar itens | Channel com buffer |
| Esperar com prazo ou cancelamento | Channel, por causa do [select](/conceitos/select-no-go) |
| Avisar todos, **muitas** vezes, sobre um estado protegido por trava | `sync.Cond` |

> [!sim] Avise depois de mudar
>
> Mude o dado com a trava na mão e só então chame `Signal`. Ele pode vir antes ou depois do `Unlock`. O que não pode é avisar antes da mudança: quem acordar vai conferir, não achar nada e dormir de novo.

> [!nao] Copiar o Cond
>
> Assim como o `Mutex`, ele não pode ser copiado depois do primeiro uso. Guarde-o como ponteiro, ou dentro de uma struct que você só passa por ponteiro.

> [!atencao] Ele não ouve o context
>
> `Wait` não aceita prazo nem [cancelamento](/conceitos/context-no-go). A saída é `context.AfterFunc(ctx, …)`: quando o context acaba, ela chama `Broadcast`, e o seu `for` confere também o `ctx.Err()`. Se você chegou a esse ponto, reconsidere o channel.
