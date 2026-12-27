> [!definicao]
>
> **Ordenar** é pôr os itens numa sequência segundo um **critério**. O pacote `slices` faz o trabalho pesado, o `cmp` ajuda a comparar, e o `sort` é o jeito antigo, que você ainda vai encontrar.

> [!analogia] A foto da turma
>
> A fotógrafa pede: “do menor para o maior”. Ela não carrega ninguém. Só aponta **dois** por vez e pergunta: “quem é mais alto?”. Com respostas suficientes, a fila se arruma. E, se dois têm a mesma altura, alguém precisa decidir quem fica na frente.

```animacao
foto-da-turma-go
```

## O básico

```go
notas := []int{7, 10, 3}
slices.Sort(notas)
fmt.Println(notas)

slices.Reverse(notas)
fmt.Println(notas)

original := []string{"cola", "arame", "fita"}
ordenada := slices.Sorted(slices.Values(original)) // lista nova
fmt.Println(original, ordenada)
```

```text
[3 7 10]
[10 7 3]
[cola arame fita] [arame cola fita]
```

`slices.Sort` muda **a própria lista**. Se outra parte do programa [divide esse slice](/conceitos/slices-compartilhados) com você, ela também verá a nova ordem. `slices.Sorted` devolve outra.

## Vários critérios

```go
type Pedido struct {
	Cliente string
	Urgente bool
	Valor   int
}

var pedidos = []Pedido{
	{"Bia", false, 50},
	{"Ana", true, 20},
	{"Caio", false, 80},
	{"Duda", true, 90},
}
```

Urgentes primeiro, e, entre eles, o de maior valor:

```go
func urgenciaPrimeiro(a, b Pedido) int {
	switch {
	case a.Urgente == b.Urgente:
		return 0
	case a.Urgente:
		return -1
	default:
		return 1
	}
}

func main() {
	slices.SortFunc(pedidos, func(a, b Pedido) int {
		return cmp.Or(
			urgenciaPrimeiro(a, b),
			cmp.Compare(b.Valor, a.Valor), // b antes de a: decrescente
		)
	})
	for _, p := range pedidos {
		fmt.Println(p.Cliente, p.Urgente, p.Valor)
	}
}
```

```text
Duda true 90
Ana true 20
Caio false 80
Bia false 50
```

O `cmp.Or` devolve o primeiro valor diferente de zero: o segundo critério só opina quando o primeiro empata. O `cmp.Compare` não aceita `bool`, e por isso a urgência tem função própria.

## Empates: a ordem estável

`SortFunc` pode embaralhar quem empata. Quando a ordem de chegada importa, peça a versão **estável**:

```go
fila := []Pedido{{"Ana", false, 50}, {"Bia", false, 20}, {"Caio", false, 50}, {"Duda", false, 20}}

slices.SortStableFunc(fila, func(a, b Pedido) int {
	return cmp.Compare(a.Valor, b.Valor)
})
for _, p := range fila {
	fmt.Print(p.Cliente, " ")
}
```

```text
Bia Duda Ana Caio
```

Bia chegou antes de Duda, e continua antes. Ana, antes de Caio.

## Textos: maiúsculas e acentos

```go main.go
package main

import (
	"fmt"
	"slices"

	"golang.org/x/text/collate"
	"golang.org/x/text/language"
)

func main() {
	nomes := []string{"Zeca", "Álvaro", "ana", "Bruno"}

	slices.Sort(nomes) // compara byte a byte
	fmt.Println(nomes)

	pt := collate.New(language.BrazilianPortuguese)
	slices.SortFunc(nomes, pt.CompareString)
	fmt.Println(nomes)
}
```

```text
[Bruno Zeca ana Álvaro]
[Álvaro ana Bruno Zeca]
```

Byte a byte, toda maiúscula vem antes de toda minúscula, e o `Á` cai depois do `z`. O módulo `golang.org/x/text/collate` conhece a ordem do português.

## O jeito antigo

```go
sort.Slice(pedidos, func(i, j int) bool {
	return pedidos[i].Valor < pedidos[j].Valor
})
fmt.Println(pedidos[0].Cliente)
```

```text
Ana
```

Aqui a função recebe **posições** e responde sim ou não. Continua funcionando. Em código novo, prefira `slices.SortFunc`: o compilador confere os tipos, e os dois itens chegam prontos.

| Preciso | Use |
| --- | --- |
| Números ou textos | `slices.Sort` |
| Critério meu | `slices.SortFunc` |
| Manter a chegada nos empates | `slices.SortStableFunc` |
| Chaves de um [map](/conceitos/maps-no-go) em ordem | `slices.Sorted(maps.Keys(m))` |
| Só o maior ou o menor | `slices.MaxFunc` e `slices.MinFunc`, sem ordenar |

> [!nao] Subtrair para comparar
>
> `return a.Valor - b.Valor` funciona até o dia do número muito grande: a conta estoura e o sinal inverte. O `cmp.Compare` não tem esse problema.

> [!atencao] Quem deve ordenar
>
> Se os dados vêm do banco, peça `ORDER BY` a ele. O banco usa o índice e devolve só a página pedida. Ordenar no Go é para o que já está na memória.
