> [!definicao]
>
> Uma **constante** é um valor fixo, conhecido antes de o programa rodar. O **`iota`** é um contador que numera constantes em sequência. Com **`type`**, você cria um tipo próprio a partir de outro.

> [!analogia] As senhas de papel do açougue
>
> O rolinho entrega 1, 2, 3, 4, e ninguém precisa escrever os números à mão. Cada papel tem o seu, para sempre. O `iota` é o rolinho. A constante é o papel que você destacou.

```animacao
rolinho-de-senhas-go
```

## Constantes

```go
const (
	NomeDaLoja = "Ferragens Sol"
	MaxItens   = 50
)

fmt.Println(NomeDaLoja, "vende até", MaxItens)
```

```text
Ferragens Sol vende até 50
```

Tentar trocar não compila:

```go
package main

const maxItens = 50

func main() {
	maxItens = 60
}
```

```text
./main.go:6:2: cannot assign to maxItens (neither addressable nor a map index expression)
```

Só cabem em constantes números, textos e booleanos. Lista e map não.

## iota: numerar sem digitar

```go
type Status int

const (
	Pendente Status = iota + 1 // 1
	Pago                       // 2
	Enviado                    // 3
)
```

Na primeira linha, o `iota` vale 0. A cada linha, sobe 1. As linhas de baixo **repetem a conta** da primeira. Por isso, `Pago` e `Enviado` não precisam de nada.

```go
fmt.Println(Pendente, Pago, Enviado)
```

```text
1 2 3
```

> [!sim] Por que começar em 1
>
> Uma variável `Status` sem valor nasce em 0. Se 0 fosse `Pendente`, você não saberia separar “pendente” de “esqueceram de preencher”.

## Um tipo seu

`Status` guarda um `int`, mas **não é** um `int`. O compilador cuida da diferença:

```go
package main

type Metros float64
type Pes float64

func main() {
	var altura Metros = 100
	var largura Pes = 30
	_ = altura + largura
}
```

```text
./main.go:9:6: invalid operation: altura + largura (mismatched types Metros and Pes)
```

Somar metros com pés já derrubou projeto de verdade. Com tipos próprios, o erro aparece na sua tela, e não na obra.

## Dar nome aos números

Imprimir `2` não ajuda ninguém. Dê ao tipo um [método](/conceitos/metodos-no-go) chamado `String`, e o `fmt` passa a usá-lo:

```go
type Status int

const (
	Pendente Status = iota + 1
	Pago
)

func (s Status) String() string {
	switch s {
	case Pendente:
		return "pendente"
	case Pago:
		return "pago"
	}
	return "desconhecido"
}

func main() {
	fmt.Println(Pago, Status(9))
}
```

```text
pago desconhecido
```

> [!atencao] Go não tem enum de verdade
>
> Repare no `Status(9)` do exemplo: ele compila. O tipo barra misturas por descuido, mas não garante que o valor está na lista. Quando o número vem de fora, como de um formulário, confira você mesmo. Para listas longas, a ferramenta `stringer` [gera](/conceitos/go-generate-e-go-tool) o método `String`.
