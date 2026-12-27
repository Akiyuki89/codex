> [!definicao]
>
> Uma **restrição** (*constraint*) é a regra que diz **quais tipos** podem ocupar um [parâmetro de tipo](/conceitos/funcoes-genericas-no-go). Ela também define o que a sua função pode fazer com eles.

> [!analogia] A altura mínima do brinquedo
>
> A plaquinha diz “altura mínima: 1,40 m”. Ela **limita** quem entra. Em troca, o operador pode ligar a máquina sabendo que a trava serve em todos. Sem plaquinha, entra qualquer um, e a máquina não pode ligar.

```animacao
altura-do-brinquedo-go
```

## Sem restrição, nada feito

```go
package main

func Maior[T any](a, b T) T {
	if a > b {
		return a
	}
	return b
}

func main() { Maior(1, 2) }
```

```text
./main.go:4:5: invalid operation: a > b (type parameter T cannot use operator >)
```

`any` deixa entrar tudo, até um map. E map não tem “maior que”. O compilador recusa **a função**, antes de alguém chamar errado.

## As prontas

```go
func Maior[T cmp.Ordered](a, b T) T {
	if a > b {
		return a
	}
	return b
}

func Contar[T comparable](xs []T, alvo T) int {
	n := 0
	for _, x := range xs {
		if x == alvo {
			n++
		}
	}
	return n
}

func main() {
	fmt.Println(Maior(3, 9), Maior("bola", "abelha"))
	fmt.Println(Contar([]string{"a", "b", "a"}, "a"))
}
```

```text
9 bola
2
```

| Restrição | Libera | Quem entra |
| --- | --- | --- |
| `any` | Guardar e passar adiante | Todos |
| `comparable` | `==` e `!=`, chave de map | Quase todos, menos slice, map e função |
| `cmp.Ordered` | `<`, `>`, `==` | Números e textos |

(Para dois números, use as funções prontas `min` e `max`, que já vêm na linguagem.)

## A sua própria

Uma restrição é uma interface que lista tipos, separados por barra:

```go
type Numero interface {
	~int | ~int64 | ~float64
}

func Somar[T Numero](xs []T) T {
	var total T
	for _, x := range xs {
		total += x
	}
	return total
}

type Centavos int64

func main() {
	fmt.Println(Somar([]float64{1.5, 2}))
	fmt.Println(Somar([]Centavos{990, 10}))
}
```

```text
3.5
1000
```

## O til

`int64` sozinho aceita só o `int64`. Com o til, **`~int64`** aceita também todo tipo **feito a partir** dele, como o `Centavos`. Sem o til, a segunda linha não compilaria. Na dúvida, ponha o til.

## Restrição com método

Também dá para exigir um comportamento:

```go
func Juntar[T fmt.Stringer](xs []T) string {
	partes := make([]string, 0, len(xs))
	for _, x := range xs {
		partes = append(partes, x.String())
	}
	return strings.Join(partes, " e ")
}

func main() {
	fmt.Println(Juntar([]time.Duration{time.Second, time.Minute}))
}
```

```text
1s e 1m0s
```

Aqui, generics ganha da interface comum: um `[]time.Duration` **não** pode ser passado onde se pede `[]fmt.Stringer`, porque são listas de formatos diferentes.

> [!nao] Listar tipos para fazer um type switch dentro
>
> Se a função precisa perguntar “é int ou é texto?” e fazer coisas diferentes, ela não é genérica. São duas funções.

> [!atencao] Interface com lista de tipos só serve como restrição
>
> `var n Numero` não compila. Uma interface com `~int | ~float64` não é um tipo de variável: ela existe só entre colchetes.
