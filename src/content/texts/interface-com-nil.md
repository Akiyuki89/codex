> [!definicao]
>
> Uma variável de interface guarda **dois** dados: **o tipo** do que está dentro e **o valor**. Ela só é `nil` se os **dois** estiverem vazios.

> [!analogia] A caixa vazia e o envelope em branco
>
> Duas caixas chegam. A primeira está **vazia**. A segunda tem um **envelope escrito “carta”**, sem nada escrito na folha. Você pergunta: “a caixa está vazia?”. Na primeira, sim. Na segunda, **não**: há um envelope ali, mesmo sem recado.

```animacao
envelope-em-branco-go
```

## O susto

```go
type ErroDeEstoque struct{ Peca string }

func (e *ErroDeEstoque) Error() string { return "sem " + e.Peca }

func conferir(qtd int) error {
	var problema *ErroDeEstoque // ponteiro nil
	if qtd == 0 {
		problema = &ErroDeEstoque{"cola"}
	}
	return problema // o engano está aqui
}

func main() {
	err := conferir(10)
	fmt.Println(err == nil)
	fmt.Printf("%T\n", err)
}
```

```text
false
*main.ErroDeEstoque
```

Há 10 colas, nenhum problema aconteceu, e mesmo assim `err == nil` deu `false`. O programa trataria um erro que não existe.

## O que há dentro da caixa

| Situação | Tipo | Valor | É `nil`? |
| --- | --- | --- | --- |
| `return nil` | nenhum | nenhum | Sim |
| `return problema` | `*ErroDeEstoque` | `nil` | **Não** |
| `return &ErroDeEstoque{…}` | `*ErroDeEstoque` | preenchido | Não |

Na segunda linha, a caixa tem o envelope com o nome do tipo. Ela não está vazia.

## O conserto

Devolva a palavra `nil`, às claras, no caminho sem problema:

```go
type ErroDeEstoque struct{ Peca string }

func (e *ErroDeEstoque) Error() string { return "sem " + e.Peca }

func conferir(qtd int) error {
	if qtd == 0 {
		return &ErroDeEstoque{"cola"}
	}
	return nil
}

func main() {
	fmt.Println(conferir(10) == nil)
	fmt.Println(conferir(0))
}
```

```text
true
sem cola
```

> [!sim] Duas regras que evitam o problema
>
> O retorno da função deve ser do tipo **`error`**, e nunca `*ErroDeEstoque`. E o caminho feliz termina com `return nil` escrito por extenso.

## Onde mais isso aparece

Não acontece só com erros. Qualquer ponteiro que vira interface leva o tipo junto:

```go
var buf *bytes.Buffer // nil

var w io.Writer = buf
fmt.Println(buf == nil, w == nil)
```

```text
true false
```

Uma função que recebe `io.Writer` e testa `if w != nil` seria enganada. Quem chama deve passar `nil` puro quando não há destino.

> [!atencao] Como investigar
>
> Ficou na dúvida do que há na caixa? `fmt.Printf("%T %v\n", x, x)` mostra o tipo e o valor. Se o tipo aparece como `<nil>`, a caixa está vazia. Se aparece qualquer outra coisa, não está.
