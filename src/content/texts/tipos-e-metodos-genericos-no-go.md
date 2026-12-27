> [!definicao]
>
> Um **tipo genérico** é uma struct (ou slice, ou map) com um [parâmetro de tipo](/conceitos/funcoes-genericas-no-go). Você escreve a estrutura uma vez e escolhe o conteúdo ao usar.

> [!analogia] O arquivo de pastas suspensas
>
> O móvel é o mesmo em toda empresa. Num escritório, as pastas guardam **contratos**. Na clínica, **exames**. Na etiqueta da gaveta está escrito o que vai ali, e ninguém enfia um exame na gaveta de contratos.

```animacao
gaveta-com-etiqueta-go
```

## Uma pilha para qualquer coisa

```go
type Pilha[T any] struct {
	itens []T
}

func (p *Pilha[T]) Empilhar(x T) {
	p.itens = append(p.itens, x)
}

func (p *Pilha[T]) Desempilhar() (T, bool) {
	var zero T
	if len(p.itens) == 0 {
		return zero, false
	}
	ultimo := len(p.itens) - 1
	x := p.itens[ultimo]
	p.itens = p.itens[:ultimo]
	return x, true
}
```

```go
var pratos Pilha[string]
pratos.Empilhar("raso")
pratos.Empilhar("fundo")
fmt.Println(pratos.Desempilhar())

var numeros Pilha[int]
fmt.Println(numeros.Desempilhar())
```

```text
fundo true
0 false
```

`Pilha[string]` e `Pilha[int]` são **tipos diferentes**. Pôr um número na pilha de pratos não compila. No receptor, repita só o nome do parâmetro: `(p *Pilha[T])`.

## Um uso real: resultado de página

```go
type Pagina[T any] struct {
	Itens   []T `json:"itens"`
	Total   int `json:"total"`
	Proxima int `json:"proxima,omitzero"`
}

type Cliente struct {
	Nome string `json:"nome"`
}

func main() {
	p := Pagina[Cliente]{Itens: []Cliente{{"Ana"}, {"Bia"}}, Total: 2}
	dados, _ := json.Marshal(p)
	fmt.Println(string(dados))
}
```

```text
{"itens":[{"nome":"Ana"},{"nome":"Bia"}],"total":2}
```

Uma struct só, para a página de clientes, de pedidos e de produtos.

## Métodos genéricos (Go 1.27)

Até o Go 1.26, um método só podia usar os parâmetros do **tipo**. Desde o **1.27**, ele pode ter os seus:

```go
type Lista[T any] []T

// Mapear tem um parâmetro só dele: R.
func (l Lista[T]) Mapear[R any](f func(T) R) Lista[R] {
	saida := make(Lista[R], 0, len(l))
	for _, x := range l {
		saida = append(saida, f(x))
	}
	return saida
}

func main() {
	nomes := Lista[string]{"cola", "parafuso"}

	tamanhos := nomes.Mapear(func(s string) int { return len(s) })
	dobro := tamanhos.Mapear(func(n int) string { return fmt.Sprint(n * 2) })

	fmt.Println(tamanhos, dobro)
}
```

```text
[4 8] [8 16]
```

Entrou uma lista de textos e saiu uma de números. Antes, isso exigia uma função solta, e não dava para encadear.

Há um limite: **interfaces** não aceitam métodos genéricos, e um método genérico não conta para encaixar numa interface.

## Vale a pena?

| Caso | Generics? |
| --- | --- |
| Estrutura de dados: pilha, conjunto, cache, árvore | Sim |
| Envelope repetido: página, resposta, evento | Sim |
| Regras de negócio: pedido, cliente, cobrança | Quase nunca |

> [!nao] Assinatura que ninguém lê
>
> `Repositorio[T Entidade[ID], ID comparable, F Filtro[T]]` compila. Quem abrir o arquivo vai fechá-lo. Se a assinatura precisa de explicação, duas funções comuns saem mais baratas.

> [!atencao] O valor zero continua útil
>
> `var pratos Pilha[string]` funcionou sem nenhuma preparação, porque um slice `nil` aceita `append`. Ao desenhar um tipo genérico, tente deixá-lo pronto no zero. Quem usa agradece.
