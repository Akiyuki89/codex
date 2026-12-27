> [!definicao]
>
> Uma **variável** é um nome para um valor guardado na memória. Em Go, ela tem um **tipo** que nunca muda. Quando você não dá um valor, ela nasce com o **valor zero** do seu tipo.

> [!analogia] Os potes da despensa
>
> Cada pote tem uma etiqueta com o **nome** e um formato que diz **o que cabe nele**. Pote de arroz não recebe óleo. E pote novo não vem com sobra do dono anterior: vem **limpo e vazio**. Esse vazio combinado é o valor zero.

```animacao
potes-da-despensa-go
```

## Os dois jeitos de criar

```go
nome := "Ana"             // o Go vê um texto e escolhe string
var idade int             // sem valor: nasce com 0
var altura float64 = 1.65 // tipo escolhido por você

idade = 31 // trocar o valor usa só o =

fmt.Println(nome, idade, altura)
```

```text
Ana 31 1.65
```

| Forma | Quando usar |
| --- | --- |
| `nome := "Ana"` | Quase sempre, **dentro** de funções |
| `var idade int` | Quando o valor vem depois, ou o zero já serve |
| `var x float64 = 2` | Quando o tipo adivinhado não é o que você quer |

Fora das funções, só o `var` funciona.

## O valor zero de cada tipo

```go
var (
	quantidade int
	preco      float64
	aberto     bool
	apelido    string
	lista      []string
)

fmt.Printf("%v %v %v %q %v\n", quantidade, preco, aberto, apelido, lista == nil)
```

```text
0 0 false "" true
```

| Tipo | Zero |
| --- | --- |
| Números | `0` |
| `bool` | `false` |
| `string` | `""`, o texto vazio |
| Ponteiro, slice, map, channel, função, interface | `nil`, que quer dizer “nada aqui” |
| Struct | Cada campo com o seu próprio zero |

Muitos tipos do Go são feitos para funcionar já no zero. Um contador nasce em 0, pronto para somar.

## Várias de uma vez

```go
x, y := 10, 20
x, y = y, x // troca sem variável auxiliar
fmt.Println(x, y)
```

```text
20 10
```

## O engano da sombra

O `:=` **cria**. Dentro de um bloco, ele pode criar uma segunda variável com o mesmo nome, que esconde a primeira:

```go
total := 100

if total > 50 {
	total := 0 // outra variável, que só vive aqui dentro
	total++
}

fmt.Println("total:", total)
```

```text
total: 100
```

Você queria mudar o `total` de fora? Então era `=`, sem os dois-pontos. Esse engano se chama *shadowing*, “fazer sombra”. Há mais sobre ele em [escopo e sombra](/conceitos/escopo-e-sombra-no-go).

> [!nao] var com valor óbvio
>
> `var nome string = "Ana"` diz a mesma coisa duas vezes. Prefira `nome := "Ana"`.

> [!atencao] O := precisa de ao menos um nome novo
>
> Em `valor, err := ler()`, se `valor` é novo e `err` já existe **no mesmo bloco**, o Go cria só o `valor` e reaproveita o `err`. Por isso você verá `err :=` repetido dezenas de vezes sem erro nenhum.
