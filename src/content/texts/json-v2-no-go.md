> [!definicao]
>
> O **`encoding/json/v2`** é a segunda versão do pacote de JSON, estável desde o **Go 1.27**. Ele corrige escolhas antigas, é mais **rígido** com texto malfeito e recebe **opções** em cada chamada.

> [!analogia] O novo porteiro do prédio
>
> O antigo era boa-praça: deixava passar quem escrevia o nome errado, e aceitava dois crachás com o mesmo número. O novo **confere letra por letra** e barra crachá repetido. Os dois trabalham no prédio. Você escolhe em qual portaria entra.

```animacao
novo-porteiro-go
```

## O mesmo dado nos dois

```go
package main

import (
	"encoding/json"
	jsonv2 "encoding/json/v2"
	"fmt"
)

type Pedido struct {
	Cliente string         `json:"cliente"`
	Itens   []string       `json:"itens"`
	Extras  map[string]int `json:"extras"`
}

func main() {
	p := Pedido{Cliente: "Ana & Bia"}

	v1, _ := json.Marshal(p)
	v2, _ := jsonv2.Marshal(p)
	fmt.Println("v1:", string(v1))
	fmt.Println("v2:", string(v2))
}
```

```text
v1: {"cliente":"Ana \u0026 Bia","itens":null,"extras":null}
v2: {"cliente":"Ana & Bia","itens":[],"extras":{}}
```

Duas diferenças saltam aos olhos. A lista que ninguém preencheu sai como `[]`, e não `null`: um alívio para quem consome no JavaScript. E o `&` não vira código.

Os dois pacotes se chamam `json`. Se usar ambos no mesmo arquivo, dê um apelido, como `jsonv2`.

## Mais rígido na leitura

```go
package main

import (
	"encoding/json"
	jsonv2 "encoding/json/v2"
	"fmt"
)

type Conta struct {
	Papel string `json:"papel"`
}

func main() {
	repetido := []byte(`{"papel":"cliente","papel":"admin"}`)

	var a, b Conta
	fmt.Println("v1:", json.Unmarshal(repetido, &a), a.Papel)
	fmt.Println("v2:", jsonv2.Unmarshal(repetido, &b))

	maiuscula := []byte(`{"PAPEL":"admin"}`)
	var c, d Conta
	json.Unmarshal(maiuscula, &c)
	jsonv2.Unmarshal(maiuscula, &d)
	fmt.Printf("v1: %q  v2: %q\n", c.Papel, d.Papel)
}
```

```text
v1: <nil> admin
v2: jsontext: duplicate object member name "papel"
v1: "admin"  v2: ""
```

Chave repetida parece bobagem, e já foi porta de ataque: um sistema lia a primeira, o outro lia a segunda, e cada um via uma permissão.

## Opções na chamada

```go
package main

import (
	"encoding/json/jsontext"
	"encoding/json/v2"
	"fmt"
	"os"
	"strings"
)

type Filtro struct {
	Cidade string `json:"cidade"`
	Pagina int    `json:"pagina,omitzero"`
}

func main() {
	var f Filtro
	err := json.UnmarshalRead(strings.NewReader(`{"cidad":"Recife"}`), &f,
		json.RejectUnknownMembers(true)) // pega erro de digitação
	fmt.Println(err)

	json.MarshalWrite(os.Stdout, Filtro{Cidade: "Recife"},
		jsontext.WithIndent("  "))
}
```

```text
json: cannot unmarshal JSON string into Go main.Filtro: unknown object member name "cidad"
{
  "cidade": "Recife"
}
```

`UnmarshalRead` e `MarshalWrite` trabalham direto com [Reader e Writer](/conceitos/io-reader-e-io-writer). Diferente do `Decoder` antigo, o `UnmarshalRead` exige que **não sobre nada** depois do valor.

## O que muda ao trocar

| Assunto | v1 | v2 |
| --- | --- | --- |
| Slice nil | `null` | `[]` |
| Map nil | `null` | `{}` |
| Nome com maiúscula trocada | Aceita | Ignora |
| Chave repetida | Vale a última | Erro |
| `omitempty` em número zero | Omite | **Escreve**: use `omitzero` |
| `time.Duration` | Número em nanossegundos | Erro: diga como quer |

## Preciso trocar?

- **Projeto novo**: comece pelo v2.
- **Projeto que já existe**: sem pressa. O pacote antigo continua mantido e, no Go 1.27, ele já usa o motor novo por baixo, com o comportamento de sempre.
- **Uma API pública**: `null` virar `[]` é mudança de contrato. Avise quem usa, ou mantenha com a opção `json.FormatNilSliceAsNull(true)`.

> [!nao] Trocar só o import
>
> O código compila igual, e o `omitempty` dos números muda de sentido em silêncio. Procure cada `omitempty` em `int`, `bool` e ponteiro, e troque por `omitzero`, que se comporta igual nos dois.

> [!atencao] Existe um andar de baixo
>
> O pacote `encoding/json/jsontext` cuida só da **escrita** do JSON: chaves, vírgulas, aspas. Com ele, dá para percorrer um arquivo de vários gigabytes peça por peça, sem montar struct nenhuma.
