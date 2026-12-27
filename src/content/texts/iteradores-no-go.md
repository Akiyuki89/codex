> [!definicao]
>
> Um **iterador** é uma função que entrega valores **um por vez** a quem está percorrendo. Desde o Go 1.23, o `range` aceita essas funções, e o pacote **`iter`** dá nome aos dois formatos: `iter.Seq` e `iter.Seq2`.

> [!analogia] A máquina de senhas da farmácia
>
> Ela não imprime mil senhas de manhã e deixa a pilha no balcão. Ela imprime **uma quando alguém aperta**. Se a farmácia fecha, ela para, e não sobrou papel. O iterador produz só o que pedem.

```animacao
maquina-de-senhas-go
```

## O primeiro

```go
func Senhas(ate int) iter.Seq[int] {
	return func(yield func(int) bool) {
		for n := 1; n <= ate; n++ {
			if !yield(n) {
				return // quem percorre parou
			}
		}
	}
}

func main() {
	for n := range Senhas(1_000_000) {
		if n > 3 {
			break
		}
		fmt.Println("senha", n)
	}
}
```

```text
senha 1
senha 2
senha 3
```

Pediu um milhão, usou três, e só quatro foram produzidas.

## O que é o yield

A palavra assusta mais que a ideia. **`yield` é o corpo do seu `for`**, transformado em função pelo Go.

**Uma volta do laço**

```fluxo
O iterador chama yield com um valor
O corpo do for roda com esse valor
Se o corpo terminou normalmente, yield devolve true
Se houve break ou return, yield devolve false
```

Recebeu `false`? Saia na hora. Se você insistir em chamar `yield` de novo, o programa para com um panic.

## Dois valores por volta

```go
func Numeradas(linhas []string) iter.Seq2[int, string] {
	return func(yield func(int, string) bool) {
		for i, l := range linhas {
			if !yield(i+1, l) {
				return
			}
		}
	}
}

func main() {
	for n, texto := range Numeradas([]string{"abrir", "fechar"}) {
		fmt.Println(n, texto)
	}
}
```

```text
1 abrir
2 fechar
```

## Ligar com o que já existe

Os pacotes `slices` e `maps` falam essa língua:

```go
precos := map[string]int{"cola": 5, "fita": 3, "arame": 9}

nomes := slices.Collect(maps.Keys(precos)) // iterador vira slice
fmt.Println(len(nomes))

for lote := range slices.Chunk([]int{1, 2, 3, 4, 5}, 2) {
	fmt.Print(lote, " ")
}
fmt.Println()

for parte := range strings.SplitSeq("a;b;c", ";") { // sem criar a lista
	fmt.Print(parte, " ")
}
```

```text
3
[1 2] [3 4] [5]
a b c
```

## Encadear filtros

Um iterador pode receber outro:

```go
func Filtrar[T any](seq iter.Seq[T], serve func(T) bool) iter.Seq[T] {
	return func(yield func(T) bool) {
		for x := range seq {
			if serve(x) && !yield(x) {
				return
			}
		}
	}
}

func main() {
	pares := Filtrar(slices.Values([]int{1, 2, 3, 4}), func(n int) bool {
		return n%2 == 0
	})
	fmt.Println(slices.Collect(pares))
}
```

```text
[2 4]
```

Nada roda na linha do `Filtrar`. O trabalho só acontece quando alguém percorre.

## Quando criar um

| Situação | Iterador? |
| --- | --- |
| Páginas de uma API, buscadas conforme o uso | Sim |
| Linhas de um arquivo enorme | Sim |
| Percorrer por dentro de uma árvore ou de um tipo seu | Sim |
| Uma lista que já está pronta na memória | Não: devolva o slice |

> [!nao] Esquecer a limpeza
>
> Se o iterador abre um arquivo, use `defer f.Close()` **dentro** dele. O `break` de quem percorre faz o `yield` devolver `false`, a função termina, e o `defer` roda.

> [!atencao] E se der erro no meio?
>
> O costume é um `iter.Seq2[T, error]`: cada volta traz o valor e o erro. Quem percorre confere o segundo, como em qualquer chamada: `for linha, err := range Ler(arquivo)`. E, para pedir um item por vez, fora de um `for`, há o [iter.Pull](/conceitos/iter-pull-no-go).
