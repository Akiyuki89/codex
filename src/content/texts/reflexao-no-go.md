> [!definicao]
>
> **Reflexão** é o programa examinando seus próprios valores **enquanto roda**: qual é o tipo, quais são os campos, que [tags](/conceitos/tags-de-struct) eles têm. O pacote é o `reflect`.

> [!analogia] O raio-X do aeroporto
>
> O fiscal não sabe o que você pôs na mala, nem precisa. O **raio-X** mostra a forma de cada coisa, qualquer que seja a mala. Só que a fila anda mais devagar. Se você já sabe que é a **sua** mala, abra e pegue a escova, em vez de passá-la no raio-X.

```animacao
raio-x-da-mala-go
```

## Olhar por dentro

```go
type Produto struct {
	Nome  string `json:"nome"`
	Preco int    `json:"preco"`
}
```

```go
v := reflect.ValueOf(Produto{Nome: "cola", Preco: 500})

fmt.Println(v.Type(), v.Kind())
for campo, valor := range v.Fields() {
	fmt.Println(campo.Name, campo.Type, campo.Tag.Get("json"), "=", valor)
}
```

```text
main.Produto struct
Nome string nome = cola
Preco int preco = 500
```

| Peça | Responde |
| --- | --- |
| `Type` | O tipo exato: `main.Produto` |
| `Kind` | A família: struct, slice, int, map… |
| `Field.Tag` | O texto entre crases |
| `Value` | O conteúdo |

O laço com `Fields()` é do **Go 1.26**. Em código antigo, você verá `for i := 0; i < v.NumField(); i++`.

## Uma ferramenta de verdade

Um validador que serve para **qualquer** struct. Basta a etiqueta:

```go main.go
package main

import (
	"errors"
	"fmt"
	"reflect"
)

type Cadastro struct {
	Nome   string `validar:"obrigatorio"`
	Email  string `validar:"obrigatorio"`
	Idade  int
	Cidade string `validar:"obrigatorio"`
}

func Validar(x any) error {
	v := reflect.ValueOf(x)
	if v.Kind() != reflect.Struct {
		return fmt.Errorf("esperava uma struct, veio %s", v.Kind())
	}
	var erros []error
	for campo, valor := range v.Fields() {
		if campo.Tag.Get("validar") == "obrigatorio" && valor.IsZero() {
			erros = append(erros, fmt.Errorf("falta %s", campo.Name))
		}
	}
	return errors.Join(erros...)
}

func main() {
	fmt.Println(Validar(Cadastro{Nome: "Ana", Cidade: "Recife"}))
	fmt.Println(Validar(Cadastro{}))
	fmt.Println(Validar(42))
}
```

```bash
go run .
```

```text
falta Email
falta Nome
falta Email
falta Cidade
esperava uma struct, veio int
```

## Mudar um valor

Para alterar, é preciso passar o **endereço**. Sem ele, o `reflect` recebeu uma cópia, e entra em pânico:

```go
p := Produto{Nome: "cola"}

reflect.ValueOf(&p).Elem().Field(0).SetString("fita") // com &
fmt.Println(p.Nome)

reflect.ValueOf(p).Field(0).SetString("arame") // cópia
```

```text
fita
panic: reflect: reflect.Value.SetString using unaddressable value
…
```

Repare que o compilador **não avisou**. Essa é a grande perda: erros que seriam apontados na hora de compilar só aparecem com o programa no ar.

## Comparar tudo

```go
a := map[string][]int{"x": {1, 2}}
b := map[string][]int{"x": {1, 2}}
fmt.Println(reflect.DeepEqual(a, b))
```

```text
true
```

É comum em testes. Fora deles, `maps.Equal` e `slices.Equal` são mais rápidos e conferidos pelo compilador.

## Antes de usar

| Quero… | Tente antes |
| --- | --- |
| A mesma função para vários tipos | [Generics](/conceitos/funcoes-genericas-no-go) |
| Chamar um método que alguns têm | [Interface](/conceitos/interfaces-no-go) |
| Tratar três ou quatro tipos | [type switch](/conceitos/type-assertion-e-type-switch) |
| Ler tags de qualquer struct | Aqui, sim: `reflect` |
| Rapidez, com tipos conhecidos | [Gerar código](/conceitos/go-generate-e-go-tool) |

> [!sim] Você já usa sem ver
>
> `encoding/json`, `fmt.Printf("%+v")`, os [ORMs](/conceitos/sql-sqlc-ou-orm-no-go) e os [validadores](/conceitos/validacao-de-entrada-no-go) funcionam assim. Conhecer o `reflect` serve para entender as mensagens de erro deles.

> [!nao] Um campo minúsculo
>
> O `reflect` **vê** os campos não exportados, mas não deixa ler com `Interface()` nem alterar: dá panic. É a mesma razão pela qual o JSON os ignora.

> [!atencao] Confira o Kind primeiro
>
> Quase todo método do `reflect` entra em pânico no tipo errado. Uma função que recebe `any` deve começar olhando o `Kind` e devolver um erro claro.
