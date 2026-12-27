> [!definicao]
>
> Uma [goroutine](/conceitos/goroutines) não tem para quem devolver. O **erro** dela se perde se você não abrir um caminho de volta, e o **panic** dela derruba **todos**, inclusive a `main`.

> [!analogia] O mergulhador e a corda
>
> O mergulhador desce sozinho. Lá do fundo, ninguém ouve o grito dele. Por isso combinam antes: uma **corda** amarrada na cintura. Um puxão, tudo certo. Dois, deu problema. Sem corda, o barco só descobre quando já é tarde.

```animacao
corda-do-mergulhador-go
```

## O erro que some

```go
go salvar(pedido) // salvar devolve error; o go joga fora
```

Compila, e nem o `go vet` reclama. Se `salvar` falhar, ninguém fica sabendo.

## Uma posição para cada um

Você sabe quantas tarefas são? Dê a cada uma o seu lugar num slice:

```go
func salvar(id int) error {
	if id%2 == 0 {
		return fmt.Errorf("pedido %d: disco cheio", id)
	}
	return nil
}

func main() {
	ids := []int{1, 2, 3, 4}
	erros := make([]error, len(ids))

	var g sync.WaitGroup
	for i, id := range ids {
		g.Go(func() { erros[i] = salvar(id) }) // cada uma na sua casa
	}
	g.Wait()

	fmt.Println(errors.Join(erros...))
}
```

```text
pedido 2: disco cheio
pedido 4: disco cheio
```

Não há [corrida](/conceitos/data-race-no-go): ninguém escreve na casa do outro, e a leitura só começa depois do `Wait`. O `errors.Join` ignora os `nil`.

## Resultado e erro juntos

Quando os resultados chegam aos poucos, mande os dois pelo mesmo [channel](/conceitos/channels-no-go):

```go
type resposta struct {
	loja  string
	preco int
	err   error
}

func consultar(loja string) resposta {
	if loja == "B" {
		return resposta{loja: loja, err: errors.New("fora do ar")}
	}
	return resposta{loja: loja, preco: 90}
}

func main() {
	lojas := []string{"A", "B"}
	saida := make(chan resposta, len(lojas)) // cabe todo mundo: ninguém trava

	for _, l := range lojas {
		go func() { saida <- consultar(l) }()
	}
	boas := 0
	for range lojas {
		if r := <-saida; r.err != nil {
			fmt.Printf("loja %s: %v\n", r.loja, r.err)
		} else {
			boas++
		}
	}
	fmt.Println("responderam:", boas)
}
```

```text
loja B: fora do ar
responderam: 1
```

O buffer do tamanho da lista é o detalhe que evita um [vazamento](/conceitos/vazamento-de-goroutines): se você desistir no meio, os atrasados ainda conseguem entregar e ir embora.

## Qual caminho

| Quero | Use |
| --- | --- |
| Todos os erros, no fim | Slice com uma posição cada, e `errors.Join` |
| Parar todos no primeiro erro | [errgroup](/conceitos/errgroup-no-go) |
| Tratar cada um assim que chega | Channel de resultados |

## O panic derruba todos

```go
func main() {
	defer func() {
		fmt.Println("a main tentou segurar:", recover())
	}()

	go func() {
		var m map[string]int
		m["x"] = 1 // panic aqui
	}()

	time.Sleep(100 * time.Millisecond)
	fmt.Println("não chega aqui")
}
```

```text
panic: assignment to entry in nil map
…
```

O `recover` da `main` nem foi chamado. Cada goroutine tem a **sua** pilha, e o panic só percorre a dele. A rede precisa estar **lá dentro**:

```go
func protegido(tarefa func() error) (err error) {
	defer func() {
		if p := recover(); p != nil {
			err = fmt.Errorf("panic: %v\n%s", p, debug.Stack())
		}
	}()
	return tarefa()
}

func main() {
	erros := make(chan error, 1)
	go func() {
		erros <- protegido(func() error {
			var m map[string]int
			m["x"] = 1
			return nil
		})
	}()

	primeira, _, _ := strings.Cut((<-erros).Error(), "\n")
	fmt.Println(primeira)
	fmt.Println("a oficina continua aberta")
}
```

```text
panic: assignment to entry in nil map
a oficina continua aberta
```

O panic virou um erro comum, com a pilha guardada para investigar. Ponha essa rede em trabalhadores que rodam código de tarefas variadas, como um [worker pool](/conceitos/worker-pool-no-go).

> [!nao] Confiar na rede do servidor HTTP
>
> O `net/http` segura o panic do **handler**. Uma goroutine que o handler abriu com `go` está fora da rede: se ela cair, o servidor inteiro cai junto.

> [!sim] Quem abre a goroutine é o dono da notícia
>
> Antes de escrever `go`, responda: quem recebe o erro, e quem espera ela terminar? Se não houver resposta, talvez o trabalho devesse ser feito ali mesmo.

> [!atencao] Nem todo panic se segura
>
> Dois acessos ao mesmo map ao mesmo tempo (`concurrent map writes`) e falta de memória são erros **fatais**. O `recover` não pega. A solução é consertar a causa, com uma [trava](/conceitos/mutex-e-rwmutex).
