> [!definicao]
>
> **Filtrar** fica com alguns itens. **Mapear** troca cada item por outro. **Reduzir** junta todos num só resultado. Em Go, elas se escrevem com [funções genéricas](/conceitos/funcoes-genericas-no-go) e [iteradores](/conceitos/iteradores-no-go).

> [!analogia] A peneira, o carimbo e a balança
>
> As moedas descem por uma calha. A **peneira** deixa passar só as douradas. O **carimbo** marca cada uma que passa. A **balança**, no fim, mostra um número. Cada moeda faz o caminho inteiro sozinha: ninguém espera juntar um balde entre uma etapa e outra.

```animacao
peneira-carimbo-balanca-go
```

## Primeiro, o for

```go
notas := []int{4, 9, 7, 10}

soma := 0
for _, n := range notas {
	if n >= 7 { // filtrar
		soma += n * 10 // mapear e reduzir
	}
}
fmt.Println(soma)
```

```text
260
```

Quatro linhas, sem ferramenta nenhuma. É assim que a maior parte do código Go faz, e está ótimo. As funções abaixo começam a valer quando as **mesmas etapas** se repetem em vários lugares.

## As três peças

```go
func Filtrar[T any](seq iter.Seq[T], passa func(T) bool) iter.Seq[T] {
	return func(yield func(T) bool) {
		for v := range seq {
			if passa(v) && !yield(v) {
				return
			}
		}
	}
}

func Mapear[T, U any](seq iter.Seq[T], f func(T) U) iter.Seq[U] {
	return func(yield func(U) bool) {
		for v := range seq {
			if !yield(f(v)) {
				return
			}
		}
	}
}

func Reduzir[T, A any](seq iter.Seq[T], inicio A, junta func(A, T) A) A {
	for v := range seq {
		inicio = junta(inicio, v)
	}
	return inicio
}
```

O `yield` devolve `false` quando quem consome desistiu. Respeitar esse aviso é o que permite parar no meio.

```go
type Venda struct {
	Item  string
	Valor int
}

func main() {
	vendas := []Venda{{"cola", 5}, {"serra", 80}, {"furadeira", 300}}

	caras := Filtrar(slices.Values(vendas), func(v Venda) bool { return v.Valor > 50 })
	nomes := Mapear(caras, func(v Venda) string { return strings.ToUpper(v.Item) })

	fmt.Println(slices.Collect(nomes))

	total := Reduzir(slices.Values(vendas), 0, func(a int, v Venda) int { return a + v.Valor })
	fmt.Println(total)
}
```

```text
[SERRA FURADEIRA]
385
```

## Um item por vez

Nada roda enquanto ninguém pede. E só roda o necessário:

```go
numeros := func(yield func(int) bool) { // sem fim
	for n := 1; ; n++ {
		fmt.Print("[", n, "] ")
		if !yield(n) {
			return
		}
	}
}

pares := Filtrar(numeros, func(n int) bool { return n%2 == 0 })
for n := range pares {
	if n > 4 {
		break
	}
	fmt.Print("par ", n, " ")
}
```

```text
[1] [2] par 2 [3] [4] par 4 [5] [6]
```

A fonte é infinita, e o programa terminou. Com listas prontas, a primeira etapa nunca acabaria.

## Em corrente, desde o Go 1.27

Métodos podem ter os próprios tipos desde o Go 1.27. Isso permite escrever da esquerda para a direita:

```go
type Fluxo[T any] iter.Seq[T]

func De[T any](itens ...T) Fluxo[T] { return Fluxo[T](slices.Values(itens)) }

func (f Fluxo[T]) Onde(passa func(T) bool) Fluxo[T] {
	return Fluxo[T](Filtrar(iter.Seq[T](f), passa))
}

func (f Fluxo[T]) Para[U any](g func(T) U) Fluxo[U] { // método com tipo próprio
	return Fluxo[U](Mapear(iter.Seq[T](f), g))
}

func main() {
	r := De(4, 9, 7, 10).
		Onde(func(n int) bool { return n >= 7 }).
		Para(func(n int) string { return fmt.Sprint("nota ", n) })

	for s := range r {
		fmt.Println(s)
	}
}
```

```text
nota 9
nota 7
nota 10
```

É bonito, e é um **vocabulário novo** para o time aprender. Avalie antes de espalhar pelo projeto.

## O que já vem pronto

| Quero | Use |
| --- | --- |
| Tirar itens de um slice | `slices.DeleteFunc` |
| Saber se algum passa no teste | `slices.ContainsFunc` |
| O maior ou o menor | `slices.MaxFunc`, `slices.MinFunc` |
| Iterador → lista | `slices.Collect`, `slices.Sorted` |
| Chaves ou valores de um map | `maps.Keys`, `maps.Values` |
| Filtrar milhões de linhas do banco | O `WHERE` do banco |

> [!nao] Corrente de seis etapas
>
> Quando dá erro no meio, onde você põe o `if err`? Estas funções não têm lugar para o erro. Se uma etapa pode falhar, o `for` com `return err` é mais honesto.

> [!sim] Dê nome às etapas
>
> `caras`, `nomes`, `total`: cada linha do exemplo conta o que ela produz. Isso vale mais do que a corrente numa linha só.

> [!atencao] DeleteFunc mexe no original
>
> `slices.DeleteFunc` reaproveita a **mesma** lista e zera o que sobrou no fim. Se alguém ainda usa a lista antiga, clone antes com `slices.Clone`. Os iteradores daqui não tocam na origem.
