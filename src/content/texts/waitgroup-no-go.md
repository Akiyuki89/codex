> [!definicao]
>
> Um **`sync.WaitGroup`** é um contador de ajudantes em serviço. **`Go`** manda um e soma. Quando ele termina, o contador baixa. **`Wait`** espera chegar a zero.

> [!analogia] A excursão da escola
>
> Na saída, a professora conta: **trinta**. Na hora de voltar, o ônibus não sai com vinte e nove. Ela risca um nome a cada criança que sobe, e só diz “pode ir” quando a lista zera. Quem fechasse a porta antes deixaria alguém para trás.

```animacao
excursao-da-escola-go
```

## O jeito atual

```go
var grupo sync.WaitGroup
fotos := []string{"praia.jpg", "bolo.jpg", "gato.jpg"}
tamanhos := make([]int, len(fotos))

for i, f := range fotos {
	grupo.Go(func() {
		tamanhos[i] = len(f) // cada um escreve na sua posição
	})
}

grupo.Wait()
fmt.Println(tamanhos)
```

```text
[9 8 8]
```

Cada ajudante escreve **numa posição só dele**. Por isso não há briga. Se todos escrevessem na mesma variável, seria preciso um [Mutex](/conceitos/mutex-e-rwmutex).

## A forma antiga

O método `Go` chegou no Go 1.25. Antes, eram três passos, e você vai ver isso em muito código:

```go
var grupo sync.WaitGroup

for range 3 {
	grupo.Add(1) // antes do go
	go func() {
		defer grupo.Done() // sempre com defer
		fmt.Print("x")
	}()
}
grupo.Wait()
```

```text
xxx
```

É a mesma conta, feita à mão. O `go vet` avisa se o `Add` estiver no lugar errado, e o `go fix` [troca pela forma nova](/conceitos/go-vet-e-go-fix).

> [!nao] Add dentro da goroutine
>
> Se o `Add(1)` vai dentro da função, o `Wait` pode rodar **antes** dele, ver zero e ir embora. A professora contou antes de as crianças descerem.

## Passar para outra função

Passe o **ponteiro**. Uma cópia tem outro contador, e o original nunca baixa:

```go
func despachar(g *sync.WaitGroup, n int) {
	for i := range n {
		g.Go(func() { _ = i * i })
	}
}

func main() {
	var g sync.WaitGroup
	despachar(&g, 5)
	g.Wait()
	fmt.Println("todos voltaram")
}
```

```text
todos voltaram
```

## O que ele não faz

| Preciso | Use |
| --- | --- |
| Só esperar | `WaitGroup` |
| Esperar e saber se algum **falhou** | [errgroup](/conceitos/errgroup-no-go) |
| Limitar quantos rodam juntos | errgroup com limite ou [worker pool](/conceitos/worker-pool-no-go) |
| Receber valores conforme ficam prontos | [Channel](/conceitos/channels-no-go) |
| Desistir de esperar depois de um tempo | [Context](/conceitos/context-no-go) nos ajudantes |

O `Wait` não tem prazo. Se um ajudante nunca volta, o ônibus nunca sai. O prazo precisa estar **no ajudante**.

> [!atencao] Panic dentro do Go
>
> A função passada a `Go` não pode dar panic: ele não é segurado, e derruba o programa inteiro. Se o serviço pode quebrar, ponha a [rede](/conceitos/panic-e-recover) dentro da função.
