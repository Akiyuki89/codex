> [!definicao]
>
> Uma **tag** é um texto entre crases, escrito depois do tipo de um campo de [struct](/conceitos/structs-no-go). Ela não muda o seu código. Serve de **recado** para pacotes que leem a struct.

> [!analogia] A etiqueta de lavagem
>
> A camisa tem uma etiqueta: “lavar a 30 graus, não passar”. Ela não muda a camisa nem quem veste. Só a **lavanderia** lê. A tag é a etiqueta, e o pacote de JSON é a lavanderia.

```animacao
etiqueta-de-lavagem-go
```

## O caso mais comum: JSON

```go
type Produto struct {
	Nome     string  `json:"nome"`
	Preco    float64 `json:"preco"`
	Desconto int     `json:"desconto,omitempty"`
	Custo    float64 `json:"-"`
}

func main() {
	p := Produto{Nome: "martelo", Preco: 39.9, Custo: 12}
	dados, _ := json.Marshal(p)
	fmt.Println(string(dados))
}
```

```text
{"nome":"martelo","preco":39.9}
```

| Tag | Diz |
| --- | --- |
| `json:"nome"` | “Use este nome no JSON” |
| `json:"desconto,omitempty"` | “Se estiver vazio, nem escreva” |
| `json:"-"` | “Nunca escreva este campo” |

Sem tag, o nome no JSON seria `Nome`, igual ao do campo.

## O formato

Dentro das crases vão pares `chave:"valor"`, separados por **um espaço**. Cada chave é de um pacote:

```go
type Cadastro struct {
	Email string `json:"email" db:"email_cliente" validate:"required"`
}

func main() {
	campo, _ := reflect.TypeFor[Cadastro]().FieldByName("Email")
	fmt.Println(campo.Tag.Get("json"), campo.Tag.Get("db"))
}
```

```text
email email_cliente
```

O pacote [reflect](/conceitos/reflexao-no-go) é a porta por onde os outros leem as tags. Você raramente precisa dele.

## Dois erros que não aparecem sozinhos

**Espaço no lugar errado.** O compilador não confere a tag. O `go vet` confere:

```go errado.go
package main

type Produto struct {
	Nome string `json: "nome"`
}

func main() {}
```

```bash
go vet .
```

```text
errado.go:4:2: struct field tag `json: "nome"` not compatible with reflect.StructTag.Get: bad syntax for struct tag value
```

**Campo com minúscula.** Ele é invisível para outros pacotes, com ou sem tag:

```go
type Peca struct {
	nome string `json:"nome"`
	Peso int    `json:"peso"`
}

func main() {
	dados, _ := json.Marshal(Peca{nome: "porca", Peso: 3})
	fmt.Println(string(dados))
}
```

```text
{"peso":3}
```

O `nome` sumiu, sem erro nenhum. Se um campo não aparece no JSON, olhe a primeira letra.

## omitempty ou omitzero

O `omitempty` considera vazio o `0`, o `false`, o `""`, o `nil` e a lista sem itens. Uma **data zerada** ele escreve assim mesmo. O `omitzero`, do Go 1.24, olha para o valor zero do tipo e funciona com datas e structs:

```go
type Tarefa struct {
	Titulo string    `json:"titulo"`
	Feita  time.Time `json:"feita,omitzero"`
}

func main() {
	dados, _ := json.Marshal(Tarefa{Titulo: "varrer"})
	fmt.Println(string(dados))
}
```

```text
{"titulo":"varrer"}
```

> [!atencao] A tag é parte do contrato
>
> O nome no JSON é o que os outros programas usam. Trocar `json:"preco"` por `json:"valor"` quebra quem consome a sua API, mesmo que o seu código inteiro continue compilando.
