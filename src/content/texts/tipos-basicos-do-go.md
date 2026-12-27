> [!definicao]
>
> O **tipo** diz o que um valor é e o que dá para fazer com ele. Go tem números inteiros, números com vírgula, textos e verdadeiro ou falso. Para passar de um para outro, você escreve a **conversão**.

> [!analogia] Moedas de países diferentes
>
> Você não paga o café em Lisboa com reais. Passa antes no **guichê de câmbio** e sai com euros. Às vezes, uns centavos se perdem no caminho. Em Go, somar um `int` com um `float64` sem passar no guichê é proibido.

```animacao
guiche-de-cambio-go
```

## Os que você usa todo dia

| Tipo | Guarda | Exemplo |
| --- | --- | --- |
| `int` | Inteiro, positivo ou negativo | `-7`, `42` |
| `float64` | Número com casas decimais | `3.14` |
| `string` | Texto | `"oi"` |
| `bool` | Verdadeiro ou falso | `true` |

Há versões com tamanho fixo, para quando ele importa: `int8`, `int16`, `int32`, `int64`, as sem sinal `uint8` até `uint64`, e `float32`. Existem dois apelidos: **`byte`** é `uint8`, e **`rune`** é `int32`, usado para [letras](/conceitos/strings-bytes-e-runes).

> [!sim] Na dúvida
>
> Inteiro é `int`. Número quebrado é `float64`. Só troque com um motivo, como um arquivo que exige outro tamanho.

## Conversão às claras

```go
package main

import "fmt"

func main() {
	quantidade := 3
	preco := 4.5
	fmt.Println(quantidade * preco)
}
```

```text
./main.go:8:14: invalid operation: quantidade * preco (mismatched types int and float64)
```

O tipo, usado como se fosse uma função, faz a conversão:

```go
quantidade := 3
preco := 4.5
fmt.Println(float64(quantidade) * preco)

peso := 9.99
fmt.Println(int(peso)) // corta, não arredonda
```

```text
13.5
9
```

## Duas surpresas com números

```go
fmt.Println(7 / 2)   // inteiro com inteiro dá inteiro
fmt.Println(7 % 2)   // o resto da divisão
fmt.Println(7.0 / 2) // com casa decimal

var nivel uint8 = 255
nivel++ // passou do máximo e deu a volta
fmt.Println(nivel)
```

```text
3
1
3.5
0
```

O último caso é o **estouro** (*overflow*), como o marcador de quilômetros de um carro velho que passa de 999 e volta a zero. O Go não avisa.

## Texto e número

Para isso, a conversão direta não serve. Use o pacote `strconv`:

```go
n, err := strconv.Atoi("42")
fmt.Println(n+1, err)

_, err = strconv.Atoi("quarenta")
fmt.Println(err)

fmt.Println(strconv.Itoa(7) + " parafusos")
```

```text
43 <nil>
strconv.Atoi: parsing "quarenta": invalid syntax
7 parafusos
```

- **`Atoi`**: do texto para o inteiro. Devolve também um [erro](/conceitos/o-tipo-error), porque o texto pode não ser número.
- **`Itoa`**: do inteiro para o texto.
- **`ParseFloat`**, **`ParseBool`**: os outros casos.

Bases, limites e moeda estão em [conversões e strconv](/conceitos/conversoes-e-strconv-no-go).

> [!nao] string(65) não vira "65"
>
> A conversão direta de inteiro para `string` entende o número como **código de uma letra**, e o resultado seria `"A"`. O `go vet` avisa desse engano.

> [!atencao] Dinheiro não combina com float64
>
> `0.1 + 0.2` guardado em `float64` não dá exatamente `0.3`, porque o computador usa base dois. Guarde **centavos** num `int64`: R$ 19,90 vira `1990`. Divida por 100 só na hora de mostrar.
