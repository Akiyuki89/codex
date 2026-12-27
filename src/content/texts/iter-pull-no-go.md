> [!definicao]
>
> Um [iterador](/conceitos/iteradores-no-go) comum **empurra**: chama o corpo do seu `for` a cada item. O **`iter.Pull`** o transforma em um que você **puxa**, chamando `next()` quando quiser.

> [!analogia] A torneira e o conta-gotas
>
> Com a **torneira** aberta, a água vem no ritmo dela, e você corre com o balde. Com o **conta-gotas**, cai uma gota quando **você** aperta. Para misturar dois remédios, uma gota de cada, ninguém usa torneira.

```animacao
torneira-e-conta-gotas-go
```

## Puxar

```go
cores := slices.Values([]string{"azul", "verde"})

next, stop := iter.Pull(cores)
defer stop()

fmt.Println(next())
fmt.Println(next())
fmt.Println(next()) // acabou: valor zero e false
```

```text
azul true
verde true
 false
```

Entre um `next` e outro, você faz o que quiser: pede de outro lugar, espera, desiste.

## O caso que pede isso: dois ao mesmo tempo

Um `for range` percorre **um** iterador. Para casar dois, puxe o segundo:

```go
func Juntos[A, B any](a iter.Seq[A], b iter.Seq[B]) iter.Seq2[A, B] {
	return func(yield func(A, B) bool) {
		next, stop := iter.Pull(b)
		defer stop()

		for x := range a { // este empurra
			y, ok := next() // este eu puxo
			if !ok || !yield(x, y) {
				return // o mais curto manda
			}
		}
	}
}

func main() {
	nomes := slices.Values([]string{"Ana", "Bia", "Caio"})
	notas := slices.Values([]int{10, 8})

	for nome, nota := range Juntos(nomes, notas) {
		fmt.Println(nome, nota)
	}
}
```

```text
Ana 10
Bia 8
```

Só um dos dois precisou do `Pull`. Vale economizar: puxar custa mais do que empurrar.

## Intercalar dois em ordem

Duas filas já ordenadas viram uma, também ordenada. A decisão de **qual** avançar muda a cada passo, e aí são dois conta-gotas:

```go
func Intercalar(a, b iter.Seq[int]) iter.Seq[int] {
	return func(yield func(int) bool) {
		nextA, stopA := iter.Pull(a)
		defer stopA()
		nextB, stopB := iter.Pull(b)
		defer stopB()

		x, temA := nextA()
		y, temB := nextB()
		for temA || temB {
			if temA && (!temB || x <= y) {
				if !yield(x) {
					return
				}
				x, temA = nextA()
			} else {
				if !yield(y) {
					return
				}
				y, temB = nextB()
			}
		}
	}
}

func main() {
	manha := slices.Values([]int{8, 9, 11})
	tarde := slices.Values([]int{9, 10, 15})
	fmt.Println(slices.Collect(Intercalar(manha, tarde)))
}
```

```text
[8 9 9 10 11 15]
```

Serve para juntar arquivos de registro por horário sem carregar nenhum inteiro na memória.

## Por que o stop

Muitos iteradores têm algo para arrumar no fim, como fechar um arquivo:

```go
arquivo := func(yield func(string) bool) {
	fmt.Println("abriu")
	defer fmt.Println("fechou")
	for _, linha := range []string{"um", "dois", "três"} {
		if !yield(linha) {
			return
		}
	}
}

next, stop := iter.Pull(arquivo)
linha, _ := next()
fmt.Println("li", linha)
stop() // desisti: o iterador termina e roda os defers
```

```text
abriu
li um
fechou
```

Sem o `stop`, o iterador ficaria **congelado** no meio, com o arquivo aberto. Chamar `stop` duas vezes, ou depois do fim, não faz mal. Por isso o hábito é `defer stop()` logo na linha de baixo.

## Empurrar ou puxar

| Situação | Use |
| --- | --- |
| Percorrer do começo ao fim | `for range` |
| Dois ou mais ao mesmo tempo | `iter.Pull` em um deles, ou em todos |
| Espiar o primeiro item antes de decidir | `iter.Pull` |
| Guardar o ponto de parada numa struct e voltar depois | `iter.Pull` |
| Pares de chave e valor | `iter.Pull2` |

> [!nao] Chamar next de duas goroutines
>
> As duas funções são para **uma** goroutine por vez. A documentação trata o uso simultâneo como erro. Se várias precisam consumir, leia numa só e distribua por um [channel](/conceitos/channels-no-go).

> [!sim] Ofereça o iterador que empurra
>
> Se você publica uma função, devolva `iter.Seq`. Quem precisar puxar chama `iter.Pull` por conta própria. O caminho contrário dá mais trabalho.

> [!atencao] Como ele congela sem travar
>
> Por dentro, o `Pull` usa uma **corrotina** do runtime: a execução troca de mãos entre você e o iterador, sem passar pelo escalonador. Sai bem mais barato do que uma [goroutine](/conceitos/goroutines) com dois channels, o truque que se usava antes do Go 1.23.
