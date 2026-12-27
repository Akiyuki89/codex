> [!definicao]
>
> **Fan-out** é abrir o leque: um trabalho repartido entre várias goroutines. **Fan-in** é fechar: as respostas de todas chegam a **um lugar só**.

> [!analogia] As costureiras e a caixa
>
> Chegam trinta uniformes. A chefe **reparte** as peças entre cinco costureiras. Cada uma tem a sua mesa, mas todas põem o que ficou pronto na **mesma caixa**, na porta. Quem busca só olha a caixa. E só fecha a caixa quem sabe que a **última** costureira terminou.

```animacao
costureiras-e-a-caixa-go
```

## Fechar o leque: juntar channels

```go
func Juntar[T any](entradas ...<-chan T) <-chan T {
	saida := make(chan T)
	var g sync.WaitGroup
	for _, e := range entradas {
		g.Go(func() { // uma por entrada
			for v := range e {
				saida <- v
			}
		})
	}
	go func() {
		g.Wait() // a última costureira terminou
		close(saida)
	}()
	return saida
}
```

```go
func fonte(itens ...string) <-chan string {
	c := make(chan string)
	go func() {
		defer close(c)
		for _, it := range itens {
			c <- it
		}
	}()
	return c
}

func main() {
	todos := Juntar(fonte("loja-1", "loja-2"), fonte("site-1"), fonte("app-1", "app-2"))

	var r []string
	for v := range todos {
		r = append(r, v)
	}
	slices.Sort(r) // a chegada não tem ordem
	fmt.Println(r)
}
```

```text
[app-1 app-2 loja-1 loja-2 site-1]
```

Nenhuma das goroutines pode fechar a saída por conta própria: as outras ainda enviariam, e enviar num channel fechado é [panic](/conceitos/panic-e-recover). Por isso existe a goroutine extra, que só **espera e fecha**.

Quem lê precisa ir até o fim. Se pode desistir antes, passe um `ctx` e ponha um `select` no envio, como no [pipeline](/conceitos/pipeline-no-go).

## Manter a ordem

Quando você sabe quantos são, dispense a caixa. Cada um escreve **na sua posição**:

```go
func paralelo[T, U any](itens []T, limite int, f func(T) U) []U {
	saida := make([]U, len(itens))
	vagas := make(chan struct{}, limite)
	var g sync.WaitGroup
	for i, it := range itens {
		vagas <- struct{}{}
		g.Go(func() {
			defer func() { <-vagas }()
			saida[i] = f(it) // a casa i é só dela
		})
	}
	g.Wait()
	return saida
}

func main() {
	r := paralelo([]int{30, 10, 20}, 2, func(ms int) string {
		time.Sleep(time.Duration(ms) * time.Millisecond) // terminam fora de ordem
		return fmt.Sprint("demorou ", ms)
	})
	fmt.Println(r)
}
```

```text
[demorou 30 demorou 10 demorou 20]
```

O de 30 terminou por último e saiu em primeiro lugar, que é o dele. Na maioria dos programas, é **esta** a forma que você quer.

## A primeira resposta ganha

Três servidores têm o mesmo dado. Pergunte a todos e fique com o mais rápido:

```go
func perguntar(ctx context.Context, nome string, demora time.Duration) (string, error) {
	select {
	case <-time.After(demora):
		return nome, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}

func maisRapido(ctx context.Context, servidores map[string]time.Duration) (string, error) {
	ctx, cancelar := context.WithCancel(ctx)
	defer cancelar() // ao sair, manda os outros pararem

	respostas := make(chan string, len(servidores)) // cabe a de todos
	falhas := make(chan error, len(servidores))
	for nome, demora := range servidores {
		go func() {
			r, err := perguntar(ctx, nome, demora)
			if err != nil {
				falhas <- err
				return
			}
			respostas <- r
		}()
	}

	var ultima error
	for range servidores {
		select {
		case r := <-respostas:
			return r, nil
		case ultima = <-falhas:
		}
	}
	return "", ultima
}

func main() {
	fmt.Println(maisRapido(context.Background(), map[string]time.Duration{
		"recife": 200 * time.Millisecond, "natal": 5 * time.Millisecond,
	}))
}
```

```text
natal <nil>
```

O buffer do tamanho da lista garante que o atrasado entregue e vá embora, sem [vazar](/conceitos/vazamento-de-goroutines).

## Qual das três

| Preciso de | Forma |
| --- | --- |
| Todas as respostas, na ordem das perguntas | Slice por posição |
| Todas, assim que chegam | Fan-in num channel |
| Só a mais rápida | Channel com buffer e cancelamento |
| Tudo ou nada: uma falha encerra | [errgroup](/conceitos/errgroup-no-go) |

> [!nao] Abrir o leque sem limite
>
> Uma goroutine por linha de um arquivo de um milhão de linhas abre um milhão de conexões. Reparta entre um número fixo, ou use um [semáforo](/conceitos/semaforo-no-go).

> [!atencao] Perguntar a todos tem preço
>
> A técnica da mais rápida multiplica a carga dos servidores. Uma variação melhor: pergunte a um, espere um pouco mais que o normal e **só então** pergunte ao segundo. Ela tem nome: *hedged request*.
