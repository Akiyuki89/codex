> [!definicao]
>
> Os pacotes **`slices`** e **`maps`** trazem operações prontas para listas e maps. O **`cmp`** ajuda a comparar dois valores.

> [!analogia] O organizador de baralho
>
> Você pode ordenar as cartas na mão, uma por uma. Ou pode entregar o baralho a alguém que faz isso o dia inteiro e só perguntar: “**por naipe ou por número?**”. Você dá o critério. O trabalho repetitivo é dele.

```animacao
organizador-de-baralho-go
```

## O que você mais vai usar

```go
notas := []int{7, 3, 9, 3}

fmt.Println(slices.Contains(notas, 9), slices.Index(notas, 3))
fmt.Println(slices.Max(notas), slices.Min(notas))

slices.Sort(notas) // ordena no lugar
fmt.Println(notas)

fmt.Println(slices.Compact(notas)) // tira repetidos vizinhos
```

```text
true 1
9 3
[3 3 7 9]
[3 7 9]
```

O `Compact` só enxerga repetidos **lado a lado**. Por isso se ordena antes.

## Ordenar pelo seu critério

```go
type Aluno struct {
	Nome string
	Nota int
}

func main() {
	turma := []Aluno{{"Duda", 8}, {"Ana", 10}, {"Caio", 8}}

	slices.SortFunc(turma, func(a, b Aluno) int {
		return cmp.Or(
			cmp.Compare(b.Nota, a.Nota), // maior nota primeiro
			cmp.Compare(a.Nome, b.Nome), // desempate pelo nome
		)
	})
	fmt.Println(turma)
}
```

```text
[{Ana 10} {Caio 8} {Duda 8}]
```

A função devolve um número: **negativo** se `a` vem antes, **positivo** se vem depois, **zero** se empata. O `cmp.Compare` calcula isso. O `cmp.Or` pega o primeiro que não for zero, ou seja, o primeiro critério que desempata. Trocar `a` e `b` de lugar inverte a ordem.

## Buscar numa lista ordenada

```go
nomes := []string{"ana", "bia", "caio", "duda"}
pos, achou := slices.BinarySearch(nomes, "caio")
fmt.Println(pos, achou)
```

```text
2 true
```

Só funciona se a lista já estiver em ordem. Em troca, acha entre um milhão com umas vinte comparações.

## Maps

```go
precos := map[string]int{"cola": 5, "fita": 3}

fmt.Println(slices.Sorted(maps.Keys(precos)))

copia := maps.Clone(precos)
copia["cola"] = 99
fmt.Println(precos["cola"], maps.Equal(precos, copia))
```

```text
[cola fita]
5 false
```

## Pilha e fila

Go não tem tipos com esses nomes. Um slice faz os dois:

```go
var pilha []string // sai o último que entrou
pilha = append(pilha, "prato 1", "prato 2")
topo := pilha[len(pilha)-1]
pilha = pilha[:len(pilha)-1]
fmt.Println(topo, pilha)

fila := []string{"ana", "bia"} // sai o primeiro que entrou
primeira := fila[0]
fila = fila[1:]
fmt.Println(primeira, fila)
```

```text
prato 2 [prato 1]
ana [bia]
```

Se a ordem de saída é por **prioridade**, existe o pacote `container/heap`. Veja [heap e listas](/conceitos/heap-e-listas-no-go).

| Quero | Função |
| --- | --- |
| Uma cópia separada | `slices.Clone`, `maps.Clone` |
| Comparar conteúdo | `slices.Equal`, `maps.Equal` |
| Achar por uma condição | `slices.IndexFunc`, `slices.ContainsFunc` |
| Remover por condição | `slices.DeleteFunc` |
| Inverter | `slices.Reverse` |
| Dividir em lotes | `slices.Chunk` |

> [!atencao] Algumas alteram o original
>
> `Sort`, `Reverse`, `Compact` e `Delete` mexem na lista que você passou. Se outra parte do programa ainda precisa da ordem antiga, use `slices.Sorted(slices.Values(notas))`, que devolve uma lista nova.
