> [!definicao]
>
> Consultar é mandar um texto SQL com **marcadores** e, à parte, os **valores**. O resultado é lido linha por linha com **`Scan`**, que copia cada coluna para uma variável sua.

> [!analogia] O garçom com a bandeja
>
> Você faz o pedido, e ele vem com **um prato por vez**. Você tira o prato, põe na mesa e pede o próximo. No fim, ele leva a bandeja de volta. Se você se levanta e vai embora sem avisar, ele fica **parado ali, segurando a bandeja**.

```animacao
garcom-com-bandeja-go
```

## Uma linha, várias linhas, nenhuma

```go main.go
package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"log"

	_ "modernc.org/sqlite"
)

type Peca struct {
	ID    int64
	Nome  string
	Preco int64 // centavos
}

func inserir(ctx context.Context, db *sql.DB, nome string, preco int64) (int64, error) {
	r, err := db.ExecContext(ctx, `INSERT INTO pecas (nome, preco) VALUES (?, ?)`, nome, preco)
	if err != nil {
		return 0, fmt.Errorf("inserir peça: %w", err)
	}
	return r.LastInsertId()
}

func porID(ctx context.Context, db *sql.DB, id int64) (Peca, error) {
	var p Peca
	err := db.QueryRowContext(ctx, `SELECT id, nome, preco FROM pecas WHERE id = ?`, id).
		Scan(&p.ID, &p.Nome, &p.Preco)
	if err != nil {
		return Peca{}, fmt.Errorf("buscar peça %d: %w", id, err)
	}
	return p, nil
}

func ate(ctx context.Context, db *sql.DB, maximo int64) ([]Peca, error) {
	linhas, err := db.QueryContext(ctx,
		`SELECT id, nome, preco FROM pecas WHERE preco <= ? ORDER BY nome`, maximo)
	if err != nil {
		return nil, fmt.Errorf("listar peças: %w", err)
	}
	defer linhas.Close() // devolve a bandeja

	var pecas []Peca
	for linhas.Next() {
		var p Peca
		if err := linhas.Scan(&p.ID, &p.Nome, &p.Preco); err != nil {
			return nil, err
		}
		pecas = append(pecas, p)
	}
	return pecas, linhas.Err() // o laço parou porque acabou ou porque quebrou?
}

func main() {
	ctx := context.Background()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		log.Fatal(err)
	}
	db.SetMaxOpenConns(1) // em memória, cada conexão seria outro banco
	defer db.Close()

	if _, err := db.ExecContext(ctx, `CREATE TABLE pecas (
		id INTEGER PRIMARY KEY, nome TEXT NOT NULL, preco INTEGER NOT NULL)`); err != nil {
		log.Fatal(err)
	}
	id, err := inserir(ctx, db, "cola", 500)
	if err != nil {
		log.Fatal(err)
	}
	inserir(ctx, db, "arame", 900)
	inserir(ctx, db, "serrote", 8900)

	fmt.Println(porID(ctx, db, id))
	fmt.Println(ate(ctx, db, 1000))

	_, err = porID(ctx, db, 99)
	fmt.Println(errors.Is(err, sql.ErrNoRows))
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
{1 cola 500} <nil>
[{2 arame 900} {1 cola 500}] <nil>
true
```

| Método | Para | Devolve |
| --- | --- | --- |
| `QueryRowContext` | Uma linha | `Scan` direto; sem linha, `sql.ErrNoRows` |
| `QueryContext` | Várias | `Rows`, para percorrer e **fechar** |
| `ExecContext` | `INSERT`, `UPDATE`, `DELETE` | Quantas linhas mudaram |

“Não achei” chega como erro. Quem chama decide se isso é um problema. Num site, costuma virar um 404.

## Nunca cole o valor no texto

```go
// Perigoso: o texto do usuário vira parte do comando.
db.Query("SELECT * FROM pecas WHERE nome = '" + nome + "'")
```

Alguém digita `' OR '1'='1` e recebe a tabela inteira. É a [injeção de SQL](/conceitos/sql-injection). Com o marcador, o valor viaja separado e **nunca** é lido como comando.

## Colunas que podem ser nulas

`Scan` num `string` comum falha quando a coluna traz `NULL`. Use `sql.Null`:

```go main.go
package main

import (
	"database/sql"
	"fmt"

	_ "modernc.org/sqlite"
)

func main() {
	db, _ := sql.Open("sqlite", ":memory:")
	defer db.Close()

	var apelido string
	err := db.QueryRow(`SELECT NULL`).Scan(&apelido)
	fmt.Println(err)

	var talvez sql.Null[string]
	err = db.QueryRow(`SELECT NULL`).Scan(&talvez)
	fmt.Println(talvez.Valid, err)
}
```

```text
sql: Scan error on column index 0, name "NULL": converting NULL to string is unsupported
false <nil>
```

## Desistir no meio

```go main.go
package main

import (
	"context"
	"database/sql"
	"fmt"
	"time"

	_ "modernc.org/sqlite"
)

func main() {
	db, _ := sql.Open("sqlite", ":memory:")
	defer db.Close()

	ctx, cancelar := context.WithTimeout(context.Background(), 100*time.Millisecond)
	defer cancelar()

	inicio := time.Now()
	var n int
	err := db.QueryRowContext(ctx, `
		WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 1000000000)
		SELECT count(*) FROM c`).Scan(&n) // contaria até um bilhão
	fmt.Println(err != nil, ctx.Err())
	fmt.Println("parou em menos de 2 s:", time.Since(inicio) < 2*time.Second)
}
```

```text
true context deadline exceeded
parou em menos de 2 s: true
```

Num servidor, passe o `r.Context()`. O cliente fechou a página? O banco para de trabalhar para ninguém.

> [!nao] Esquecer o linhas.Close
>
> Cada `Rows` aberto segura uma conexão. Depois de algumas dezenas de pedidos, o conjunto acaba, e o serviço **trava** sem erro nenhum. O `defer` vai na linha seguinte à conferência do erro.

> [!atencao] Lista de valores não cabe num marcador
>
> `WHERE id IN (?)` aceita um valor só. No PostgreSQL com pgx, use `WHERE id = ANY($1)` e passe o slice. Nos outros, monte um `?` por item com `strings.Repeat`, e continue mandando os valores à parte.
