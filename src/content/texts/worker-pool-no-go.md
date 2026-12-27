> [!definicao]
>
> Um **worker pool** é um grupo de **tamanho fixo** de goroutines que pega tarefas da mesma fila. A fila pode ter um milhão de itens, e trabalham só os que você definiu.

> [!analogia] Os caixas do supermercado
>
> Há duzentos clientes, e o mercado não abre duzentos caixas. Abre **cinco**. Cada caixa atende um cliente, chama o próximo e segue. Quando a porta fecha e a fila acaba, os cinco vão para casa.

```animacao
cinco-caixas-abertos-go
```

## Por que limitar, se goroutine é leve?

A goroutine é leve. **O que ela usa**, não: conexões com o banco, arquivos abertos, a API do vizinho, memória. Cem mil goroutines baixando arquivos derrubam alguém, e pode ser você.

## O desenho completo

```go
type Resultado struct {
	Arquivo string
	Bytes   int
}

func processar(arquivos []string, trabalhadores int) []Resultado {
	fila := make(chan string)
	saida := make(chan Resultado)

	var g sync.WaitGroup
	for range trabalhadores {
		g.Go(func() {
			for arq := range fila { // pega o próximo
				saida <- Resultado{arq, len(arq)}
			}
		})
	}

	go func() { // põe na fila e fecha
		defer close(fila)
		for _, arq := range arquivos {
			fila <- arq
		}
	}()

	go func() { // espera todos e fecha a saída
		g.Wait()
		close(saida)
	}()

	var todos []Resultado
	for r := range saida {
		todos = append(todos, r)
	}
	return todos
}
```

```go
rs := processar([]string{"a.jpg", "praia.jpg", "bolo.jpg", "gato.jpg"}, 2)

slices.SortFunc(rs, func(a, b Resultado) int { return cmp.Compare(a.Arquivo, b.Arquivo) })
fmt.Println(rs)
```

```text
[{a.jpg 5} {bolo.jpg 8} {gato.jpg 8} {praia.jpg 9}]
```

Leia por partes:

**Quem faz o quê**

```fluxo
Os trabalhadores ficam em volta da fila
Uma goroutine enche a fila e fecha
Cada trabalhador sai quando a fila acaba
Quando todos saíram, a saída é fechada
Quem lê a saída junta tudo e termina
```

A saída não tem ordem garantida. Se a ordem importa, leve o índice junto no resultado.

## Quantos trabalhadores?

| Tipo de trabalho | Ponto de partida |
| --- | --- |
| Conta pesada, imagem, compactação | `runtime.GOMAXPROCS(0)`, o número de núcleos à disposição |
| Rede e banco, que passam o tempo **esperando** | Dezenas, até o limite do outro lado |

É um chute inicial. Meça, mude e meça de novo.

## O limitador curto

Quando não precisa de fila nem de resultados, um channel com vagas faz o papel de **semáforo**. Quem quer entrar ocupa uma vaga:

```go
vagas := make(chan struct{}, 3)
var g sync.WaitGroup
var feitas atomic.Int32

for range 10 {
	vagas <- struct{}{} // ocupa: espera se estiver cheio
	g.Go(func() {
		defer func() { <-vagas }() // devolve
		feitas.Add(1)
	})
}
g.Wait()
fmt.Println("feitas:", feitas.Load())
```

```text
feitas: 10
```

O [errgroup com SetLimit](/conceitos/errgroup-no-go) é isso, pronto e com erros. Para o dia a dia, comece por ele.

## Limitar por tempo

“No máximo 10 por **segundo**” é outra coisa: não importa quantos rodam juntos, e sim o ritmo. Para isso existe o módulo `golang.org/x/time/rate`, com `rate.NewLimiter` e o método `Wait(ctx)`. O exemplo completo está em [rate limiting](/conceitos/rate-limiting-no-go).

> [!nao] O trabalhador que morre
>
> Se um trabalhador dá [panic](/conceitos/panic-e-recover), o programa cai. Se ele sai por engano com `return` no meio do laço, sobra um caixa a menos, e ninguém nota. Trate o erro **dentro** do laço e siga para a próxima tarefa.

> [!atencao] A fila sem buffer é um freio bom
>
> Com `make(chan string)`, quem enche a fila anda no ritmo de quem esvazia. Isso se chama contrapressão. Com um buffer de um milhão, você leria tudo para a memória antes de processar o primeiro.
