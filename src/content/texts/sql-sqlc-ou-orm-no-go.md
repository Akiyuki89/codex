> [!definicao]
>
> Há três caminhos para usar um banco em Go. **SQL direto**: você escreve a consulta e o `Scan`. **Geração de código**: você escreve o SQL, e o **sqlc** escreve o Go. **ORM**: você escreve Go, e o **GORM** escreve o SQL.

> [!analogia] Três jeitos de falar outra língua
>
> Você pode **aprender** a língua: demora, e você diz exatamente o que quer. Pode levar um **tradutor que escreve** as suas frases num caderno, para conferir antes. Ou pode levar um intérprete que fala por você: prático, até o dia em que ele traduz errado e você nem percebe.

```animacao
tres-interpretes-go
```

## Geração: você escreve SQL, ele escreve Go

```sql esquema.sql
CREATE TABLE pecas (
    id    INTEGER PRIMARY KEY,
    nome  TEXT    NOT NULL,
    preco INTEGER NOT NULL
);
```

```sql consultas.sql
-- name: PecasAte :many
SELECT id, nome, preco FROM pecas WHERE preco <= ? ORDER BY nome;

-- name: CriarPeca :one
INSERT INTO pecas (nome, preco) VALUES (?, ?) RETURNING id;
```

```yaml sqlc.yaml
version: "2"
sql:
  - engine: sqlite
    schema: esquema.sql
    queries: consultas.sql
    gen:
      go:
        package: banco
        out: banco
```

O comentário `-- name:` dá o nome da função. O `:many` diz que voltam várias linhas.

```bash
sqlc generate
grep -E "^func|^type PecasAte" banco/consultas.sql.go
```

```text
func (q *Queries) CriarPeca(ctx context.Context, arg CriarPecaParams) (int64, error) {
func (q *Queries) PecasAte(ctx context.Context, preco int64) ([]Peca, error) {
```

E você usa como qualquer função Go:

```go main.go
package main

import (
	"context"
	"database/sql"
	_ "embed"
	"fmt"
	"log"

	"exemplo/banco"

	_ "modernc.org/sqlite"
)

//go:embed esquema.sql
var esquema string

func main() {
	ctx := context.Background()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		log.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	defer db.Close()
	if _, err := db.ExecContext(ctx, esquema); err != nil {
		log.Fatal(err)
	}

	q := banco.New(db)
	id, err := q.CriarPeca(ctx, banco.CriarPecaParams{Nome: "cola", Preco: 500})
	fmt.Println(id, err)
	fmt.Println(q.PecasAte(ctx, 1000))
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
1 <nil>
[{1 cola 500}] <nil>
```

Errou o nome da coluna no SQL? O `sqlc generate` reclama **antes** de existir programa.

## ORM: você escreve Go, ele escreve SQL

```go main.go
package main

import (
	"fmt"
	"log"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

type Peca struct {
	ID    uint
	Nome  string
	Preco int64
}

func main() {
	db, err := gorm.Open(sqlite.Open(":memory:"), &gorm.Config{})
	if err != nil {
		log.Fatal(err)
	}
	db.AutoMigrate(&Peca{})
	db.Create(&Peca{Nome: "cola", Preco: 500})

	var baratas []Peca
	r := db.Where("preco <= ?", 1000).Order("nome").Find(&baratas)
	fmt.Println(baratas, r.Error)
}
```

```text
[{1 cola 500}] <nil>
```

Menos linhas, e nenhuma delas é SQL. Repare que o erro fica **dentro** do resultado, em `r.Error`: é fácil esquecer de olhar.

## Lado a lado

| | SQL direto | sqlc | GORM |
| --- | --- | --- | --- |
| Você escreve | SQL e `Scan` | SQL | Go |
| Erro de coluna aparece | Ao rodar | Ao **gerar** | Ao rodar |
| Vê a consulta exata? | Sim | Sim | Só ligando o registro |
| Filtro que muda conforme a tela | Você monta | É o ponto fraco | É o ponto forte |
| Ligação entre tabelas | `JOIN` à mão | `JOIN` à mão | Automática |

## Como escolher

> [!sim] Um bom começo
>
> Poucas consultas: SQL direto. Muitas consultas e um time que sabe SQL: **sqlc**. Muito cadastro parecido, com telas de filtro: um ORM pode compensar.

> [!nao] A consulta por item
>
> Com carga automática de relacionamentos, listar 50 pedidos pode virar **51 consultas**, uma por pedido. Ligue o registro de SQL do ORM no desenvolvimento e conte. No GORM, o `Preload` busca os relacionados de uma vez.

> [!atencao] O AutoMigrate não é migração
>
> Ele cria tabelas e colunas que faltam, e não remove, não renomeia e não guarda histórico. É ótimo para um protótipo. Para produção, use [migrações](/conceitos/migracoes-no-go) numeradas.
