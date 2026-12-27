> [!definicao]
>
> Uma **migração** é um arquivo que descreve **uma mudança** na estrutura do banco. Os arquivos têm número, rodam em ordem, e o banco anota quais já passaram.

> [!analogia] O diário da reforma
>
> “Dia 1: levantei a parede. Dia 2: pus a porta.” Quem quer uma casa **igual** segue o diário, do começo. E ninguém apaga o dia 1 porque se arrependeu: escreve no dia 9 “derrubei a parede”. O diário só cresce.

```animacao
diario-da-reforma-go
```

## Os arquivos

O **goose** é uma das ferramentas mais usadas. Um arquivo tem a ida e a volta:

```sql migracoes/00001_pecas.sql
-- +goose Up
CREATE TABLE pecas (
    id   INTEGER PRIMARY KEY,
    nome TEXT NOT NULL
);

-- +goose Down
DROP TABLE pecas;
```

```sql migracoes/00002_preco.sql
-- +goose Up
ALTER TABLE pecas ADD COLUMN preco INTEGER NOT NULL DEFAULT 0;

-- +goose Down
ALTER TABLE pecas DROP COLUMN preco;
```

## Levar tudo no executável

Com o [embed](/conceitos/embed-no-go), as migrações vão dentro do programa, e ele mesmo as aplica:

```go main.go
package main

import (
	"context"
	"database/sql"
	"embed"
	"fmt"
	"io/fs"
	"log"

	"github.com/pressly/goose/v3"
	_ "modernc.org/sqlite"
)

//go:embed migracoes/*.sql
var arquivos embed.FS

func migrar(ctx context.Context, db *sql.DB) error {
	pasta, err := fs.Sub(arquivos, "migracoes")
	if err != nil {
		return err
	}
	m, err := goose.NewProvider(goose.DialectSQLite3, db, pasta)
	if err != nil {
		return fmt.Errorf("ler migrações: %w", err)
	}
	feitas, err := m.Up(ctx)
	if err != nil {
		return fmt.Errorf("migrar: %w", err)
	}
	fmt.Println("aplicadas agora:", len(feitas))
	return nil
}

func main() {
	db, err := sql.Open("sqlite", "file:loja.db")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	if err := migrar(context.Background(), db); err != nil {
		log.Fatal(err)
	}
	var colunas int
	db.QueryRow(`SELECT count(*) FROM pragma_table_info('pecas')`).Scan(&colunas)
	fmt.Println("colunas em pecas:", colunas)
}
```

```bash
go mod tidy 2> /dev/null
go run .
go run .
```

```text
aplicadas agora: 2
colunas em pecas: 3
aplicadas agora: 0
colunas em pecas: 3
```

Na segunda vez, não havia nada a fazer. O goose olhou a tabela de controle, viu o número 2 e parou.

## Na partida ou à parte?

| Jeito | Bom para | Cuidado |
| --- | --- | --- |
| O próprio serviço migra ao subir | Projeto pequeno, uma cópia só | Várias cópias subindo juntas podem disputar |
| Um passo separado antes da publicação | Várias cópias, times maiores | Precisa entrar na esteira |

Um arranjo comum: o mesmo executável com o subcomando `loja migrar`, chamado uma vez antes de trocar as cópias.

## Mudar sem derrubar

Durante a publicação, o código **velho** e o **novo** usam o banco ao mesmo tempo. Renomear uma coluna de uma vez quebra o velho. Faça em passos:

**Trocar o nome de uma coluna**

```fluxo
Criar a coluna nova, aceitando vazio
Publicar o código que escreve nas duas
Copiar os dados antigos
Publicar o código que lê da nova
Apagar a coluna velha, dias depois
```

> [!nao] Editar uma migração que já rodou
>
> No seu computador funciona, porque você recriou o banco. No de produção, ela já está marcada como feita, e a mudança **nunca** chega. Escreva outra.

> [!atencao] A volta raramente é usada
>
> O `Down` ajuda no desenvolvimento. Em produção, apagar uma coluna leva os dados junto. Quando algo dá errado, o costume é **seguir em frente**: uma migração nova que conserta.
