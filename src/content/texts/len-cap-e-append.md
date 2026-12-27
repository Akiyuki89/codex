> [!definicao]
>
> Por dentro, um slice é uma **fichinha** com três anotações: **onde** está o array, quantos itens há (`len`) e quantos **cabem** (`cap`). O **`append`** usa a sobra. Sem sobra, ele se muda para um array maior.

> [!analogia] A mesa do restaurante
>
> Vocês são quatro numa mesa de quatro. Chega mais um. O garçom não estica a mesa: leva **todo mundo** para uma de oito. Dá trabalho, mas os próximos três amigos sentam na hora. Reservar a mesa certa desde o começo evita a mudança.

```animacao
mesa-que-muda-go
```

## Vendo crescer

```go
var fila []int
anterior := -1

for i := range 20 {
	fila = append(fila, i)
	if cap(fila) != anterior {
		anterior = cap(fila)
		fmt.Printf("len %2d  cap %2d\n", len(fila), cap(fila))
	}
}
```

```text
len  1  cap  1
len  2  cap  2
len  3  cap  3
len  4  cap  4
len  5  cap  8
len  9  cap 16
len 17  cap 32
```

A capacidade **dobra** enquanto a lista é pequena. Nas grandes, ela cresce em passos proporcionalmente menores. Assim, a mudança de mesa vai ficando rara.

## Por que guardar o resultado

```go
lista := make([]int, 2, 2) // cheia
nova := append(lista, 99)

fmt.Println(lista, nova)
```

```text
[0 0] [0 0 99]
```

O `append` devolveu uma ficha **nova**, que aponta para a mesa nova. A `lista` continua com a ficha velha. Se você joga o resultado fora, perde o item. Por isso, sempre `lista = append(lista, …)`.

## Reservar a mesa

Se você sabe quantos virão, diga ao `make`:

```go
nomes := []string{"ana", "bia", "caio"}

maiusculas := make([]string, 0, len(nomes)) // nenhum item, três lugares
for _, n := range nomes {
	maiusculas = append(maiusculas, strings.ToUpper(n))
}
fmt.Println(maiusculas, len(maiusculas), cap(maiusculas))
```

```text
[ANA BIA CAIO] 3 3
```

| Escreva | Você ganha |
| --- | --- |
| `make([]int, 5)` | Cinco itens, todos zero |
| `make([]int, 0, 5)` | Nenhum item, com lugar para cinco |

> [!nao] Trocar um pelo outro
>
> Com `make([]int, 5)` seguido de `append`, a lista fica com cinco zeros e **depois** os seus valores. É um engano muito comum. Vai usar `append`? O segundo número é o zero.

## Quanto custa

Cada mudança copia tudo o que já estava lá. Para dez itens, não importa. Para um milhão, reservar evita umas dezenas de cópias. A regra prática: **sabe o tamanho? reserve. Não sabe? só use `append`**.

## Remover itens

```go
fila := []string{"ana", "bia", "caio", "duda"}

fila = fila[1:] // sai o primeiro
fmt.Println(fila, len(fila), cap(fila))

fila = slices.Delete(fila, 0, 1) // sai do 0 até antes do 1
fmt.Println(fila)
```

```text
[bia caio duda] 3 3
[caio duda]
```

Repare no `cap(fila)`: ele encolheu, porque o começo da ficha andou para a frente. O lugar da Ana ficou para trás.

> [!atencao] A regra de crescimento não é promessa
>
> Os números do primeiro exemplo são os do Go 1.27. Eles já mudaram antes e podem mudar de novo. Confie no `len`. Nunca escreva código que dependa de um `cap` exato.
