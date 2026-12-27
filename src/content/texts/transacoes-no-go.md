> [!definicao]
>
> Uma **transação** junta vários comandos num pacote só. Com **`Commit`**, todos passam a valer. Com **`Rollback`**, é como se nenhum tivesse acontecido.

> [!analogia] A troca de figurinhas
>
> Você dá a sua rara e recebe a do amigo. Os dois soltam **ao mesmo tempo**. Se um dos dois desiste no meio, cada um fica com a sua. Ninguém aceita o meio-termo em que você já entregou e ainda não recebeu.

```animacao
troca-de-figurinhas-go
```

## A função que faz certo

```go transferir.go
package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
)

var ErrSaldo = errors.New("saldo insuficiente")

func transferir(ctx context.Context, db *sql.DB, de, para string, valor int64) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return fmt.Errorf("abrir transação: %w", err)
	}
	defer tx.Rollback() // depois do Commit, não faz nada

	r, err := tx.ExecContext(ctx,
		`UPDATE contas SET saldo = saldo - ? WHERE dono = ? AND saldo >= ?`, valor, de, valor)
	if err != nil {
		return fmt.Errorf("debitar %s: %w", de, err)
	}
	if n, err := r.RowsAffected(); err != nil {
		return err
	} else if n == 0 {
		return ErrSaldo
	}

	r, err = tx.ExecContext(ctx,
		`UPDATE contas SET saldo = saldo + ? WHERE dono = ?`, valor, para)
	if err != nil {
		return fmt.Errorf("creditar %s: %w", para, err)
	}
	if n, err := r.RowsAffected(); err != nil {
		return err
	} else if n == 0 {
		return fmt.Errorf("conta %q não existe", para)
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

	_ "modernc.org/sqlite"
)

func main() {
	ctx := context.Background()
	db, err := sql.Open("sqlite", ":memory:")
	if err != nil {
		log.Fatal(err)
	}
	db.SetMaxOpenConns(1)
	defer db.Close()

	if _, err := db.Exec(`
		CREATE TABLE contas (dono TEXT PRIMARY KEY, saldo INTEGER NOT NULL);
		INSERT INTO contas VALUES ('ana', 100), ('bia', 0);`); err != nil {
		log.Fatal(err)
	}

	fmt.Println(transferir(ctx, db, "ana", "bia", 30))
	fmt.Println(transferir(ctx, db, "ana", "bia", 999))
	fmt.Println(transferir(ctx, db, "ana", "fantasma", 10))

	var ana, bia int64
	db.QueryRow(`SELECT (SELECT saldo FROM contas WHERE dono='ana'),
	                    (SELECT saldo FROM contas WHERE dono='bia')`).Scan(&ana, &bia)
	fmt.Println("ana", ana, "bia", bia)
}
```

```bash
go mod tidy 2> /dev/null
go run .
```

```text
<nil>
saldo insuficiente
conta "fantasma" não existe
ana 70 bia 30
```

A terceira já tinha **tirado** 10 da Ana quando descobriu que a outra conta não existe. O `Rollback` devolveu.

## O truque do defer

O `defer tx.Rollback()` roda em **toda** saída: erro, `return` no meio, até panic. Se o `Commit` já aconteceu, ele não tem efeito. É uma linha que substitui um `Rollback` em cada `if`.

E devolva o erro do **`Commit`**. É nele que algumas falhas aparecem.

> [!nao] Usar db dentro da transação
>
> `db.Exec` no meio do caminho pega **outra** conexão, fora do pacote. O comando vale mesmo se der `Rollback`. Pior: com o conjunto cheio, ele espera uma conexão que só a sua própria transação pode devolver.

## Uma função para não repetir

```go
func emTransacao(ctx context.Context, db *sql.DB, f func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()

	if err := f(tx); err != nil {
		return err
	}
	return tx.Commit()
}
```

Quem usa só escreve o miolo: `emTransacao(ctx, db, func(tx *sql.Tx) error { … })`.

## O que não pôr dentro

- [ ] Chamada a outra API: ela pode demorar, e não volta atrás.
- [ ] Envio de e-mail: não existe `Rollback` de e-mail.
- [ ] Conta pesada: faça antes, e entre só para gravar.

Para gravar **e** avisar outro sistema com segurança, conheça a [outbox](/conceitos/outbox-e-inbox).

> [!atencao] Repetir a transação inteira
>
> Em bancos com muita disputa, o PostgreSQL pode recusar uma transação com “não consegui pôr em ordem, tente de novo” (código `40001`) ou por deadlock (`40P01`). Não adianta repetir o comando: refaça a função **toda**, desde o `Begin`. Com o `emTransacao`, basta um laço em volta.
