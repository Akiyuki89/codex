> [!definicao]
>
> Uma **struct** é um tipo que junta vários valores, cada um com nome e tipo próprios. É como o Go representa uma coisa do mundo: um cliente, um pedido, um ponto no mapa.

> [!analogia] A ficha de cadastro
>
> A academia não guarda seu nome num caderno, seu telefone em outro e sua altura num terceiro. Há **uma ficha** com espaços marcados. Quem pega a ficha tem tudo. A struct é o **modelo impresso**, e cada valor é uma ficha preenchida.

```animacao
ficha-da-academia-go
```

## Modelo e ficha

```go
type Cliente struct {
	Nome   string
	Idade  int
	Pontos int
}
```

```go
ana := Cliente{Nome: "Ana", Idade: 31}
ana.Pontos += 10

fmt.Println(ana.Nome, ana.Pontos)
fmt.Printf("%+v\n", ana)

var vazia Cliente
fmt.Printf("%+v\n", vazia)
```

```text
Ana 10
{Nome:Ana Idade:31 Pontos:10}
{Nome: Idade:0 Pontos:0}
```

O campo que você não preenche recebe o [valor zero](/conceitos/variaveis-no-go). A ficha vazia já é uma ficha válida.

> [!sim] Escreva os nomes dos campos
>
> `Cliente{"Ana", 31, 0}` também compila, mas quebra ou troca valores se alguém mudar a ordem dos campos.

## Copiar é copiar tudo

```go
original := Cliente{Nome: "Ana", Pontos: 10}
copia := original
copia.Pontos = 999

fmt.Println(original.Pontos, copia.Pontos)
```

```text
10 999
```

São duas fichas. Isso vale ao passar para uma função: ela recebe a cópia. Para mexer na mesma ficha, use um [ponteiro](/conceitos/ponteiros-no-go).

Cuidado com um detalhe: se um campo é slice ou map, a cópia copia só **a ficha do slice**. Os itens continuam [divididos](/conceitos/slices-compartilhados).

## Comparar

```go
a := Cliente{Nome: "Ana"}
b := Cliente{Nome: "Ana"}
fmt.Println(a == b)
```

```text
true
```

Vale quando todos os campos são comparáveis. Com um slice dentro, o compilador recusa.

## Fichas dentro de fichas

```go
type Endereco struct {
	Rua    string
	Cidade string
}

type Pedido struct {
	Numero  int
	Entrega Endereco
}

func main() {
	p := Pedido{
		Numero:  7,
		Entrega: Endereco{Rua: "das Flores", Cidade: "Recife"},
	}
	fmt.Println(p.Entrega.Cidade)
}
```

```text
Recife
```

## Uma função para criar

Go não tem construtor. Quando a ficha precisa nascer com algo preenchido, o costume é uma função começada por `Novo` (ou `New`):

```go
type Conta struct {
	Titular string
	limite  int // minúsculo: só o pacote mexe
}

func NovaConta(titular string) *Conta {
	return &Conta{Titular: titular, limite: 500}
}

func main() {
	c := NovaConta("Bia")
	fmt.Println(c.Titular, c.limite)
}
```

```text
Bia 500
```

## Struct sem nome

Para algo usado uma vez só, dá para declarar e preencher no mesmo lugar. É muito comum em [testes em tabela](/conceitos/testes-em-tabela-no-go):

```go
casos := []struct {
	entrada int
	quero   string
}{
	{1, "um"},
	{2, "dois"},
}
fmt.Println(len(casos), casos[1].quero)
```

```text
2 dois
```

> [!atencao] struct{} não ocupa memória
>
> A struct **sem campos** tem tamanho zero. Ela aparece quando só importa o aviso, e não o conteúdo: `map[string]struct{}` para um conjunto e `chan struct{}` para um sinal.
