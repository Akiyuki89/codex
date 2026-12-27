> [!definicao]
>
> O **escopo** de um nome é o pedaço do código em que ele vale. Quando um bloco de dentro cria **outro** nome igual, o de fora fica escondido ali. Isso é a **sombra** (*shadowing*).

> [!analogia] Os dois Joões
>
> Em casa, “João” é o seu irmão. Na escola, há **outro** João. Lá, quando chamam “João!”, ninguém pensa no seu irmão, que continua em casa sem saber de nada. O problema começa quando você dá o recado ao João da escola achando que falou com o de casa.

```animacao
dois-joaos-go
```

## Onde um nome vale

```go main.go
package main

import "fmt"

var loja = "Oficina da Ana" // pacote inteiro

func main() {
	total := 100 // daqui até o fim da main

	if total > 50 {
		desconto := 10 // só dentro deste if
		fmt.Println(loja, total-desconto)
	}
}
```

```text
Oficina da Ana 90
```

Quem está dentro enxerga o que está fora. O contrário, não:

```go
if true {
	desconto := 10
	fmt.Println(desconto)
}
fmt.Println(desconto) // aqui ele já não existe
```

```text
./main.go:10:14: undefined: desconto
```

| Onde nasce | Até onde vale |
| --- | --- |
| Fora de toda função | Todos os arquivos do pacote |
| Na função, ou nos parâmetros | O corpo da função |
| Em `if x := …; ` | O `if` e os seus `else` |
| Em `for i := …` | O laço, com um `i` novo por volta |
| Em um `case` | Só aquele `case` |
| `import` | Só aquele arquivo |

## A sombra que esconde o erro

Este programa compila, passa no `go vet` e está errado:

```go
func ler(nome string) (string, error) {
	if nome == "" {
		return "", errors.New("nome vazio")
	}
	return "conteúdo de " + nome, nil
}

func carregar(nome string) error {
	var err error
	if nome != "config" {
		texto, err := ler(nome) // := cria OUTRO err, só deste bloco
		fmt.Println("li:", len(texto), "erro aqui dentro:", err)
	}
	return err // o de fora, que nunca mudou
}

func main() {
	fmt.Println("devolvido:", carregar(""))
}
```

```text
li: 0 erro aqui dentro: nome vazio
devolvido: <nil>
```

A leitura falhou, e a função disse que deu tudo certo. O `:=` precisava criar `texto`, e levou um `err` novo junto.

Dois consertos:

```go
func ler(nome string) (string, error) {
	return "", errors.New("nome vazio")
}

func carregar(nome string) error {
	texto, err := ler(nome) // 1: sem bloco no meio, há um err só
	if err != nil {
		return err // 2: devolva na hora, sem guardar para depois
	}
	fmt.Println("li:", len(texto))
	return nil
}

func main() {
	fmt.Println("devolvido:", carregar(""))
}
```

```text
devolvido: nome vazio
```

## O for desde o Go 1.22

Cada volta tem **a sua** variável. Por isso isto funciona:

```go
var tarefas []func()
for i := range 3 {
	tarefas = append(tarefas, func() { fmt.Print(i, " ") })
}
for _, t := range tarefas {
	t()
}
```

```text
0 1 2
```

Em código antigo você vai ver `i := i` no começo do laço. Era o conserto da época, e já não faz falta. Vale a versão escrita no [`go.mod`](/conceitos/modulos-e-go-mod): com `go 1.21` ou menor, a regra antiga continua.

## Sombra sobre o que é da linguagem

`len`, `max`, `string` e `error` não são palavras reservadas. Dá para usá-los como nome, e isso custa caro:

```go
max := 10
fmt.Println(max)
fmt.Println(max(3, 7)) // max agora é um número
```

```text
./main.go:8:14: invalid operation: cannot call max (variable of type int): int is not a function
```

O mesmo acontece com pacotes: uma variável chamada `url` esconde o pacote `url` até o fim daquela função.

## Achar sombras no projeto

O `go vet` não procura sombras, porque muitas são de propósito. A ferramenta à parte procura:

```bash
go run golang.org/x/tools/go/analysis/passes/shadow/cmd/shadow@latest ./...
```

> [!sim] Sombra boa existe
>
> `if err := salvar(); err != nil` cria um `err` pequeno, que nasce e morre na mesma linha. É o jeito recomendado, porque nada fora dele depende do valor.

> [!nao] Declarar tudo no alto da função
>
> `var a, b, c int` lá em cima aumenta o escopo sem motivo. Crie o nome **perto** de onde ele é usado, no menor bloco possível.

> [!atencao] Desconfie do := quando o nome já existe
>
> Leu `:=` dentro de um `if` ou de um `for`? Pergunte: eu quero um nome novo, ou mudar o de fora? Para mudar, é `=`. Se um dos dois é novo e o outro não, declare o novo antes, com `var`.
