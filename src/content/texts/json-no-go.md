> [!definicao]
>
> **JSON** é um formato de texto que quase toda linguagem entende. O pacote **`encoding/json`** converte valores Go em JSON (**`Marshal`**) e JSON em valores Go (**`Unmarshal`**).

> [!analogia] A mudança em caixas
>
> Para levar a estante ao apartamento novo, você a **desmonta**, põe numa caixa e escreve em cada peça o nome dela. Do outro lado, alguém **monta** de novo, lendo as etiquetas. Peça sem etiqueta conhecida fica no canto. `Marshal` desmonta. `Unmarshal` monta.

```animacao
estante-na-caixa-go
```

## Desmontar

```go
type Item struct {
	Nome string `json:"nome"`
	Qtd  int    `json:"qtd"`
}

type Pedido struct {
	Numero int    `json:"numero"`
	Itens  []Item `json:"itens"`
	Obs    string `json:"obs,omitempty"`
}
```

```go
p := Pedido{Numero: 77, Itens: []Item{{"cola", 2}, {"fita", 1}}}

dados, err := json.Marshal(p)
fmt.Println(string(dados), err)

bonito, _ := json.MarshalIndent(p, "", "  ")
fmt.Println(string(bonito))
```

```text
{"numero":77,"itens":[{"nome":"cola","qtd":2},{"nome":"fita","qtd":1}]} <nil>
{
  "numero": 77,
  "itens": [
    {
      "nome": "cola",
      "qtd": 2
    },
    {
      "nome": "fita",
      "qtd": 1
    }
  ]
}
```

O `Obs` vazio não apareceu, por causa do `omitempty` na [tag](/conceitos/tags-de-struct).

## Montar

```go
texto := `{"numero": 78, "itens": [{"nome": "prego", "qtd": 100}], "cor": "azul"}`

var p Pedido
if err := json.Unmarshal([]byte(texto), &p); err != nil {
	fmt.Println(err)
	return
}
fmt.Printf("%+v\n", p)
```

```text
{Numero:78 Itens:[{Nome:prego Qtd:100}] Obs:}
```

- O segundo argumento é um **[ponteiro](/conceitos/ponteiros-no-go)**: a função precisa escrever na sua variável.
- `cor` não existe na struct, e foi **ignorado**.
- `obs` não veio, e ficou vazio.

Quando o tipo não combina, há erro:

```go
var p Pedido
err := json.Unmarshal([]byte(`{"numero": "setenta"}`), &p)
fmt.Println(err)
```

```text
json: cannot unmarshal string into Go struct field Pedido.numero of type int
```

## Não veio ou veio zero?

`{"desconto": 0}` e `{}` dão o mesmo resultado num `int`. Se a diferença importa, use um ponteiro:

```go
type Ajuste struct {
	Desconto *int `json:"desconto"`
}

func main() {
	for _, texto := range []string{`{"desconto": 0}`, `{}`} {
		var a Ajuste
		json.Unmarshal([]byte(texto), &a)
		fmt.Println(texto, "veio?", a.Desconto != nil)
	}
}
```

```text
{"desconto": 0} veio? true
{} veio? false
```

## Direto de um arquivo ou da rede

`Encoder` e `Decoder` trabalham com [Reader e Writer](/conceitos/io-reader-e-io-writer), sem guardar o texto inteiro no meio:

```go
entrada := strings.NewReader(`{"nome":"ana"} {"nome":"bia"}`)
dec := json.NewDecoder(entrada)

for {
	var pessoa struct{ Nome string }
	err := dec.Decode(&pessoa)
	if err == io.EOF {
		break
	}
	fmt.Println(pessoa.Nome, err)
}
json.NewEncoder(os.Stdout).Encode(map[string]int{"total": 2})
```

```text
ana <nil>
bia <nil>
{"total":2}
```

## Formato desconhecido

```go
var qualquer map[string]any
json.Unmarshal([]byte(`{"id": 7, "ativo": true}`), &qualquer)
fmt.Printf("%T %v\n", qualquer["id"], qualquer["ativo"])
```

```text
float64 true
```

Todo número vira `float64`. Para guardar um pedaço e decidir depois, use o tipo `json.RawMessage`.

> [!nao] Struct do banco igual à do JSON
>
> Um dia, alguém acrescenta `SenhaHash` na struct, e ela aparece na resposta da API. Tenha uma struct **para fora**, só com o que pode sair.

> [!atencao] Datas têm um formato só
>
> Um `time.Time` vira texto no padrão RFC 3339, como `"2026-12-27T08:00:00-03:00"`, e só lê esse formato. Para receber `27/12/2026`, crie um tipo próprio com o método `UnmarshalJSON`, ou receba como texto e converta com `time.Parse`.
