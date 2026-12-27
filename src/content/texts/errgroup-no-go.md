> [!definicao]
>
> O **`errgroup`** dispara várias goroutines, **espera** todas e devolve o **primeiro erro**. Pode também cancelar as que sobraram e limitar quantas rodam juntas.

> [!analogia] O passeio em grupo com guia
>
> O guia sai com cinco turistas. Se um torce o pé, ele avisa pelo rádio: “**passeio cancelado, voltem todos**”, e na volta conta **quem** se machucou. E a van só leva três por vez: os outros esperam a próxima viagem.

```animacao
passeio-com-guia-go
```

## Instalar

Ele não vem com a biblioteca padrão. É um módulo extra, feito pela mesma equipe:

```bash
go get golang.org/x/sync
```

## Esperar com erro

```go main.go
package main

import (
	"fmt"

	"golang.org/x/sync/errgroup"
)

func buscar(pagina string) (string, error) {
	if pagina == "frete" {
		return "", fmt.Errorf("buscar %s: serviço fora do ar", pagina)
	}
	return pagina + " ok", nil
}

func main() {
	var g errgroup.Group
	paginas := []string{"estoque", "frete", "preço"}
	respostas := make([]string, len(paginas))

	for i, p := range paginas {
		g.Go(func() error {
			r, err := buscar(p)
			if err != nil {
				return err
			}
			respostas[i] = r
			return nil
		})
	}

	err := g.Wait()
	fmt.Println("erro:", err)
	fmt.Printf("%q\n", respostas)
}
```

```text
erro: buscar frete: serviço fora do ar
["estoque ok" "" "preço ok"]
```

A função agora **devolve** `error`. O `Wait` espera todo mundo e entrega o primeiro que falhou. Cada tarefa grava só na sua posição, então não é preciso trava.

## Uma falhou, avise as outras

```go
g, ctx := errgroup.WithContext(context.Background())

g.Go(func() error {
	return errors.New("cartão recusado")
})
g.Go(func() error {
	select {
	case <-time.After(5 * time.Second): // separar o estoque
		return nil
	case <-ctx.Done():
		fmt.Println("estoque: parei, não vale mais a pena")
		return ctx.Err()
	}
})

fmt.Println(g.Wait())
```

```text
estoque: parei, não vale mais a pena
cartão recusado
```

O pagamento falhou, e o estoque nem terminou de separar. Isso só funciona se cada tarefa usar o **`ctx` do grupo**. É fácil usar o de fora por engano.

## Quantos por vez

```go
var g errgroup.Group
g.SetLimit(2) // a van leva dois

var agora, maximo atomic.Int32
for range 8 {
	g.Go(func() error {
		n := agora.Add(1)
		defer agora.Add(-1)
		for m := maximo.Load(); n > m && !maximo.CompareAndSwap(m, n); m = maximo.Load() {
		}
		time.Sleep(3 * time.Millisecond)
		return nil
	})
}
g.Wait()
fmt.Println("no máximo", maximo.Load(), "ao mesmo tempo")
```

```text
no máximo 2 ao mesmo tempo
```

Com o limite cheio, o próprio `g.Go` **espera** uma vaga. Mil arquivos para baixar, dez por vez, e nenhuma fila para administrar.

## WaitGroup ou errgroup?

| Preciso | WaitGroup | errgroup |
| --- | --- | --- |
| Só esperar | Sim | Sim |
| Saber do erro | Não | Sim |
| Cancelar o resto | Não | Com `WithContext` |
| Limitar quantos | Não | Com `SetLimit` |
| Vem com o Go | Sim | Não |

> [!nao] Usar o ctx do grupo depois do Wait
>
> Quando o `Wait` volta, o context do grupo é cancelado, **mesmo sem erro**. Para o passo seguinte, use o context de fora.

> [!atencao] Só o primeiro erro volta
>
> Se três tarefas falharem, você fica sabendo de uma. Precisa de todas? Guarde cada erro na sua posição de um slice e junte no fim com [errors.Join](/conceitos/errors-is-as-e-astype), devolvendo `nil` nas tarefas.
