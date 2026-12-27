> [!definicao]
>
> **`make`** prepara um slice, um map ou um channel para uso. **`new`** cria um valor de qualquer tipo e devolve o **[ponteiro](/conceitos/ponteiros-no-go)** para ele.

> [!analogia] Montar a barraca ou reservar o terreno
>
> `make` é **montar a barraca**: estacas, lona, tudo pronto para dormir. `new` é **receber o papel** com o número do lote: o terreno é seu, está limpo, e você tem o endereço. Slice, map e channel precisam de montagem por dentro. Os outros tipos, não.

```animacao
barraca-ou-terreno-go
```

## make: três tipos, e só eles

```go
nomes := make([]string, 0, 10) // slice com lugar para 10
idades := make(map[string]int) // map pronto para escrever
avisos := make(chan string, 1) // channel com 1 vaga

nomes = append(nomes, "ana")
idades["ana"] = 31
avisos <- "chegou"

fmt.Println(nomes, idades, <-avisos)
```

```text
[ana] map[ana:31] chegou
```

O segundo número diz o tamanho ou a folga:

| Chamada | Resultado |
| --- | --- |
| `make([]int, 5)` | Cinco zeros |
| `make([]int, 0, 5)` | Vazio, com lugar para cinco |
| `make(map[string]int, 1000)` | Map vazio, já com espaço para uns mil |
| `make(chan int)` | Channel sem vagas |
| `make(chan int, 3)` | Channel com três vagas |

## new: valor zerado, com endereço

```go
p := new(int)
fmt.Println(*p)
*p = 7
fmt.Println(*p)
```

```text
0
7
```

## new com valor

Desde o **Go 1.26**, dá para dizer o valor inicial. Isso resolveu um incômodo antigo: conseguir o endereço de um número solto, porque `&31` não compila.

```go
type Perfil struct {
	Nome  string
	Idade *int // nil quer dizer "não informou"
}

func main() {
	ana := Perfil{Nome: "Ana", Idade: new(31)}
	bia := Perfil{Nome: "Bia"}

	fmt.Println(*ana.Idade, bia.Idade == nil)
}
```

```text
31 true
```

Um `int` comum não separa “zero anos” de “não disse”. O ponteiro separa. Isso é comum em [JSON](/conceitos/json-no-go) com campos opcionais.

Em código mais antigo, você vai encontrar uma função como `func ptr(n int) *int { return &n }`, feita só para isso.

## E as structs?

```go
type Ponto struct{ X, Y int }

func main() {
	a := &Ponto{X: 3} // o mais usado
	b := new(Ponto)   // o mesmo, zerado
	fmt.Println(*a, *b)
}
```

```text
{3 0} {0 0}
```

## Qual usar

| Quero | Escrevo |
| --- | --- |
| Slice ou map vazio, sem saber o tamanho | `[]int{}`, `map[string]int{}` |
| Slice ou map com tamanho conhecido | `make` |
| Channel | `make`, sempre |
| Ponteiro para struct | `&Tipo{...}` |
| Ponteiro para número, texto ou bool | `new(valor)` |

> [!nao] new(map[string]int)
>
> Compila, e devolve o endereço de um map **nil**, que não aceita escrita. Para map, é `make` ou chaves.

> [!atencao] make com número errado
>
> `make([]int, n)` com `n` negativo derruba o programa. Se o número vem de fora, como de um pedido na rede, confira o mínimo e o **máximo** antes. Um `n` gigante pede uma memória que você não tem.
