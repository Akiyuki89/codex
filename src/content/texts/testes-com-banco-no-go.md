> [!definicao]
>
> O código que fala com o banco é quase todo **SQL**, e um [dublê](/conceitos/dubles-de-teste-no-go) não sabe SQL. Para testá-lo, use um banco **de verdade**, igual ao de produção, que pode ser jogado fora.

> [!analogia] A caixa de areia da escola
>
> Cada turma desce para o parque e encontra a areia **lisa**. Faz castelo, cava, pisa. Tocou o sinal, a professora passa o **rodo**, e a próxima turma nem sabe que alguém brincou ali. Se cada uma deixasse o seu castelo, a terceira tropeçaria no da primeira.

```animacao
caixa-de-areia-go
```

## O que vamos testar

```go pecas.go
package loja

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

const Esquema = `CREATE TABLE IF NOT EXISTS estoque_teste (
	nome text PRIMARY KEY,
	qtd  integer NOT NULL CHECK (qtd >= 0)
)`

var (
	ErrFalta   = errors.New("estoque insuficiente")
	ErrSemPeca = errors.New("peça não existe")
)

// Banco é o que o pool, a conexão e a transação têm em comum.
type Banco interface {
	Exec(ctx context.Context, sql string, args ...any) (pgconn.CommandTag, error)
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

func Retirar(ctx context.Context, b Banco, nome string, n int) (resta int, err error) {
	err = b.QueryRow(ctx,
		`UPDATE estoque_teste SET qtd = qtd - $2 WHERE nome = $1 RETURNING qtd`, nome, n).Scan(&resta)

	if errors.Is(err, pgx.ErrNoRows) {
		return 0, ErrSemPeca
	}
	if e, ok := errors.AsType[*pgconn.PgError](err); ok && e.Code == "23514" { // violou o CHECK
		return 0, ErrFalta
	}
	return resta, err
}
```

A interface `Banco` é o truque: a função aceita o **pool** em produção e uma **transação** no teste.

## Uma transação por teste

```go pecas_test.go
package loja

import (
	"context"
	"errors"
	"os"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var pool *pgxpool.Pool

func TestMain(m *testing.M) {
	endereco := os.Getenv("DATABASE_URL")
	if endereco == "" {
		os.Exit(m.Run()) // os testes abaixo avisam e pulam
	}
	ctx := context.Background()
	var err error
	if pool, err = pgxpool.New(ctx, endereco); err != nil {
		panic(err)
	}
	if _, err = pool.Exec(ctx, Esquema); err != nil {
		panic(err)
	}
	m.Run()
	pool.Close()
}

// areia devolve uma transação que some no fim do teste.
func areia(t *testing.T) pgx.Tx {
	t.Helper()
	if pool == nil {
		t.Skip("defina DATABASE_URL para rodar")
	}
	tx, err := pool.Begin(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { tx.Rollback(context.Background()) }) // passa o rodo
	return tx
}

func TestRetirar(t *testing.T) {
	casos := []struct {
		nome, peca string
		n, resta   int
		erro       error
	}{
		{"sobra", "cola", 3, 7, nil},
		{"falta", "cola", 11, 0, ErrFalta},
		{"não existe", "martelo", 1, 0, ErrSemPeca},
	}
	for _, c := range casos {
		t.Run(c.nome, func(t *testing.T) {
			t.Parallel() // cada um na sua areia
			tx := areia(t)
			if _, err := tx.Exec(t.Context(), `INSERT INTO estoque_teste VALUES ('cola', 10)`); err != nil {
				t.Fatal(err)
			}
			resta, err := Retirar(t.Context(), tx, c.peca, c.n)
			if resta != c.resta || !errors.Is(err, c.erro) {
				t.Errorf("veio %d, %v", resta, err)
			}
		})
	}
}
```

```bash
go mod tidy 2> /dev/null
go test -v . | grep -- '--- '
```

```text
--- PASS: TestRetirar (0.00s)
    --- PASS: TestRetirar/sobra (0.00s)
    --- PASS: TestRetirar/falta (0.00s)
    --- PASS: TestRetirar/não_existe (0.00s)
```

Os três inserem a **mesma** cola, e nenhum atrapalha o outro. O segundo caso só existe porque o banco é de verdade: quem recusou o estoque negativo foi o `CHECK` da tabela.

O `Rollback` usa `context.Background()`, porque o `t.Context()` já foi cancelado quando a limpeza roda.

## De onde vem o banco

| Caminho | Como | Bom para |
| --- | --- | --- |
| Variável de ambiente | O teste lê `DATABASE_URL` e pula se faltar | Integração contínua, que já sobe o banco ao lado |
| Testcontainers | O próprio teste sobe um contêiner | Rodar em qualquer máquina com Docker, sem preparar nada |

Com o [Testcontainers](/conceitos/testcontainers), o começo do `TestMain` vira isto:

```go
banco, err := postgres.Run(ctx, "postgres:18-alpine", postgres.BasicWaitStrategies())
if err != nil {
	log.Fatal(err)
}
defer testcontainers.TerminateContainer(banco)

endereco, err := banco.ConnectionString(ctx, "sslmode=disable")
```

O `BasicWaitStrategies` espera o banco aceitar conexões. Suba **um** por pacote, e não um por teste: a transação já isola.

## Quando a transação não basta

Se o código testado abre e **confirma** a própria transação, o rodo não alcança. Aí cada teste ganha um banco inteiro, copiado de um modelo:

```sql
CREATE DATABASE teste_a81f TEMPLATE modelo;
-- o teste roda aqui
DROP DATABASE teste_a81f WITH (FORCE);
```

Aplique as [migrações](/conceitos/migracoes-no-go) uma vez, no `modelo`. Copiar leva bem menos tempo do que aplicar todas de novo.

> [!sim] Use a mesma versão de produção
>
> O PostgreSQL 18 aceita comandos que o 14 não conhece. Teste com a versão que vai rodar. E nada de trocar por SQLite para ir mais rápido: ele aceita e recusa coisas diferentes.

> [!nao] Apontar para o banco errado
>
> Um dia, alguém roda os testes com o endereço de produção na variável. Use um nome próprio, como `TEST_DATABASE_URL`, e confira se o nome do banco tem `test` antes de apagar qualquer coisa.

> [!atencao] O Go lembra do resultado
>
> Rodou de novo sem mudar nada, e aparece `(cached)`. O Go não sabe que o banco mudou. Quando o teste depende de algo de fora, use `go test -count=1`.
