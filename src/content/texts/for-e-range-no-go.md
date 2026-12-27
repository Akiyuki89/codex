> [!definicao]
>
> O **`for`** repete um trecho de código. O **`range`** entrega, um por um, os itens de uma coleção. Juntos, eles cobrem toda repetição em Go.

> [!analogia] A volta na pista
>
> O `for` é o corredor na pista. Pode correr **um número certo de voltas**, correr **enquanto tiver fôlego** ou correr **até alguém apitar**. O `range` é diferente: é o carteiro que passa em **cada casa da rua**, sem precisar saber quantas são.

```animacao
voltas-na-pista-go
```

## Quatro formatos

```go
// 1. Um número certo de voltas
for i := range 3 {
	fmt.Print(i, " ")
}

// 2. Com começo, condição e passo
for i := 10; i > 0; i -= 5 {
	fmt.Print(i, " ")
}

// 3. Enquanto algo for verdade
folego := 2
for folego > 0 {
	folego--
}

// 4. Para sempre, até um break
for {
	fmt.Println("apito!")
	break
}
```

```text
0 1 2 10 5 apito!
```

| Formato | Use quando |
| --- | --- |
| `for i := range n` | Quer repetir `n` vezes, contando do 0 |
| `for i := 0; i < n; i++` | Precisa de outro começo ou outro passo |
| `for condicao` | É o `while` das outras linguagens |
| `for` | Servidor, menu, fila: só para com `break` ou `return` |

## range em coleções

```go
pecas := []string{"porca", "parafuso", "arruela"}

for i, p := range pecas {
	fmt.Println(i, p)
}
for _, p := range pecas { // sem o índice
	fmt.Print(p, " ")
}
fmt.Println()
for i := range pecas { // só o índice
	fmt.Print(i, " ")
}
```

```text
0 porca
1 parafuso
2 arruela
porca parafuso arruela
0 1 2
```

O `_` quer dizer “recebi e não vou usar”. Sem ele, a variável sobrando não compilaria.

| Percorrer | Entrega |
| --- | --- |
| Número `n` | De 0 a n-1 |
| [Slice](/conceitos/arrays-e-slices-no-go) | Posição e valor |
| [Map](/conceitos/maps-no-go) | Chave e valor, em ordem **sorteada** |
| [Texto](/conceitos/strings-bytes-e-runes) | Posição e letra |
| [Channel](/conceitos/channels-no-go) | Cada valor que chega, até fechar |
| [Função iteradora](/conceitos/iteradores-no-go) | O que ela decidir |

## O valor é uma cópia

Este é o tropeço mais comum:

```go
precos := []int{10, 20}

for _, p := range precos {
	p = p * 2 // muda a cópia
}
fmt.Println(precos)

for i := range precos {
	precos[i] *= 2 // muda o original
}
fmt.Println(precos)
```

```text
[10 20]
[20 40]
```

O carteiro entrega uma **fotocópia**. Rabiscar a fotocópia não muda o original. Para mudar, vá até a casa pelo número: `precos[i]`.

## Sair de um laço dentro de outro

O `break` sai só do laço de dentro. Para sair dos dois, dê um nome ao de fora:

```go
busca:
for andar := range 3 {
	for sala := range 3 {
		if andar == 1 && sala == 2 {
			fmt.Println("achei no andar", andar, "sala", sala)
			break busca
		}
	}
}
```

```text
achei no andar 1 sala 2
```

> [!sim] Prefira uma função
>
> Muitas vezes, pôr a busca numa função e sair com `return` fica mais claro que um rótulo.

> [!atencao] Cada volta tem a sua variável
>
> Desde o Go 1.22, `i` e `p` são **novos a cada volta**. Antes, era sempre a mesma variável, e guardar o endereço dela ou usá-la numa goroutine dava um defeito famoso. Se você vir `p := p` dentro de um laço em código antigo, era a gambiarra para isso. Hoje pode apagar.
