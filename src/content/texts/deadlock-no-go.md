> [!definicao]
>
> Um **deadlock** (abraço mortal) é quando goroutines esperam umas pelas outras de um jeito que **nenhuma** pode continuar.

> [!analogia] As duas pessoas na porta
>
> “Você primeiro.” “Não, **você** primeiro.” As duas são educadas, e ninguém passa. Não há defeito em nenhuma delas. O defeito está na **combinação**. Basta uma regra, “quem está saindo passa antes”, e a porta anda.

```animacao
voce-primeiro-go
```

## O Go percebe quando é geral

```go
resultado := make(chan int)

resultado <- 42          // espera alguém receber
fmt.Println(<-resultado) // que seria esta linha
```

```text
fatal error: all goroutines are asleep - deadlock!

goroutine 1 [chan send]:
main.main()
    /home/ana/t/deadlock-no-go-0/main.go:8 +0x36
```

A mensagem diz três coisas: **todas** dormem, a goroutine 1 é a `main`, e ela está presa num **envio** (`chan send`), na linha indicada.

## Os quatro clássicos

| Mensagem no colchete | O que houve |
| --- | --- |
| `chan send` | Enviou, e ninguém recebe |
| `chan receive` | Espera um valor, e ninguém envia nem fecha |
| `sync.WaitGroup.Wait` | Alguém não chamou `Done`, ou nunca terminou |
| `sync.Mutex.Lock` | A trava está com alguém que não devolveu |

O segundo costuma ser um `for range` num channel que ninguém [fechou](/conceitos/channels-com-buffer-e-fechamento):

```go
fila := make(chan string, 2)
fila <- "sopa"
fila <- "bolo"

for p := range fila { // depois do bolo, espera para sempre
	fmt.Println(p)
}
```

```text
sopa
bolo
fatal error: all goroutines are asleep - deadlock!
…
```

Faltou `close(fila)` antes do `for`.

## O abraço de duas travas

```go
// Transferência da Ana para a Bia
ana.mu.Lock()
bia.mu.Lock()

// Ao mesmo tempo, da Bia para a Ana
bia.mu.Lock()
ana.mu.Lock()
```

A primeira está com a chave da Ana e quer a da Bia. A segunda, o contrário. Fim da conversa.

O conserto é uma regra de ordem: **sempre a de menor número primeiro**, não importa o sentido da transferência.

```go
type Conta struct {
	mu    sync.Mutex
	id    int
	saldo int
}

func transferir(de, para *Conta, valor int) {
	primeira, segunda := de, para
	if para.id < de.id {
		primeira, segunda = para, de
	}
	primeira.mu.Lock()
	defer primeira.mu.Unlock()
	segunda.mu.Lock()
	defer segunda.mu.Unlock()

	de.saldo -= valor
	para.saldo += valor
}

func main() {
	ana := &Conta{id: 1, saldo: 100}
	bia := &Conta{id: 2, saldo: 100}

	var g sync.WaitGroup
	for range 1000 {
		g.Go(func() { transferir(ana, bia, 1) })
		g.Go(func() { transferir(bia, ana, 1) })
	}
	g.Wait()
	fmt.Println(ana.saldo, bia.saldo)
}
```

```text
100 100
```

## Quando o Go não percebe

Num servidor, sempre há alguma goroutine viva, esperando pedidos. Então o “todas dormem” nunca é verdade, e três goroutines presas passam em silêncio. O que se vê de fora é: pedidos que não respondem e a contagem de goroutines subindo.

Para investigar, mande o sinal `SIGQUIT` (Ctrl+\ no terminal). O programa termina e mostra **onde cada goroutine estava parada**. Em produção, sem derrubar nada, use o [pprof](/conceitos/pprof-no-go).

## Prevenir

- [ ] Quem envia fecha o channel.
- [ ] `defer` logo depois de cada `Lock`.
- [ ] Nunca chamar função de fora com a trava na mão.
- [ ] Toda espera longa tem um [prazo](/conceitos/context-no-go).
- [ ] Mais de uma trava? Ordem fixa, escrita num comentário.

> [!atencao] O contrário também existe
>
> No *livelock*, ninguém está parado, e ninguém avança: as duas pessoas dão um passo para o lado ao mesmo tempo, várias vezes. Aparece em código que tenta de novo sem parar. Uma pequena espera **aleatória** entre as tentativas resolve.
