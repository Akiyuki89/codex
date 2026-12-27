> [!definicao]
>
> Um channel **com buffer** tem **vagas**: guarda alguns valores enquanto ninguém os pega. **Fechar** (`close`) avisa quem recebe que **não vem mais nada**.

> [!analogia] A prateleira do balcão
>
> Entre a cozinha e o salão, agora há uma **prateleira com três lugares**. O cozinheiro deixa o prato e volta ao fogão, sem esperar. Só para se a prateleira estiver cheia. No fim da noite, ele vira a placa: “**cozinha fechada**”. O garçom ainda serve o que ficou ali.

```animacao
prateleira-do-balcao-go
```

## Com vagas

```go
prateleira := make(chan string, 2) // duas vagas

prateleira <- "sopa"
prateleira <- "massa" // ninguém pegou ainda, e tudo bem
fmt.Println(len(prateleira), cap(prateleira))

fmt.Println(<-prateleira, <-prateleira) // sai na ordem em que entrou
```

```text
2 2
sopa massa
```

| | Sem buffer | Com buffer |
| --- | --- | --- |
| Quem envia espera | Até alguém pegar | Só se estiver cheio |
| Quem recebe espera | Até alguém enviar | Só se estiver vazio |
| Garante que o outro recebeu? | Sim | Não |

## Fechar e percorrer

```go
pedidos := make(chan string)

go func() {
	defer close(pedidos)
	for _, p := range []string{"sopa", "massa", "bolo"} {
		pedidos <- p
	}
}()

for p := range pedidos { // até fechar
	fmt.Println("servir", p)
}
fmt.Println("fim da noite")
```

```text
servir sopa
servir massa
servir bolo
fim da noite
```

Sem o `close`, o `for` esperaria o quarto prato para sempre.

## Ler de um channel fechado

```go
c := make(chan int, 1)
c <- 7
close(c)

v, ok := <-c
fmt.Println(v, ok) // ainda havia um
v, ok = <-c
fmt.Println(v, ok) // acabou
```

```text
7 true
0 false
```

Primeiro saem os valores que ficaram. Depois, cada leitura devolve o valor zero **na hora**, com `ok` falso. Fechado, ele nunca mais faz ninguém esperar.

## As regras do fechamento

| Ação | Num channel fechado |
| --- | --- |
| Receber | Funciona: zero e `false` |
| Enviar | **panic** |
| Fechar de novo | **panic** |

```go
c := make(chan int)
close(c)
c <- 1
```

```text
panic: send on closed channel
…
```

Daí saem duas regras:

- **Quem envia é quem fecha.** Quem recebe não sabe se ainda vem coisa.
- **Vários enviando?** Ninguém fecha sozinho. Alguém espera todos terminarem e então fecha, como no [worker pool](/conceitos/worker-pool-no-go).

E nem todo channel precisa ser fechado. Se ninguém está percorrendo com `range`, o coletor de lixo recolhe o channel do mesmo jeito.

## De que tamanho?

- **0**: o padrão. Os dois lados andam juntos.
- **1**: para uma resposta única, quando quem espera pode desistir. O ajudante deixa o valor e vai embora.
- **O número de tarefas**: quando você sabe quantos resultados virão.

> [!nao] Buffer para consertar travamento
>
> Se o programa trava e você põe `100` no buffer até destravar, o problema só foi adiado para o centésimo primeiro item. Descubra quem deixou de receber.

> [!atencao] Fila cheia é informação
>
> Uma prateleira que vive cheia diz que a cozinha está mais rápida que o salão. Aumentar a prateleira não muda isso. O que muda é ter **mais garçons**, ou cozinhar menos.
