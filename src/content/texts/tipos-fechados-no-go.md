> [!definicao]
>
> Um **tipo fechado** aceita só uma lista conhecida de formas, e cada uma com os **seus** dados. Outras linguagens chamam de *sum type* ou enum com dados. O Go não tem uma palavra para isso, mas chega lá com uma **interface selada**.

> [!analogia] A maquininha do caixa
>
> “Crédito, débito ou Pix?” São três botões, e só três. Crédito pergunta em **quantas vezes**. Pix mostra um **código**. Débito não pergunta nada. Seria estranho o Pix perguntar o número de parcelas.

```animacao
maquininha-do-caixa-go
```

## O jeito que dá errado

```go
type Pagamento struct {
	Tipo     string // "credito", "debito" ou "pix"
	Parcelas int    // só no crédito
	Codigo   string // só no pix
}
```

Nada impede `Tipo: "pix", Parcelas: 12`. Nem `Tipo: "piks"`. Cada função que recebe isso precisa desconfiar de tudo.

## Uma struct por opção

```go
type Pagamento interface{ pagamento() } // minúsculo: só este pacote cumpre

type Credito struct{ Parcelas int }
type Debito struct{}
type Pix struct{ Codigo string }

func (Credito) pagamento() {}
func (Debito) pagamento()  {}
func (Pix) pagamento()     {}
```

O método `pagamento` não faz nada. Ele é o **selo**: como começa com minúscula, um tipo de outro pacote não consegue tê-lo. A lista está fechada.

```go
func recibo(p Pagamento) string {
	switch p := p.(type) {
	case Credito:
		return fmt.Sprintf("crédito em %dx", p.Parcelas)
	case Debito:
		return "débito"
	case Pix:
		return "pix, código " + p.Codigo
	default:
		panic(fmt.Sprintf("pagamento sem tratamento: %T", p))
	}
}

func main() {
	for _, p := range []Pagamento{Credito{3}, Debito{}, Pix{"A7F"}} {
		fmt.Println(recibo(p))
	}
}
```

```text
crédito em 3x
débito
pix, código A7F
```

Dentro de cada `case`, o `p` já tem o tipo certo. No `case Debito`, `p.Parcelas` nem compila. O estado impossível deixou de existir.

## E quando nascer a quarta opção?

O compilador **não** avisa que faltou um `case`. Três proteções, da mais barata à mais forte:

| Proteção | Quando você descobre |
| --- | --- |
| `default` com panic ou erro | Na primeira execução que cair ali |
| Um [teste em tabela](/conceitos/testes-em-tabela-no-go) com todas as opções | No `go test` |
| O comportamento vira **método** da interface | Ao compilar |

A terceira muda o desenho:

```go
type Forma interface {
	Taxa(centavos int) int
}

type NoCredito struct{ Parcelas int }
type NoPix struct{}

func (c NoCredito) Taxa(v int) int { return v * (2 + c.Parcelas) / 100 }
func (NoPix) Taxa(int) int         { return 0 }

func main() {
	fmt.Println(NoCredito{3}.Taxa(10000), NoPix{}.Taxa(10000))
}
```

```text
500 0
```

Agora, um tipo novo sem `Taxa` não compila onde se pede uma `Forma`.

## Método ou type switch?

| Situação | Prefira |
| --- | --- |
| Surgem **tipos** novos com frequência, e as operações são poucas | Método na interface |
| Os tipos são fixos, e surgem **operações** novas | Type switch sobre tipo fechado |
| As opções não têm dados próprios | [Constantes com iota](/conceitos/constantes-e-iota) |

A biblioteca padrão usa os dois. O pacote `go/ast` tem uma lista fixa de peças de código, e cada ferramenta faz seu próprio *type switch* sobre elas.

> [!sim] Ponha um linter para contar
>
> O `go-check-sumtype` lê um comentário `//sumtype:decl` acima da interface e acusa o switch incompleto. Ele já vem no [golangci-lint](/conceitos/linters-e-govulncheck).

> [!nao] Fechar o que deveria ser aberto
>
> Se outra equipe precisa criar a forma dela, o selo atrapalha. Feche só o que é uma decisão do **seu** domínio.

> [!atencao] O nil também entra
>
> Uma variável `var p Pagamento` vale `nil`, e o switch cai no `default`. Se `nil` pode chegar, escreva `case nil:` e decida o que ele significa.
