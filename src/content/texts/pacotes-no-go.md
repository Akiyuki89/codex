> [!definicao]
>
> Um **pacote** (*package*) é uma **pasta** com arquivos `.go` que formam um conjunto. O que tem nome com **inicial maiúscula** é **exportado**: outros pacotes podem usar. O resto fica em casa.

> [!analogia] O balcão da loja de ferragens
>
> No balcão ficam os produtos com **placa grande**: o cliente vê e pede. Atrás da cortina ficam as anotações, o estoque, o rascunho. São do mesmo dono, mas o cliente não entra. A letra maiúscula é a placa grande.

```animacao
balcao-e-cortina-go
```

## Dois pacotes num projeto

```arvore
ferragens/
  go.mod
  main.go
  caixa/
    caixa.go
```

O pacote `caixa` mora na pasta `caixa`:

```go caixa/caixa.go
// Package caixa calcula o que o cliente paga.
package caixa

const taxa = 2 // só este pacote enxerga

// Total devolve o preço final, com a taxa de entrega.
func Total(preco, quantidade int) int {
	return somarTaxa(preco * quantidade)
}

func somarTaxa(valor int) int {
	return valor + taxa
}
```

E o `main.go` o usa:

```go main.go
package main

import (
	"fmt"

	"ferragens/caixa"
)

func main() {
	fmt.Println("total:", caixa.Total(5, 3))
}
```

```bash
go mod init ferragens
go run .
```

```text
go: creating new go.mod: module ferragens
go: to add module requirements and sums:
    go mod tidy
total: 17
```

O caminho do import é **nome do módulo** + **caminho da pasta**: `ferragens` + `caixa`. Na hora de usar, vale só o último nome: `caixa.Total`.

## Tentando passar da cortina

Se o `main.go` chamar `caixa.somarTaxa(5)`, o compilador barra:

```bash
go build
```

```text
# ferragens
./main.go:10:20: name somarTaxa not exported by package caixa
```

## A regra da letra vale para tudo

| Nome | Quem usa |
| --- | --- |
| `Total`, `Cliente`, `MaxItens` | Qualquer pacote |
| `taxa`, `cliente`, `maxItens` | Só o próprio pacote |

Vale para funções, tipos, constantes, variáveis e campos de [struct](/conceitos/structs-no-go). Não existe a palavra `public` nem `private`.

## Detalhes que evitam dor de cabeça

- **Uma pasta, um pacote.** Todos os arquivos dela começam com o mesmo `package`.
- **Arquivos da mesma pasta se enxergam** sem import. Separar em arquivos é só organização.
- **Nome curto, minúsculo e no singular:** `caixa`, `pedido`, `estoque`.
- **Nada de volta.** Se `caixa` importa `pedido`, então `pedido` não pode importar `caixa`. O compilador recusa com `import cycle not allowed`.

> [!nao] A gaveta da bagunça
>
> Evite pacotes chamados `util`, `common` ou `helpers`. O nome não diz o que há dentro, e tudo acaba indo parar lá. Dê o nome do **assunto**: `texto`, `moeda`, `horario`.

> [!atencao] init roda sozinha
>
> Uma função chamada `init` roda **antes** da `main`, sem ninguém chamar. Parece prático e esconde surpresas: quem importa o pacote dispara o código sem saber. Prefira uma função comum, chamada às claras.
