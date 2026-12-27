> [!definicao]
>
> A sintaxe do dia a dia, sem explicação longa. Se algo aqui parecer estranho, siga o link da seção.

## Variáveis e tipos

```go
var nome string // valor zero: ""
idade := 30     // tipo descoberto
const pi = 3.14
x, y := 1, 2
x, y = y, x // troca

f := float64(idade) // conversão é sempre escrita
p := new(42)        // ponteiro para um valor (Go 1.26)
n, err := strconv.Atoi("12")

fmt.Println(nome == "", idade, pi, x, y, f, *p, n, err)
```

```text
true 30 3.14 2 1 30 42 12 <nil>
```

| Tipo | Valor zero |
| --- | --- |
| `int`, `float64` | `0` |
| `string` | `""` |
| `bool` | `false` |
| Ponteiro, slice, map, channel, função, interface | `nil` |
| Struct | Todos os campos zerados |

Mais em [variáveis](/conceitos/variaveis-no-go) e [tipos básicos](/conceitos/tipos-basicos-do-go).

## Decisão e repetição

```go
idade := 17
if nota := 8; nota >= 7 { // variável só do if
	fmt.Println("passou")
}

switch {
case idade < 12:
	fmt.Println("criança")
case idade < 18:
	fmt.Println("adolescente")
default:
	fmt.Println("adulto")
}

for i := range 3 {
	fmt.Print(i, " ")
}
for i, v := range []string{"a", "b"} {
	fmt.Print(i, v, " ")
}
for idade < 20 { // o “enquanto”
	idade++
}
fmt.Println(idade)
```

```text
passou
adolescente
0 1 2 0a 1b 20
```

Mais em [if e switch](/conceitos/if-e-switch-no-go) e [for e range](/conceitos/for-e-range-no-go).

## Funções

```go
dividir := func(a, b int) (int, error) {
	if b == 0 {
		return 0, errors.New("divisão por zero")
	}
	return a / b, nil
}
somar := func(ns ...int) (total int) {
	for _, n := range ns {
		total += n
	}
	return total
}

defer fmt.Println("por último") // roda ao sair da função

_, err := dividir(1, 0)
fmt.Println(err, somar(1, 2, 3), somar([]int{4, 5}...))
```

```text
divisão por zero 6 9
por último
```

## Slices

```go
s := []int{3, 1, 2}
s = append(s, 9)
copia := slices.Clone(s)
slices.Sort(s)

fmt.Println(s, len(s), s[1:3], s[len(s)-1])
fmt.Println(slices.Contains(s, 2), slices.Index(s, 9), slices.Max(s))
s = slices.Delete(s, 0, 1) // tira a posição 0
fmt.Println(s, copia)
```

```text
[1 2 3 9] 4 [2 3] 9
true 3 9
[2 3 9] [3 1 2 9]
```

Cuidado: `s[1:3]` [divide a memória](/conceitos/slices-compartilhados) com `s`.

## Maps

```go
m := map[string]int{"ana": 1}
m["bia"] = 2
delete(m, "ana")

v, ok := m["caio"] // ok diz se existe
fmt.Println(v, ok, len(m), slices.Sorted(maps.Keys(m)))
```

```text
0 false 1 [bia]
```

## Textos

```go
s := "Olá, Go"
fmt.Println(len(s), utf8.RuneCountInString(s), strings.ToUpper(s))
fmt.Println(strings.Split("a,b", ","), strings.Contains(s, "Go"))

antes, depois, achou := strings.Cut("porta=80", "=")
fmt.Println(antes, depois, achou)
fmt.Printf("%d %s %q %v %+v %T %.2f %05d\n", 7, "a", "a", s, struct{ X int }{1}, s, 1.5, 42)
```

```text
8 7 OLÁ, GO
[a b] true
porta 80 true
7 a "a" Olá, Go {X:1} string 1.50 00042
```

## Structs, métodos e interfaces

```go
package main

import "fmt"

type Forma interface{ Area() float64 }

type Retangulo struct{ L, A float64 }

func (r Retangulo) Area() float64 { return r.L * r.A }
func (r *Retangulo) Dobrar()      { r.L *= 2 } // ponteiro: altera

func main() {
	r := Retangulo{L: 2, A: 3}
	r.Dobrar()
	var f Forma = r
	fmt.Println(f.Area())

	if ret, ok := f.(Retangulo); ok {
		fmt.Println(ret.L)
	}
}
```

```text
12
4
```

Mais em [métodos](/conceitos/metodos-no-go) e [interfaces](/conceitos/interfaces-no-go).

## Erros

```go
_, err := os.Open("nada.txt")
err = fmt.Errorf("abrir configuração: %w", err) // embrulha

fmt.Println(errors.Is(err, fs.ErrNotExist))
if pe, ok := errors.AsType[*fs.PathError](err); ok { // Go 1.26
	fmt.Println(pe.Path)
}
fmt.Println(errors.Join(errors.New("a"), errors.New("b")))
```

```text
true
nada.txt
a
b
```

## Generics

```go
package main

import (
	"cmp"
	"fmt"
)

func Maior[T cmp.Ordered](a, b T) T {
	if a > b {
		return a
	}
	return b
}

type Pilha[T any] struct{ itens []T }

func (p *Pilha[T]) Por(x T) { p.itens = append(p.itens, x) }

func main() {
	var p Pilha[string]
	p.Por("a")
	fmt.Println(Maior(2, 5), Maior("a", "b"), p.itens)
}
```

```text
5 b [a]
```

## Concorrência

```go
ctx, cancelar := context.WithTimeout(context.Background(), time.Second)
defer cancelar()

fila := make(chan int)
var grupo sync.WaitGroup
grupo.Go(func() {
	defer close(fila) // quem envia é quem fecha
	for i := range 3 {
		select {
		case fila <- i:
		case <-ctx.Done():
			return
		}
	}
})
for n := range fila {
	fmt.Print(n, " ")
}
grupo.Wait()
```

```text
0 1 2
```

| Preciso | Uso |
| --- | --- |
| Esperar várias | `sync.WaitGroup` |
| Esperar, com erro e cancelamento | [`errgroup`](/conceitos/errgroup-no-go) |
| Proteger um dado | `sync.Mutex` |
| Contador | `atomic.Int64` |
| Uma vez só | `sync.OnceValue` |
| Entregar dados | channel |

## HTTP

```go
mux := http.NewServeMux()
mux.HandleFunc("GET /livros/{id}", func(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, r.PathValue("id"))
})
log.Fatal(http.ListenAndServe("localhost:8080", mux))
```

## JSON

```go
type Livro struct {
	Titulo string `json:"titulo"`
	Nota   int    `json:"nota,omitzero"`
}
b, err := json.Marshal(Livro{Titulo: "Vidas Secas"})
fmt.Println(string(b), err)

var l Livro
err = json.Unmarshal([]byte(`{"titulo":"Iracema","nota":9}`), &l)
fmt.Println(l, err)
```

```text
{"titulo":"Vidas Secas"} <nil>
{Iracema 9} <nil>
```

> [!atencao] Os enganos que mais custam
>
> Ignorar um `err`. Escrever num map `nil`. Esquecer o `*` no método que altera. Enviar num channel que ninguém lê. Comparar erro com `==` em vez de `errors.Is`.
