> [!definicao]
>
> O `database/sql` conhece poucos tipos: números, textos, bytes, datas e `bool`. Dois métodos ensinam os **seus**: **`Value`**, na ida, e **`Scan`**, na volta.

> [!analogia] O tradutor na fronteira
>
> O caminhão chega à alfândega, e lá só se fala uma língua. O **tradutor** preenche o formulário na ida: “cor: azul” vira o código 3. Na volta, ele lê o 3 e devolve “azul”. O motorista nunca precisou decorar os códigos.

```animacao
tradutor-na-fronteira-go
```

## Primeiro, o NULL

```go main.go
package main

import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

func main() {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		fmt.Println(err)
		return
	}
	defer db.Close()
	db.SetMaxOpenConns(1) // o banco na memória é de uma conexão só

	linha := func() *sql.Row { return db.QueryRow("SELECT NULL") }

	var a string
	fmt.Println(linha().Scan(&a))

	var b sql.Null[string] // o valor, e se ele existe
	fmt.Println(linha().Scan(&b), b.V == "", b.Valid)

	var c *string // nil quer dizer NULL
	fmt.Println(linha().Scan(&c), c)
}
```

```text
sql: Scan error on column index 0, name "NULL": converting NULL to string is unsupported
<nil> true false
<nil> <nil>
```

| Escolha | Quando |
| --- | --- |
| `sql.Null[T]` | Você quer deixar claro que pode faltar |
| `*T` | O campo também vai para o JSON, onde `nil` vira `null` |
| `COALESCE(coluna, '')` na consulta | Para você, vazio e NULL são a mesma coisa |
| `NOT NULL` na tabela | Sempre que der: o problema some |

Em código antigo aparecem `sql.NullString`, `sql.NullInt64` e companhia. Funcionam igual.

## Um tipo seu

O banco guarda um texto curto. O programa quer um tipo que só aceite valores conhecidos:

```go status.go
package main

import (
	"database/sql/driver"
	"fmt"
)

type Status string

const (
	Aberto Status = "aberto"
	Pago   Status = "pago"
)

// Value diz o que vai para o banco.
func (s Status) Value() (driver.Value, error) {
	switch s {
	case Aberto, Pago:
		return string(s), nil
	}
	return nil, fmt.Errorf("status desconhecido: %q", string(s))
}

// Scan recebe o que veio do banco.
func (s *Status) Scan(origem any) error {
	var texto string
	switch v := origem.(type) {
	case string:
		texto = v
	case []byte: // alguns drivers entregam texto assim
		texto = string(v)
	default:
		return fmt.Errorf("status: não sei ler %T", origem)
	}
	lido := Status(texto)
	if _, err := lido.Value(); err != nil {
		return err
	}
	*s = lido
	return nil
}
```

O `Value` tem receptor por **valor**, e o `Scan`, por **ponteiro**, porque precisa preencher o original.

## Uma coluna JSON

O mesmo par serve para guardar uma struct inteira numa coluna:

```go coluna.go
package main

import (
	"database/sql/driver"
	"encoding/json"
	"fmt"
)

// JSON guarda qualquer tipo numa coluna de texto ou jsonb.
type JSON[T any] struct{ V T }

func (j JSON[T]) Value() (driver.Value, error) {
	b, err := json.Marshal(j.V)
	return string(b), err
}

func (j *JSON[T]) Scan(origem any) error {
	switch v := origem.(type) {
	case []byte:
		return json.Unmarshal(v, &j.V)
	case string:
		return json.Unmarshal([]byte(v), &j.V)
	case nil:
		var zero T
		j.V = zero
		return nil
	}
	return fmt.Errorf("json: não sei ler %T", origem)
}
```

## Usar os dois

```go main.go
package main

import (
	"database/sql"
	"fmt"
	"log"

	_ "modernc.org/sqlite"
)

type Endereco struct {
	Rua    string `json:"rua"`
	Numero int    `json:"numero"`
}

func main() {
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)

	db.Exec(`CREATE TABLE pedidos (id INTEGER PRIMARY KEY, status TEXT NOT NULL, entrega TEXT)`)

	const inserir = `INSERT INTO pedidos (status, entrega) VALUES (?, ?)`
	_, err = db.Exec(inserir, Pago, JSON[Endereco]{Endereco{"Rua do Sol", 40}})
	fmt.Println("gravou:", err)

	_, err = db.Exec(inserir, Status("pagoo"), nil)
	fmt.Println("gravou:", err)

	var s Status
	var e JSON[Endereco]
	var cru string
	err = db.QueryRow(`SELECT status, entrega, entrega FROM pedidos`).Scan(&s, &e, &cru)
	fmt.Println(s, e.V.Rua, e.V.Numero, err)
	fmt.Println("na coluna:", cru)
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
gravou: <nil>
gravou: sql: converting argument $1 type: status desconhecido: "pagoo"
pago Rua do Sol 40 <nil>
na coluna: {"rua":"Rua do Sol","numero":40}
```

O erro de digitação foi barrado **antes** de chegar ao banco. E a leitura já devolveu uma struct pronta.

## Quando vale

- Um conjunto fechado de valores, como o `Status`.
- Dinheiro, CPF, telefone: um formato que você quer conferir na entrada e na saída.
- Preferências e detalhes que variam de item para item, em JSON.

Um campo que você **filtra ou soma** merece coluna própria, e não um canto dentro do JSON.

> [!sim] Confira na tabela também
>
> `CHECK (status IN ('aberto','pago'))` protege de um script que não passa pelo seu programa. As duas conferências se completam.

> [!nao] Engolir o NULL no Scan
>
> Trocar NULL por um valor qualquer, em silêncio, esconde dado faltando. Ou o tipo aceita a ausência e diz isso, ou devolve erro.

> [!atencao] O valor zero precisa de resposta
>
> `var s Status` vale `""`, que não está na lista, e o `Value` o recusa. É proposital: esqueceu de preencher, o banco não aceita. Se o zero é um estado legítimo do seu tipo, inclua-o no `switch`.
