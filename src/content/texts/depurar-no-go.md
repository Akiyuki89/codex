> [!definicao]
>
> **Depurar** é acompanhar o programa por dentro para achar um defeito. O **Delve** (`dlv`) é o depurador do Go: ele para numa linha, mostra o que há em cada variável e anda passo a passo.

> [!analogia] O replay do gol
>
> No estádio, o lance passou em um segundo, e ninguém viu a falta. Na TV, o juiz **congela a imagem**, volta, avança quadro a quadro e dá zoom no pé. O programa roda rápido demais para o olho. O ponto de parada é o botão de pausa.

```animacao
replay-do-gol-go
```

## O defeito

A média das notas sai errada, e o código parece bom:

```go main.go
package main

import "fmt"

func media(notas []int) int {
	soma := 0
	for i := 1; i < len(notas); i++ {
		soma += notas[i]
	}
	return soma / len(notas)
}

func main() {
	fmt.Println(media([]int{9, 6, 6}))
}
```

```bash
go run .
```

```text
4
```

Devia ser 7.

## A sessão

Instale com `go install github.com/go-delve/delve/cmd/dlv@latest`. Depois, dentro da pasta, `dlv debug` compila e abre um terminal próprio. Estes são os comandos que vamos digitar:

```text comandos.txt
break main.go:8
continue
print i
print notas[i]
next
next
print soma
exit
```

```bash
dlv debug --init comandos.txt
```

```text
Type 'help' for list of commands.
Breakpoint 1 set at 0x4b6429 for main.media() ./main.go:8
> [Breakpoint 1] main.media() ./main.go:8 (hits goroutine(1):1 total:1) (PC: 0x4b6429)
[33m  [34m   3:    [0mimport[0m [32m"fmt"[0m
[33m  [34m   4:    [0m
[33m  [34m   5:    [0m[0mfunc[0m media(notas []int) int {
[33m  [34m   6:    [0m[90m    [0msoma := [0m0[0m
[33m  [34m   7:    [0m[90m    [0mfor[0m i := [0m1[0m; i < len(notas); i++ {
[33m=>[34m   8:    [0m[90m    [0m[90m    [0msoma += notas[i]
[33m  [34m   9:    [0m[90m    [0m}
[33m  [34m  10:    [0m[90m    [0mreturn[0m soma / len(notas)
[33m  [34m  11:    [0m}
[33m  [34m  12:    [0m
[33m  [34m  13:    [0m[0mfunc[0m main() {
1
6
> main.media() ./main.go:7 (PC: 0x4b6455)
[33m  [34m   2:    [0m
[33m  [34m   3:    [0m[0mimport[0m [32m"fmt"[0m
[33m  [34m   4:    [0m
[33m  [34m   5:    [0m[0mfunc[0m media(notas []int) int {
[33m  [34m   6:    [0m[90m    [0msoma := [0m0[0m
[33m=>[34m   7:    [0m[90m    [0mfor[0m i := [0m1[0m; i < len(notas); i++ {
[33m  [34m   8:    [0m[90m    [0m[90m    [0msoma += notas[i]
[33m  [34m   9:    [0m[90m    [0m}
[33m  [34m  10:    [0m[90m    [0mreturn[0m soma / len(notas)
[33m  [34m  11:    [0m}
[33m  [34m  12:    [0m
> [Breakpoint 1] main.media() ./main.go:8 (hits goroutine(1):2 total:2) (PC: 0x4b6429)
[33m  [34m   3:    [0mimport[0m [32m"fmt"[0m
[33m  [34m   4:    [0m
[33m  [34m   5:    [0m[0mfunc[0m media(notas []int) int {
[33m  [34m   6:    [0m[90m    [0msoma := [0m0[0m
[33m  [34m   7:    [0m[90m    [0mfor[0m i := [0m1[0m; i < len(notas); i++ {
[33m=>[34m   8:    [0m[90m    [0m[90m    [0msoma += notas[i]
[33m  [34m   9:    [0m[90m    [0m}
[33m  [34m  10:    [0m[90m    [0mreturn[0m soma / len(notas)
[33m  [34m  11:    [0m}
[33m  [34m  12:    [0m
[33m  [34m  13:    [0m[0mfunc[0m main() {
6
```

Olhe o primeiro `print i`: respondeu **1**. O laço pulou a posição zero, e a nota 9 ficou de fora. Achado o defeito: `i := 1` devia ser `i := 0`. Ou, melhor, `for _, n := range notas`.

## Os comandos que bastam

| Comando | Curto | Faz |
| --- | --- | --- |
| `break main.go:8` | `b` | Ponto de parada |
| `continue` | `c` | Roda até o próximo |
| `next` | `n` | Uma linha, sem entrar nas funções |
| `step` | `s` | Uma linha, entrando |
| `stepout` | `so` | Sai da função atual |
| `print x` | `p` | Mostra um valor |
| `locals`, `args` | | Todas as variáveis, todos os parâmetros |
| `stack` | `bt` | Por onde o programa chegou aqui |
| `goroutines` | `grs` | A lista de goroutines |

Para parar só num caso: `break main.go:8` e depois `condition 1 i == 2`.

## No editor

No VS Code e no GoLand, é o mesmo Delve com botões: clique ao lado do número da linha para pôr o ponto, e **F5** para começar. Para depurar um **teste**, clique em *debug test*, em cima da função.

> [!sim] Reproduza num teste primeiro
>
> Um [teste](/conceitos/testes-em-go) que falha é o ponto de partida perfeito: roda em um segundo e sempre do mesmo jeito. No terminal, `dlv test -- -test.run TestMedia`.

## Quando não usar o depurador

| Situação | Melhor |
| --- | --- |
| Quero ver o caminho de mil itens | [Registros](/conceitos/slog-no-go) |
| Defeito que depende do tempo, com goroutines | [-race](/conceitos/data-race-no-go) e [synctest](/conceitos/synctest-no-go): pausar muda o momento |
| Está lento | [pprof](/conceitos/pprof-no-go) |
| Travou | [Despejo das goroutines](/conceitos/deadlock-no-go) |

E um `fmt.Printf("%+v\n", x)` continua sendo uma ferramenta honesta.

> [!atencao] O compilador embaralha as linhas
>
> O Go otimiza o código, e variáveis podem sumir ou aparecer como `optimized out`. O `dlv debug` já desliga isso. Para investigar um executável pronto, compile com `go build -gcflags="all=-N -l"`.
