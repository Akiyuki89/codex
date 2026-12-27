> [!definicao]
>
> Um **pipeline** é uma sequência de etapas ligadas por [channels](/conceitos/channels-no-go). Cada etapa recebe itens, faz **uma** coisa e envia o resultado para a próxima.

> [!analogia] A pizzaria em noite cheia
>
> Um **abre** a massa, outro **recheia**, outro **assa**. Enquanto a primeira pizza está no forno, a segunda recebe queijo, e a terceira está sendo aberta. Ninguém espera uma pizza ficar pronta para começar a próxima.

```animacao
pizzaria-em-etapas-go
```

## Três etapas

```go
func ler(ctx context.Context, linhas ...string) <-chan string {
	saida := make(chan string)
	go func() {
		defer close(saida)
		for _, l := range linhas {
			select {
			case saida <- l:
			case <-ctx.Done():
				return
			}
		}
	}()
	return saida
}

func limpar(ctx context.Context, entrada <-chan string) <-chan string {
	saida := make(chan string)
	go func() {
		defer close(saida)
		for l := range entrada {
			select {
			case saida <- strings.ToLower(strings.TrimSpace(l)):
			case <-ctx.Done():
				return
			}
		}
	}()
	return saida
}

func main() {
	ctx, cancelar := context.WithCancel(context.Background())
	defer cancelar()

	nomes := limpar(ctx, ler(ctx, " ANA ", "Bia", "  CAIO"))
	for n := range nomes {
		fmt.Println("gravar", n)
	}
}
```

```text
gravar ana
gravar bia
gravar caio
```

Cada etapa segue **a mesma receita**:

1. Cria a sua saída.
2. Dispara uma goroutine que lê a entrada e escreve na saída.
3. Fecha a saída com `defer`.
4. Devolve a saída, só para leitura.

Fechou a primeira, a segunda percebe, termina e fecha a dela. O fim **desce sozinho** pela linha.

## Por que o select em cada envio

Imagine que a `main` desistiu no segundo item. Sem ouvir o `ctx`, o `limpar` ficaria preso tentando entregar um item que ninguém quer, para sempre. Com ele, o `defer cancelar()` manda todos embora.

## Uma etapa lenta

Assar demora mais que abrir a massa. Ponha **mais fornos**: várias goroutines lendo da mesma entrada. É o [worker pool](/conceitos/worker-pool-no-go) no meio do pipeline.

```ramos
fila de massas
forno 1 -> pizza pronta
forno 2 -> pizza pronta
forno 3 -> pizza pronta
```

Repartir assim se chama *fan-out* (abrir o leque). Juntar as saídas num channel só é *fan-in* (fechar o leque).

## Precisa mesmo de um pipeline?

| Situação | Melhor |
| --- | --- |
| Etapas rápidas, tudo na memória | Um `for` com três chamadas de função |
| Percorrer em etapas, sem paralelismo | [Iteradores](/conceitos/iteradores-no-go) |
| Etapas que **esperam** rede ou disco | Pipeline |
| Uma etapa muito mais lenta que as outras | Pipeline com vários trabalhadores nela. Veja [fan-out e fan-in](/conceitos/fan-out-e-fan-in-no-go) |

> [!nao] Uma etapa por linha de código
>
> Passar um item por um channel custa bem mais que chamar uma função. Se a etapa só troca maiúsculas, como no exemplo, junte com a vizinha. O exemplo é pequeno para caber na tela.

> [!atencao] Erro no meio da linha
>
> O channel leva um valor só. Para levar o erro junto, envie uma struct com os dois, como `type item struct { nome string; err error }`, ou rode as etapas dentro de um [errgroup](/conceitos/errgroup-no-go) com o context dele: a primeira falha para a linha inteira.
