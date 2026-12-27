> [!definicao]
>
> Um **erro próprio** é um erro com identidade. Pode ser uma **variável** com nome, chamada **sentinela**, ou um **tipo** que carrega dados sobre o problema.

> [!analogia] As placas de trânsito
>
> “Rua sem saída” é uma placa **fixa**: basta reconhecê-la. “Ponte com altura máxima de **3,2 m**” traz um **dado**, e o motorista do caminhão precisa do número. Sentinela é a placa fixa. Tipo de erro é a placa com número.

```animacao
placas-de-transito-go
```

## Sentinela: a placa fixa

```go
var (
	ErrSemEstoque      = errors.New("sem estoque")
	ErrPecaInexistente = errors.New("peça inexistente")
)

func vender(peca string, qtd int) error {
	estoque := map[string]int{"cola": 2}

	tem, ok := estoque[peca]
	switch {
	case !ok:
		return ErrPecaInexistente
	case tem < qtd:
		return ErrSemEstoque
	}
	return nil
}

func main() {
	err := vender("cola", 5)
	if errors.Is(err, ErrSemEstoque) {
		fmt.Println("quer que a gente avise quando chegar?")
	}
}
```

```text
quer que a gente avise quando chegar?
```

O programa reage ao **caso**, e não ao texto. Você pode reescrever a mensagem sem quebrar nada.

A biblioteca padrão tem várias: `io.EOF`, `sql.ErrNoRows`, `os.ErrNotExist`, `context.Canceled`.

## Tipo: a placa com número

```go
type EstoqueErro struct {
	Peca   string
	Pedido int
	Tem    int
}

func (e *EstoqueErro) Error() string {
	return fmt.Sprintf("pediram %d de %s, e há %d", e.Pedido, e.Peca, e.Tem)
}

func vender(peca string, qtd int) error {
	if tem := 2; qtd > tem {
		return &EstoqueErro{Peca: peca, Pedido: qtd, Tem: tem}
	}
	return nil
}

func main() {
	err := vender("cola", 5)
	fmt.Println(err)

	if e, ok := errors.AsType[*EstoqueErro](err); ok {
		fmt.Println("podemos oferecer", e.Tem)
	}
}
```

```text
pediram 5 de cola, e há 2
podemos oferecer 2
```

Quem chama recebe os **números**, sem recortar o texto da mensagem. O [errors.AsType](/conceitos/errors-is-as-e-astype) é do Go 1.26.

## Um tipo com erro dentro

Se o seu tipo embrulha outro erro, dê a ele o método `Unwrap`. Assim, as buscas continuam olhando para dentro:

```go
type PassoErro struct {
	Passo string
	Causa error
}

func (e *PassoErro) Error() string { return e.Passo + ": " + e.Causa.Error() }
func (e *PassoErro) Unwrap() error { return e.Causa }

func main() {
	err := error(&PassoErro{Passo: "carregar foto", Causa: os.ErrNotExist})
	fmt.Println(err)
	fmt.Println(errors.Is(err, os.ErrNotExist))
}
```

```text
carregar foto: file does not exist
true
```

## Qual escolher

| Situação | Use |
| --- | --- |
| Ninguém vai reagir de forma especial | `fmt.Errorf` e pronto |
| Alguém vai perguntar “é este caso?” | Sentinela |
| Alguém precisa de dados do erro | Tipo |

> [!sim] Comece pelo mais curto
>
> A maioria dos erros só precisa de uma boa frase. Promova a sentinela ou a tipo quando o primeiro `if` precisar disso.

> [!nao] Comparar pelo texto
>
> `if err.Error() == "sem estoque"` quebra quando alguém corrige uma vírgula. Texto é para pessoas. Para o programa, use a variável ou o tipo.

> [!atencao] Sentinela é promessa pública
>
> Um `ErrSemEstoque` exportado faz parte do contrato do pacote. Se um dia você parar de devolvê-lo, o código dos outros compila e para de funcionar em silêncio. Exporte com a mesma cautela com que exporta uma função.
