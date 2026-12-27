> [!definicao]
>
> **Inserir em lote** é mandar muitas linhas **de cada vez**, em vez de uma por uma. O dado é o mesmo. Muda o número de **viagens** até o banco, e de gravações no disco.

> [!analogia] A mudança e o carrinho
>
> São duzentas caixas no térreo, e o apartamento é no oitavo. Subir com **uma por vez** são duzentas viagens de elevador. Com um **carrinho** de vinte, são dez. As caixas pesam o mesmo. O que cansava era o elevador. E um carrinho com as duzentas não passa na porta.

```animacao
carrinho-da-mudanca-go
```

## O jeito lento

```go
for _, p := range pecas {
	db.ExecContext(ctx, `INSERT INTO pecas (nome, preco) VALUES (?, ?)`, p.Nome, p.Preco)
}
```

Com o banco a 1 ms de distância, dez mil linhas gastam **dez segundos só de estrada**. E cada insert é uma [transação](/conceitos/transacoes-no-go) própria, que o banco grava no disco antes de responder.

## Uma transação, um comando preparado

```go lote.go
package main

import (
	"context"
	"database/sql"
	"fmt"
)

type Peca struct {
	Nome  string
	Preco int
}

func inserirPreparado(ctx context.Context, db *sql.DB, pecas []Peca) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback() // sem efeito depois do Commit

	cmd, err := tx.PrepareContext(ctx, `INSERT INTO pecas (nome, preco) VALUES (?, ?)`)
	if err != nil {
		return err
	}
	defer cmd.Close()

	for i, p := range pecas {
		if _, err := cmd.ExecContext(ctx, p.Nome, p.Preco); err != nil {
			return fmt.Errorf("linha %d (%s): %w", i+1, p.Nome, err)
		}
	}
	return tx.Commit()
}
```

O banco lê o comando **uma vez** e grava no disco **uma vez**. Ainda há uma viagem por linha, mas o erro diz exatamente **qual** falhou.

## Várias linhas no mesmo INSERT

```go varias.go
package main

import (
	"context"
	"database/sql"
	"fmt"
	"slices"
	"strings"
)

// inserirEmLotes manda até tamanho linhas por comando, tudo numa transação.
func inserirEmLotes(ctx context.Context, db *sql.DB, pecas []Peca, tamanho int) (viagens int, err error) {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	for lote := range slices.Chunk(pecas, tamanho) {
		casas := strings.TrimSuffix(strings.Repeat("(?, ?), ", len(lote)), ", ")
		valores := make([]any, 0, 2*len(lote))
		for _, p := range lote {
			valores = append(valores, p.Nome, p.Preco)
		}
		if _, err := tx.ExecContext(ctx, `INSERT INTO pecas (nome, preco) VALUES `+casas, valores...); err != nil {
			return viagens, fmt.Errorf("lote %d: %w", viagens+1, err)
		}
		viagens++
	}
	return viagens, tx.Commit()
}
```

O texto do comando cresce, mas os **valores** continuam indo como parâmetros. O que se repete é só `(?, ?)`, escrito por você. Nada de dado colado no SQL.

```go main.go
package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"

	_ "modernc.org/sqlite"
)

func main() {
	ctx := context.Background()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	db.SetMaxOpenConns(1)
	db.Exec(`CREATE TABLE pecas (nome TEXT UNIQUE, preco INTEGER)`)

	pecas := make([]Peca, 10_000)
	for i := range pecas {
		pecas[i] = Peca{fmt.Sprint("peça ", i), i}
	}
	viagens, err := inserirEmLotes(ctx, db, pecas, 500)
	fmt.Println("viagens:", viagens, err)

	// uma repetida no meio: nenhuma das duas novas fica
	err = inserirPreparado(ctx, db, []Peca{{"nova", 1}, {"peça 7", 1}, {"outra", 1}})
	fmt.Println(err)

	var n int
	db.QueryRow(`SELECT count(*) FROM pecas`).Scan(&n)
	fmt.Println("no banco:", n)
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
viagens: 20 <nil>
linha 2 (peça 7): constraint failed: UNIQUE constraint failed: pecas.nome (2067)
no banco: 10000
```

Dez mil linhas, vinte viagens.

## Que tamanho de lote

Há um teto: cada banco aceita um número máximo de parâmetros por comando. No PostgreSQL são 65.535. Com 10 colunas, dá uns 6.500 registros por vez. Na prática, algo entre **500 e 5.000 linhas** já apaga o custo da viagem, e lotes maiores ganham pouco.

## Tudo ou nada, ou o que der?

| Situação | Escolha |
| --- | --- |
| As linhas só fazem sentido juntas | Uma transação para tudo |
| Milhões de linhas | Uma transação **por lote**, anotando até onde foi |
| Repetidas são esperadas | `ON CONFLICT DO NOTHING`, ou `DO UPDATE` |
| Algumas linhas podem vir com defeito | Confira **antes** de inserir, e separe as ruins num relatório |

Uma transação com milhões de linhas segura travas e memória do banco por minutos. Lotes menores deixam os outros trabalharem.

> [!sim] No PostgreSQL, há um caminho mais curto
>
> O `COPY` foi feito para isso: um fluxo só, sem montar comando. Pelo [pgx](/conceitos/pgx-no-go), é uma chamada, `CopyFrom`. É a melhor escolha acima de alguns milhares de linhas.

> [!nao] Abrir cem goroutines, cada uma com o seu insert
>
> O banco tem poucas conexões, e todas disputam a mesma tabela. Primeiro use lotes. Se ainda faltar, duas ou quatro goroutines, cada uma com o seu lote.

> [!atencao] Recomeçar sem repetir
>
> Uma carga longa cai no meio. Se cada linha tem uma chave única vinda da origem, e o insert usa `ON CONFLICT DO NOTHING`, basta rodar tudo de novo: o que já entrou é ignorado. Pense nisso antes da primeira queda.
