> [!definicao]
>
> O **`select`** parece um `switch`, mas cada caso é uma **operação de [channel](/conceitos/channels-no-go)**. Ele espera até uma delas ser possível e executa aquele caso.

> [!analogia] A telefonista
>
> Na mesa há **três telefones**. Ela não fica com a orelha colada no primeiro, esperando. Olha para todos e atende **o que tocar**. Se dois tocam juntos, atende qualquer um. E, se der seis horas, vai embora: o relógio também é um dos “telefones”.

```animacao
telefonista-de-tres-linhas-go
```

## O primeiro que tocar

```go
correio := make(chan string)
telefone := make(chan string)

go func() {
	time.Sleep(30 * time.Millisecond)
	correio <- "carta da Bia"
}()
go func() {
	time.Sleep(5 * time.Millisecond)
	telefone <- "ligação da Ana"
}()

for range 2 {
	select {
	case m := <-correio:
		fmt.Println("chegou", m)
	case m := <-telefone:
		fmt.Println("chegou", m)
	}
}
```

```text
chegou ligação da Ana
chegou carta da Bia
```

## Com prazo

```go
resposta := make(chan string, 1)
go func() {
	time.Sleep(200 * time.Millisecond) // demorado
	resposta <- "ok"
}()

select {
case r := <-resposta:
	fmt.Println(r)
case <-time.After(20 * time.Millisecond):
	fmt.Println("cansei de esperar")
}
```

```text
cansei de esperar
```

O `time.After` devolve um channel que recebe um valor quando o tempo acaba. Para o `select`, é só mais um telefone.

Repare no buffer de **1**. Sem ele, o ajudante atrasado ficaria preso para sempre tentando entregar, porque ninguém mais escuta. Esse é o [vazamento](/conceitos/vazamento-de-goroutines) mais comum.

## Sem esperar

Com `default`, o `select` olha e segue:

```go
fila := make(chan string, 1)

enviar := func(m string) {
	select {
	case fila <- m:
		fmt.Println("entrou:", m)
	default:
		fmt.Println("fila cheia, descartado:", m)
	}
}

enviar("pedido 1")
enviar("pedido 2")
```

```text
entrou: pedido 1
fila cheia, descartado: pedido 2
```

Um caso também pode ser um **envio**. Aqui, ele só acontece se houver vaga.

## Parar um ajudante

Este é o desenho que você mais vai ver em código de verdade:

```go
func trabalhar(ctx context.Context, tarefas <-chan int) {
	for {
		select {
		case <-ctx.Done():
			fmt.Println("mandaram parar")
			return
		case t := <-tarefas:
			fmt.Println("fazendo", t)
		}
	}
}

func main() {
	ctx, parar := context.WithCancel(context.Background())
	tarefas := make(chan int)

	var g sync.WaitGroup
	g.Go(func() { trabalhar(ctx, tarefas) })

	tarefas <- 1
	tarefas <- 2
	parar()
	g.Wait()
}
```

```text
fazendo 1
fazendo 2
mandaram parar
```

O [context](/conceitos/context-no-go) cuida do “pare”. O `select` escuta os dois ao mesmo tempo.

## Resumo dos casos

| Forma | Comportamento |
| --- | --- |
| Só casos de channel | Espera um deles |
| Com `time.After` | Espera, com prazo |
| Com `default` | Não espera |
| `select {}` vazio | Para esta goroutine para sempre |

> [!nao] for com select e default
>
> Um laço com `default` vazio gira sem parar e ocupa um núcleo inteiro do processador, sem fazer nada. Se não há o que fazer, tire o `default` e deixe esperar.

> [!atencao] Um channel nil desliga o caso
>
> Enviar ou receber num channel `nil` espera para sempre. Dentro de um `select`, isso é útil: quando uma fonte acabar, faça `correio = nil`, e aquele caso nunca mais será escolhido. Os outros seguem.
