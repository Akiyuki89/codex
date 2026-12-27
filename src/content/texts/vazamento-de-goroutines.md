> [!definicao]
>
> Um **vazamento de goroutine** é uma goroutine que ficou **presa para sempre**: espera algo que nunca virá. O [coletor de lixo](/conceitos/coletor-de-lixo-do-go) não a recolhe, e a memória que ela segura também fica.

> [!analogia] O motoboy esquecido
>
> Você pediu a entrega em três restaurantes e aceitou **a primeira** que chegou. Os outros dois motoboys continuam na sua porta, tocando a campainha, porque ninguém disse que não precisava mais. Todo dia são mais dois. Um mês depois, não dá para sair de casa.

```animacao
motoboy-esquecido-go
```

## Vendo acontecer

```go
func maisRapido(lojas []string) string {
	resposta := make(chan string) // sem vagas
	for _, l := range lojas {
		go func() { resposta <- l }()
	}
	return <-resposta // pega uma e vai embora
}

func main() {
	antes := runtime.NumGoroutine()
	for range 100 {
		maisRapido([]string{"a", "b", "c"})
	}
	time.Sleep(20 * time.Millisecond)
	fmt.Println("sobraram", runtime.NumGoroutine()-antes)
}
```

```text
sobraram 200
```

Cem chamadas, três ajudantes em cada, um atendido. Os outros duzentos estão com o braço estendido até o programa acabar.

## Os consertos

**Dê lugar para todos entregarem.** Com vagas suficientes, cada um deixa a resposta e vai embora:

```go
func maisRapido(lojas []string) string {
	resposta := make(chan string, len(lojas)) // uma vaga para cada
	for _, l := range lojas {
		go func() { resposta <- l }()
	}
	return <-resposta
}

func main() {
	antes := runtime.NumGoroutine()
	for range 100 {
		maisRapido([]string{"a", "b", "c"})
	}
	time.Sleep(20 * time.Millisecond)
	fmt.Println("sobraram", runtime.NumGoroutine()-antes)
}
```

```text
sobraram 0
```

**Ou avise que acabou**, com [context](/conceitos/context-no-go). É melhor quando o trabalho custa caro, porque o ajudante para no meio em vez de terminar à toa.

## O detector do Go 1.27

A partir do **Go 1.27**, o runtime sabe apontar goroutines que **não têm mais como** acordar. O perfil se chama `goroutineleak`:

```go
func vazar() {
	resposta := make(chan string)
	for range 5 {
		go func() { resposta <- "oi" }()
	}
	<-resposta // um atendido, quatro presos
}

func main() {
	vazar()
	time.Sleep(10 * time.Millisecond)

	var saida bytes.Buffer
	pprof.Lookup("goroutineleak").WriteTo(&saida, 1)
	linha, _, _ := strings.Cut(saida.String(), "\n")
	fmt.Println(linha)
}
```

```text
goroutineleak profile: total 4
```

O perfil completo traz a linha do código em que cada uma parou. Num servidor com o [pprof](/conceitos/pprof-no-go) ligado, o endereço é `/debug/pprof/goroutineleak`.

Ele não pega tudo. Se o channel ainda pode ser alcançado, por uma variável global, por exemplo, o Go não tem como saber que ninguém vai usá-lo.

## De onde costumam vir

| Causa | Conserto |
| --- | --- |
| Quem recebia desistiu | Buffer do tamanho das respostas, ou context |
| `for range` num channel que ninguém fecha | Quem envia fecha |
| Chamada de rede sem prazo | [Timeout no cliente](/conceitos/cliente-http-no-go) |
| Goroutine que vive num laço sem saída | `case <-ctx.Done(): return` |

> [!sim] Duas perguntas antes de cada go
>
> **Como ela termina?** **Quem espera por ela?** Escreva a resposta num comentário, se não for óbvia.

## Como desconfiar

Acompanhe o número de goroutines nas métricas do servidor. Ele pode subir com o movimento, mas precisa **descer** depois. Uma escada que só sobe, dia após dia, é vazamento.

> [!atencao] Pegue no teste
>
> O pacote [synctest](/conceitos/synctest-no-go) roda o teste numa bolha e **falha** se alguma goroutine ficar presa quando ele terminar. É o jeito mais barato de achar um vazamento: antes de ele ir para produção.
