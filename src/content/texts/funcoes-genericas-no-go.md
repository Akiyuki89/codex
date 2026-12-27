> [!definicao]
>
> Uma **função genérica** tem um **parâmetro de tipo**: você escreve a lógica uma vez, e o tipo exato é escolhido em cada chamada. O compilador confere cada uso.

> [!analogia] A forma de gelo
>
> A mesma forma faz cubo de **água**, de **suco** ou de **café**. Você não compra uma forma por bebida. Mas o que entra é o que sai: pôs suco, tira suco. Ela não transforma tudo em “líquido desconhecido”.

```animacao
forma-de-qualquer-bebida-go
```

## O problema

```go
func primeiroInt(xs []int) int         { return xs[0] }
func primeiroTexto(xs []string) string { return xs[0] }

func main() {
	fmt.Println(primeiroInt([]int{4, 5}), primeiroTexto([]string{"a"}))
}
```

```text
4 a
```

Duas funções iguais. Amanhã, dez.

## A forma

```go
func Primeiro[T any](xs []T) (T, bool) {
	if len(xs) == 0 {
		var zero T
		return zero, false
	}
	return xs[0], true
}

func main() {
	fmt.Println(Primeiro([]int{4, 5}))
	fmt.Println(Primeiro([]string{"cola", "fita"}))
	fmt.Println(Primeiro([]float64{}))
}
```

```text
4 true
cola true
0 false
```

Leia `[T any]` assim: “existe um tipo, vou chamá-lo de **T**, e ele pode ser **qualquer um**”. Daí em diante, `T` funciona como um tipo comum.

- **`var zero T`** cria o valor zero de um tipo que você ainda não conhece.
- Na chamada, você não escreveu o tipo. O Go **deduziu** olhando o argumento. Quando ele não consegue, diga: `Primeiro[int](nil)`.

## Mais de um tipo

```go
func Converter[De, Para any](xs []De, f func(De) Para) []Para {
	saida := make([]Para, 0, len(xs))
	for _, x := range xs {
		saida = append(saida, f(x))
	}
	return saida
}

func main() {
	precos := []int{5, 12}
	etiquetas := Converter(precos, func(p int) string {
		return fmt.Sprintf("R$ %d", p)
	})
	fmt.Printf("%q\n", etiquetas)
}
```

```text
["R$ 5" "R$ 12"]
```

É a famosa função *map* de outras linguagens. Em Go, um laço `for` também está ótimo, e muita gente o prefere.

## Generics, interface ou any

| Situação | Use |
| --- | --- |
| A lógica é a mesma, só muda o tipo | Generics |
| Cada tipo faz do **seu jeito** | [Interface](/conceitos/interfaces-no-go) |
| O tipo só é conhecido com o programa rodando | `any` |

Repare na diferença com `any`: se `Primeiro` devolvesse `any`, quem chama teria de [abrir a caixa](/conceitos/type-assertion-e-type-switch). Com `T`, entrou `int`, sai `int`.

> [!sim] Escreva duas vezes antes
>
> Faça a versão com um tipo só. Quando aparecer a segunda igual, pense em generics. Na terceira, faça.

## Alguém já fez

Antes de escrever a sua, olhe os [pacotes slices e maps](/conceitos/pacotes-slices-e-maps). `slices.Contains`, `slices.Index` e `maps.Clone` são funções genéricas prontas. Filtrar e transformar listas tem [artigo próprio](/conceitos/filtrar-mapear-e-reduzir-no-go).

> [!nao] Generics em tudo
>
> `func Imprimir[T fmt.Stringer](x T)` não ganha nada sobre `func Imprimir(x fmt.Stringer)`. Se o corpo só chama métodos, uma interface resolve com menos símbolos.

> [!atencao] O nome é curto de propósito
>
> `T` de *type*, `K` e `V` de *key* e *value*, `E` de *element*. Como o papel é quase sempre óbvio, uma letra basta. Quando há dois papéis parecidos, como `De` e `Para`, um nome ajuda.
