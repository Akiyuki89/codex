> [!definicao]
>
> O **pgx** é a biblioteca mais usada para falar com o **PostgreSQL** em Go. Funciona por baixo do [`database/sql`](/conceitos/database-sql-no-go), e tem também uma interface própria, mais rica, com o **`pgxpool`**.

> [!analogia] O guia que nasceu na cidade
>
> Um guia que conhece **qualquer** cidade leva você aos pontos do mapa. O que **nasceu ali** sabe do atalho pelo mercado, fala a gíria e conhece o porteiro do museu. Se a viagem é só para essa cidade, contrate o segundo.

```animacao
guia-da-cidade-go
```

## Conectar

```go banco.go
package main

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

func abrir(ctx context.Context, endereco string) (*pgxpool.Pool, error) {
	cfg, err := pgxpool.ParseConfig(endereco) // postgres://usuario:senha@host:5432/banco
	if err != nil {
		return nil, fmt.Errorf("endereço do banco: %w", err)
	}
	cfg.MaxConns = 10
	cfg.MaxConnIdleTime = 5 * time.Minute

	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, err
	}
	ctx, cancelar := context.WithTimeout(ctx, 3*time.Second)
	defer cancelar()
	if err := pool.Ping(ctx); err != nil { // conecta de verdade
		pool.Close()
		return nil, fmt.Errorf("banco fora do ar: %w", err)
	}
	return pool, nil
}
```

O padrão de `MaxConns` é o número de processadores, com mínimo de 4. Num servidor com 64 núcleos e dez cópias, são 640 conexões. Escolha o seu número, com a conta de [pool de conexões](/conceitos/pool-de-conexoes-no-postgresql).

## Carregar com COPY e ler structs

```go main.go
package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
)

type Peca struct {
	ID    int
	Nome  string
	Preco int `db:"centavos"` // quando o nome da coluna é outro
}

func main() {
	ctx := context.Background()
	pool, err := abrir(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		log.Fatal(err)
	}
	defer pool.Close()

	if _, err := pool.Exec(ctx, `
		DROP TABLE IF EXISTS pecas;
		CREATE TABLE pecas (
			id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
			nome     text NOT NULL UNIQUE,
			centavos integer NOT NULL
		)`); err != nil {
		log.Fatal(err)
	}

	novas := []Peca{{Nome: "cola", Preco: 1290}, {Nome: "fita", Preco: 800}, {Nome: "serra", Preco: 8000}}
	n, err := pool.CopyFrom(ctx, pgx.Identifier{"pecas"}, []string{"nome", "centavos"},
		pgx.CopyFromSlice(len(novas), func(i int) ([]any, error) {
			return []any{novas[i].Nome, novas[i].Preco}, nil
		}))
	fmt.Println("copiadas:", n, err)

	linhas, _ := pool.Query(ctx, `SELECT id, nome, centavos FROM pecas WHERE centavos > $1 ORDER BY nome`, 1000)
	caras, err := pgx.CollectRows(linhas, pgx.RowToStructByName[Peca]) // fecha e confere tudo
	fmt.Println(caras, err)

	fmt.Println("aumento:", aumentar(ctx, pool, map[string]int{"cola": 1500, "fita": 900}))

	linhas, _ = pool.Query(ctx, `SELECT id, nome, centavos FROM pecas WHERE nome = $1`, "martelo")
	_, err = pgx.CollectExactlyOneRow(linhas, pgx.RowToStructByName[Peca])
	fmt.Println("não achei:", errors.Is(err, pgx.ErrNoRows))

	_, err = pool.Exec(ctx, `INSERT INTO pecas (nome, centavos) VALUES ($1, $2)`, "cola", 1)
	if e, ok := errors.AsType[*pgconn.PgError](err); ok {
		fmt.Println(e.Code, e.ConstraintName)
	}
}
```

- O erro do `Query` pode ser ignorado **só** porque o `CollectRows` o repassa. A documentação do pgx garante isso.
- O `RowToStructByName` liga coluna e campo pelo nome, sem diferenciar maiúsculas. Sobrou coluna ou campo? Ele reclama.
- O **código** `23505` é “valor repetido numa coluna única”. Traduza-o para o seu [erro de negócio](/conceitos/erros-em-apis-no-go), e responda 409.

| Código | Quer dizer |
| --- | --- |
| `23505` | Repetido em coluna única |
| `23503` | A chave estrangeira aponta para algo que não existe |
| `40001` | Conflito entre transações: tente de novo |
| `57014` | Consulta cancelada, por exemplo pelo prazo do context |

## Transação e lote, e o resultado

```go lote.go
package main

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// aumentar muda vários preços numa transação e numa só viagem.
func aumentar(ctx context.Context, pool *pgxpool.Pool, precos map[string]int) error {
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error { // Commit ou Rollback por conta dele
		var lote pgx.Batch
		for nome, p := range precos {
			lote.Queue(`UPDATE pecas SET centavos = $2 WHERE nome = $1`, nome, p)
		}
		return tx.SendBatch(ctx, &lote).Close() // todos os comandos, uma ida e volta
	})
}
```

O `BeginFunc` faz sozinho o [cuidado da transação](/conceitos/transacoes-no-go): a função devolveu erro, ele desfaz.

```bash
go mod tidy 2> /dev/null
go run .
```

```text
copiadas: 3 <nil>
[{1 cola 1290} {3 serra 8000}] <nil>
aumento: <nil>
não achei: true
23505 pecas_nome_key
```

## pgx ou database/sql?

| | `database/sql` com o driver pgx | pgx direto |
| --- | --- | --- |
| Trocar de banco um dia | Muda o driver e o SQL | Reescreve essa camada |
| Bibliotecas que pedem `*sql.DB` | Funcionam | `stdlib.OpenDBFromPool` faz a ponte |
| `COPY`, lote, `LISTEN`, arrays, tipos do PostgreSQL | Com voltas | Direto |
| O [sqlc](/conceitos/sql-sqlc-ou-orm-no-go) gera para ele | Sim | Sim |

> [!sim] Avisos sem ficar perguntando
>
> O PostgreSQL avisa programas conectados: `LISTEN pedidos` de um lado, `NOTIFY pedidos` do outro, e `WaitForNotification` no pgx. Use uma conexão à parte, aberta com `pgx.Connect`, porque ela fica presa esperando. Quem estiver desconectado na hora perde o aviso.

> [!sim] Prazo também do lado do banco
>
> O context cancela a consulta quando o cliente desiste. Como segunda rede, ponha `statement_timeout=5000` no endereço de conexão: nenhuma consulta passa de cinco segundos.

> [!nao] Juntar um texto ao SQL
>
> `"... WHERE nome = '" + nome + "'"` abre a porta para qualquer comando. No pgx, os valores vão em `$1`, `$2`, fora do texto. Nome de tabela ou coluna que vem de fora passa por `pgx.Identifier{nome}.Sanitize()`.

> [!atencao] PgBouncer no meio do caminho
>
> O pgx prepara os comandos e os guarda na conexão. Com um PgBouncer que troca de conexão a cada transação, em versões antigas ou sem ajuste, aparece `prepared statement does not exist`. Ponha `default_query_exec_mode=exec` no endereço, e ele para de guardar.
