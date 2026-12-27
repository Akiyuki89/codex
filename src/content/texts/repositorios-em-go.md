> [!definicao]
>
> Um **repositório** é o tipo que sabe **guardar e buscar** uma coisa do seu negócio. Por fora, ele fala em pedidos e clientes. Por dentro, em tabelas e SQL.

> [!analogia] O farmacêutico atrás do balcão
>
> Você pede “o remédio da receita”. Não diz “gaveta 14, terceira fileira”. Ele sabe onde fica. Se um dia reorganizarem as prateleiras, o **balcão continua o mesmo**, e você nem percebe. E ele não oferece “quero ver todas as gavetas”.

```animacao
farmaceutico-go
```

## Um repositório

```go repo.go
package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

var ErrNaoExiste = errors.New("não existe")
var ErrSaldo = errors.New("saldo insuficiente")

// executor é o que *sql.DB e *sql.Tx têm em comum.
type executor interface {
	ExecContext(ctx context.Context, q string, args ...any) (sql.Result, error)
	QueryRowContext(ctx context.Context, q string, args ...any) *sql.Row
}

type Contas struct{ ex executor }

func (c Contas) Saldo(ctx context.Context, dono string) (int, error) {
	var saldo int
	err := c.ex.QueryRowContext(ctx, `SELECT saldo FROM contas WHERE dono = $1`, dono).Scan(&saldo)
	if errors.Is(err, sql.ErrNoRows) {
		return 0, ErrNaoExiste // sql.ErrNoRows não sai daqui
	}
	return saldo, err
}

// Mover soma valor ao saldo; negativo retira.
func (c Contas) Mover(ctx context.Context, dono string, valor int) error {
	r, err := c.ex.ExecContext(ctx,
		`UPDATE contas SET saldo = saldo + $2 WHERE dono = $1 AND saldo + $2 >= 0`, dono, valor)
	if err != nil {
		return fmt.Errorf("mover saldo de %s: %w", dono, err)
	}
	if n, _ := r.RowsAffected(); n == 0 {
		if _, err := c.Saldo(ctx, dono); err != nil {
			return err
		}
		return ErrSaldo
	}
	return nil
}

type Extrato struct{ ex executor }

func (e Extrato) Anotar(ctx context.Context, texto string) error {
	_, err := e.ex.ExecContext(ctx, `INSERT INTO extrato (texto) VALUES ($1)`, texto)
	return err
}
```

Dois cuidados que fazem diferença:

- **Traduza os erros.** Se o `sql.ErrNoRows` escapa, quem chama passa a depender do `database/sql`.
- **O nome é do negócio.** `Mover`, e não `UpdateSaldoByDono`.

## A transação que envolve dois

Uma transferência mexe em duas contas e no extrato. Tudo junto, ou nada. Mas, se a transação aparece no serviço, o SQL vazou. A saída é uma função que **abre a transação e entrega os repositórios** já ligados nela:

```go tx.go
package main

import (
	"context"
	"database/sql"
)

// Repos junta os repositórios de um mesmo trabalho.
type Repos struct {
	Contas  Contas
	Extrato Extrato
}

type Banco struct{ db *sql.DB }

// Juntos roda f numa transação. Se f devolver erro, nada fica.
func (b Banco) Juntos(ctx context.Context, f func(Repos) error) error {
	tx, err := b.db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err := f(Repos{Contas{tx}, Extrato{tx}}); err != nil {
		return err
	}
	return tx.Commit()
}
```

```go main.go
package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/jackc/pgx/v5/stdlib"
)

func transferir(ctx context.Context, b Banco, de, para string, valor int) error {
	return b.Juntos(ctx, func(r Repos) error {
		if err := r.Extrato.Anotar(ctx, fmt.Sprintf("%s -> %s: %d", de, para, valor)); err != nil {
			return err
		}
		if err := r.Contas.Mover(ctx, para, valor); err != nil {
			return err
		}
		return r.Contas.Mover(ctx, de, -valor) // falhou aqui? desfaz tudo
	})
}

func main() {
	ctx := context.Background()
	db, err := sql.Open("pgx", os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	if _, err := db.ExecContext(ctx, `
		DROP TABLE IF EXISTS contas, extrato;
		CREATE TABLE contas (dono text PRIMARY KEY, saldo integer NOT NULL);
		CREATE TABLE extrato (id integer GENERATED ALWAYS AS IDENTITY, texto text NOT NULL);
		INSERT INTO contas VALUES ('ana', 100), ('bia', 0)`); err != nil {
		log.Fatal(err)
	}
	b := Banco{db}
	fmt.Println(transferir(ctx, b, "ana", "bia", 70))
	fmt.Println(transferir(ctx, b, "ana", "bia", 70)) // só restam 30

	ana, _ := Contas{db}.Saldo(ctx, "ana")
	bia, _ := Contas{db}.Saldo(ctx, "bia")
	var linhas int
	db.QueryRowContext(ctx, `SELECT count(*) FROM extrato`).Scan(&linhas)
	fmt.Println("ana", ana, "bia", bia, "extrato", linhas)
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
<nil>
saldo insuficiente
ana 30 bia 70 extrato 1
```

A segunda tentativa já tinha anotado o extrato **e** creditado a Bia quando a Ana ficou sem saldo. Nada disso sobrou. O `Contas{db}` e o `Contas{tx}` são o **mesmo código**, com um executor diferente.

## Que métodos criar

| Bom | Ruim | Por quê |
| --- | --- | --- |
| `PedidosAtrasados(ctx, dias)` | `Find(filtro map[string]any)` | O segundo é SQL disfarçado, sem conferência |
| `Mover(ctx, dono, valor)` | `Buscar`, somar no Go, `Salvar` | Entre um e outro, alguém pode ter mudado o saldo |
| Só o que alguém usa | Os cinco do CRUD, sempre | Método sem uso também precisa de teste |

## Preciso de um repositório?

- **Sim**, quando a mesma consulta aparece em vários lugares ou há regra de negócio para testar sem banco.
- **Talvez não**, num relatório: uma consulta de quarenta linhas, usada numa tela só, pode morar perto da tela.
- O código gerado pelo [sqlc](/conceitos/sql-sqlc-ou-orm-no-go) já é quase um repositório. Às vezes basta dar a ele um nome bom.

> [!sim] Teste-o com banco de verdade
>
> O valor dele está no SQL. Um [teste com PostgreSQL](/conceitos/testes-com-banco-no-go) vale por dez com dublê. O dublê do repositório serve para testar **quem o usa**.

> [!nao] Repositorio[T] para todas as tabelas
>
> Os [generics](/conceitos/funcoes-genericas-no-go) deixam escrever um só, com `Buscar`, `Salvar` e `Apagar`. Aí todo mundo pode apagar um pagamento, porque o método veio de brinde.

> [!atencao] Atenção à ordem das travas
>
> Duas transferências ao mesmo tempo, Ana→Bia e Bia→Ana, travam as linhas em ordens opostas, e o banco encerra uma por [deadlock](/conceitos/deadlock-no-go). Mexa sempre primeiro na conta que vem antes em ordem alfabética.
