> [!definicao]
>
> **Inferência** é o compilador descobrir o tipo que falta. Você escreve `Maior(3, 7)`, e ele completa `Maior[int](3, 7)`. Quando não há **pista**, ele pede ajuda.

> [!analogia] O sapateiro que olha o pé
>
> Você entra na loja e ele diz: “38”. Não perguntou nada: **viu** o seu pé. Mas, se você pede um sapato **para presente**, ele olha em volta e não vê pé nenhum. Aí precisa perguntar o número.

```animacao
sapateiro-que-olha-go
```

## Com pista

```go
func Repetir[T any](valor T, vezes int) []T {
	lista := make([]T, vezes)
	for i := range lista {
		lista[i] = valor
	}
	return lista
}
```

```go
fmt.Println(Repetir("oi", 2))       // T = string
fmt.Println(Repetir[float64](1, 2)) // T escolhido por você
fmt.Printf("%T\n", Repetir(1, 2))   // número solto: T = int
fmt.Printf("%T\n", Repetir(1.5, 2)) // com ponto: T = float64
```

```text
[oi oi]
[1 1]
[]int
[]float64
```

## Sem pista

```go
func Ler[T any](texto string) (T, error) {
	var v T
	err := json.Unmarshal([]byte(texto), &v)
	return v, err
}

func main() {
	n, err := Ler("42") // ler o quê?
	fmt.Println(n, err)
}
```

```text
./main.go:23:15: in call to Ler, cannot infer T (declared at ./main.go:16:10)
```

O `T` só aparece no **retorno**. O Go não olha para o que você vai fazer com `n` depois. Diga o tipo:

```go
func Ler[T any](texto string) (T, error) {
	var v T
	err := json.Unmarshal([]byte(texto), &v)
	return v, err
}

func main() {
	fmt.Println(Ler[int]("42"))
	fmt.Println(Ler[[]string](`["cola","fita"]`))
}
```

```text
42 <nil>
[cola fita] <nil>
```

## Dizer só uma parte

Você pode informar os primeiros e deixar o resto por conta do Go. Por isso, o tipo que **não** tem pista vem primeiro na lista:

```go
func Converter[Para, De any](itens []De, f func(De) Para) []Para {
	saida := make([]Para, 0, len(itens))
	for _, it := range itens {
		saida = append(saida, f(it))
	}
	return saida
}

func main() {
	// Para = any foi dito; De = int foi visto na lista
	r := Converter[any]([]int{1, 2}, func(n int) any { return n * 10 })
	fmt.Printf("%T %v\n", r, r)
}
```

```text
[]interface {} [10 20]
```

## A lista com nome próprio

Um detalhe que explica muita assinatura estranha da biblioteca padrão:

```go
type Fila []string

func (f Fila) Primeiro() string { return f[0] }

func SemVazios1[E comparable](s []E) []E { // devolve uma lista comum
	var zero E
	return slices.DeleteFunc(s, func(e E) bool { return e == zero })
}

func SemVazios2[S ~[]E, E comparable](s S) S { // devolve o mesmo tipo que entrou
	var zero E
	return slices.DeleteFunc(s, func(e E) bool { return e == zero })
}

func main() {
	fmt.Printf("%T\n", SemVazios1(Fila{"ana", ""}))

	f := SemVazios2(Fila{"ana", ""})
	fmt.Printf("%T %s\n", f, f.Primeiro())
}
```

```text
[]string
main.Fila ana
```

`S ~[]E` diz: “`S` é qualquer tipo feito de uma lista de `E`”. O Go vê a `Fila`, descobre `S`, e dali descobre `E`. As funções do pacote [`slices`](/conceitos/pacotes-slices-e-maps) usam isso para não apagar o nome do seu tipo.

## Função genérica no lugar de uma comum

Quando o destino já diz a forma, os colchetes são dispensados:

```go
func Texto[T any](v T) string { return fmt.Sprint("<", v, ">") }

func main() {
	var f func(int) string = Texto // T = int, visto no destino
	fmt.Println(f(7))

	lista := []func(bool) string{Texto} // aqui também
	fmt.Println(lista[0](true))
}
```

```text
<7>
<true>
```

## Resumo

| Escrita | O Go descobre? |
| --- | --- |
| `Repetir("oi", 2)` | Sim, pelo argumento |
| `Ler("42")` | Não: só aparece no retorno |
| `var f func(int) string = Texto` | Sim, pelo destino |
| `Caixa{valor: 1}`, com `Caixa[T]` | Não: tipo genérico pede `Caixa[int]{…}` |
| `NovaCaixa(1)`, que devolve `Caixa[T]` | Sim: agora há um argumento |

As duas últimas linhas explicam por que tantos pacotes têm uma função `New…`: ela deixa a chamada limpa.

> [!sim] Só escreva os colchetes quando pedirem
>
> `slices.Contains[[]string](nomes, "Ana")` funciona e cansa. O editor mostra o tipo descoberto quando você passa o mouse.

> [!nao] Mudar a ordem dos parâmetros de tipo
>
> Numa função pública, quem escreveu `Converter[any]` depende da ordem. Trocá-la quebra o código dos outros, como trocar os parâmetros comuns.

> [!atencao] Número solto misturado
>
> `max(1, 2.5)` funciona, e numa função sua `Maior(1, 2.5)` também: o Go escolhe `float64` para os dois. Já uma **variável** `int` junto de `2.5` não compila. Variável já tem tipo, e [conversão](/conceitos/conversoes-e-strconv-no-go) é com você.
