> [!definicao]
>
> Um **array** é uma fileira de valores de tamanho **fixo**. Um **slice** é uma lista que pode crescer e mostrar só um **pedaço** de uma fileira. No dia a dia, você usa slices.

> [!analogia] A cartela de ovos e a sacola
>
> A **cartela** tem doze lugares, nem um a mais. Isso é um array. A **sacola** você abre e vai pondo coisas. Isso é um slice. Por baixo da sacola, sempre há uma cartela escondida, mas quem cuida dela é o Go.

```animacao
cartela-e-sacola-go
```

## Array

```go
var notas [3]int
notas[0] = 9
notas[2] = 7
fmt.Println(notas, len(notas))
```

```text
[9 0 7] 3
```

O `3` faz parte do tipo: `[3]int` e `[4]int` são tipos diferentes. Por isso arrays aparecem pouco, em coisas de tamanho certo, como as 8 casas de uma fileira de xadrez.

## Slice

```go
pecas := []string{"porca", "arruela"} // sem número entre os colchetes
pecas = append(pecas, "parafuso", "prego")

fmt.Println(pecas)
fmt.Println(len(pecas), pecas[0], pecas[len(pecas)-1])
```

```text
[porca arruela parafuso prego]
4 porca prego
```

O `append` **devolve** o slice novo. Guardar o resultado na mesma variável é obrigatório, e o motivo está em [len, cap e append](/conceitos/len-cap-e-append).

## Pegar um pedaço

```go
semana := []string{"seg", "ter", "qua", "qui", "sex"}
fmt.Println(semana[1:3]) // do 1 até antes do 3
fmt.Println(semana[:2])  // os dois primeiros
fmt.Println(semana[3:])  // do 3 em diante
```

```text
[ter qua]
[seg ter]
[qui sex]
```

Pense nos números como **marcas entre** os itens, e não em cima deles. `[1:3]` corta na marca 1 e na marca 3. Sobram `3 - 1 = 2` itens.

## Fora do limite

```go
pecas := []string{"porca", "arruela"}
i := 5
fmt.Println(pecas[i])
```

```text
panic: runtime error: index out of range [5] with length 2
…
```

O programa para com um [panic](/conceitos/panic-e-recover). Go prefere parar a ler memória que não é sua. Na dúvida, confira antes: `if i < len(pecas)`.

## Slice vazio e slice nil

```go
var vazio []int // nil: nunca foi preenchido
fmt.Println(vazio == nil, len(vazio))

vazio = append(vazio, 1) // funciona mesmo assim
fmt.Println(vazio)
```

```text
true 0
[1]
```

Um slice `nil` já serve para `len`, `range` e `append`. Você não precisa preparar nada antes.

> [!sim] Pergunte pelo tamanho
>
> Para saber se está vazio, use `len(lista) == 0`. Vale para o `nil` e para o vazio.

## Lista de listas

```go
tabuleiro := [][]string{
	{"X", "O", " "},
	{" ", "X", " "},
	{"O", " ", "X"},
}
fmt.Println(tabuleiro[1][1], len(tabuleiro))
```

```text
X 3
```

> [!atencao] Comparar tem regra
>
> Dois arrays do mesmo tipo podem ser comparados com `==`. Dois slices, não: o compilador recusa. Use `slices.Equal(a, b)`, do [pacote slices](/conceitos/pacotes-slices-e-maps).
