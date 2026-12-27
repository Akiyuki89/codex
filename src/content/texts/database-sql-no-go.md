> [!definicao]
>
> O pacote **`database/sql`** é o jeito padrão de falar com bancos SQL em Go. Ele define as funções. Um **driver**, de cada banco, faz a tradução. O valor **`*sql.DB`** guarda e reaproveita um conjunto de conexões.

> [!analogia] O ponto de táxi
>
> Você não compra um carro para cada corrida. Vai ao **ponto**: se há táxi livre, sai na hora; se todos estão na rua, espera um voltar. O `sql.DB` é o ponto. E o número de vagas do ponto é você quem decide.

```animacao
ponto-de-taxi-go
```

## Conectar

Esta trilha usa o **SQLite**, um banco que cabe num arquivo e dispensa servidor. Assim, você roda os exemplos agora mesmo:

```go main.go
package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"time"

	_ "modernc.org/sqlite" // o driver se registra sozinho
)

func abrir(ctx context.Context, endereco string) (*sql.DB, error) {
	db, err := sql.Open("sqlite", endereco)
	if err != nil {
		return nil, fmt.Errorf("configurar banco: %w", err)
	}
	db.SetMaxOpenConns(10)
	db.SetMaxIdleConns(10)
	db.SetConnMaxLifetime(30 * time.Minute)

	ctx, cancelar := context.WithTimeout(ctx, 3*time.Second)
	defer cancelar()
	if err := db.PingContext(ctx); err != nil { // aqui, sim, conecta
		db.Close()
		return nil, fmt.Errorf("conectar ao banco: %w", err)
	}
	return db, nil
}

func main() {
	db, err := abrir(context.Background(), "file:/tmp/loja.db")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	fmt.Println("no ar, máximo de", db.Stats().MaxOpenConnections, "conexões")
}
```

```text
no ar, máximo de 10 conexões
```

O **`_`** antes do import quer dizer: “importe só pelo efeito”. O driver se apresenta ao `database/sql`, e você não chama nada dele direto.

## Trocar de banco

| Banco | Import | Nome no `sql.Open` | Marcador |
| --- | --- | --- | --- |
| PostgreSQL | `github.com/jackc/pgx/v5/stdlib` | `pgx` | `$1`, `$2` |
| MySQL | `github.com/go-sql-driver/mysql` | `mysql` | `?` |
| SQLite | `modernc.org/sqlite` | `sqlite` | `?` |

Para PostgreSQL, um exemplo de endereço é `postgres://loja:senha@localhost:5432/loja`. Ele vem da [configuração](/conceitos/configuracao-no-go), nunca escrito no código.

## O que o sql.DB faz por você

**Cada consulta**

```fluxo
Pega uma conexão livre do conjunto
Se não há, abre outra, até o máximo
Se já está no máximo, espera
Usa a conexão e devolve
```

Ele aceita várias goroutines ao mesmo tempo. Crie **um só** na partida do programa e passe adiante. Abrir um por pedido joga fora todo o reaproveitamento.

## Quantas conexões?

| Ajuste | Padrão | Cuidado |
| --- | --- | --- |
| `SetMaxOpenConns` | **Sem limite** | Um pico pode abrir centenas e derrubar o banco |
| `SetMaxIdleConns` | 2 | Baixo demais: abre e fecha o tempo todo |
| `SetConnMaxLifetime` | Para sempre | Conexões velhas seguram um servidor que já saiu |

Faça a conta com todas as cópias do serviço: 10 conexões × 8 cópias = 80 no banco. Veja como dimensionar em [pool de conexões](/conceitos/pool-de-conexoes-no-postgresql).

> [!nao] Achar que sql.Open conectou
>
> Ele só confere o nome do driver e guarda o endereço. Senha errada aparece na **primeira consulta**, quando já há cliente esperando. O `PingContext` na partida antecipa a notícia.

> [!atencao] No PostgreSQL, há dois caminhos
>
> O **pgx** funciona por baixo do `database/sql` e também tem a sua própria interface, com o `pgxpool`. A própria dá acesso a recursos do PostgreSQL, como carga em massa com `COPY` e avisos com `LISTEN`. Se o projeto só vai usar PostgreSQL, vale começar por ela: veja [pgx](/conceitos/pgx-no-go).
