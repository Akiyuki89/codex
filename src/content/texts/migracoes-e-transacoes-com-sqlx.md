> [!definicao]
>
> Uma **migração** é um arquivo SQL numerado que muda a estrutura do banco. Uma **[transação](/conceitos/transacoes)** é um grupo de comandos que vale **inteiro ou nada**. O sqlx cuida das duas.

> [!analogia] O álbum de receitas e a massa do bolo
>
> As migrações são o **caderno da família**: cada receita entra na próxima página, com data, e ninguém rasga as antigas. A transação é a **massa**: se faltar ovo no meio, você joga tudo fora. Ninguém serve meio bolo.

```animacao
caderno-e-massa-rust
```

## Os arquivos

```arvore
estoque
├── Cargo.toml
├── migrations
│   ├── 0001_criar_contas.sql
│   └── 0002_saldo_positivo.sql
└── src
    └── main.rs
```


```sql migrations/0001_criar_contas.sql
CREATE TABLE contas (
    id INTEGER PRIMARY KEY,
    dono TEXT NOT NULL,
    saldo INTEGER NOT NULL CHECK (saldo >= 0)
);
```

```sql migrations/0002_saldo_positivo.sql
INSERT INTO contas (dono, saldo) VALUES ('Ana', 100), ('Bia', 0);
```

## Aplicar e transferir

```rust src/main.rs
use sqlx::{SqlitePool, sqlite::SqlitePoolOptions};

async fn transferir(banco: &SqlitePool, de: i64, para: i64, valor: i64) -> sqlx::Result<()> {
    let mut tx = banco.begin().await?;

    sqlx::query("UPDATE contas SET saldo = saldo + $1 WHERE id = $2")
        .bind(valor)
        .bind(para)
        .execute(&mut *tx)
        .await?;
    sqlx::query("UPDATE contas SET saldo = saldo - $1 WHERE id = $2")
        .bind(valor)
        .bind(de)
        .execute(&mut *tx)
        .await?; // falhou? sai aqui, e tudo é desfeito

    tx.commit().await
}

async fn saldos(banco: &SqlitePool) -> sqlx::Result<Vec<(String, i64)>> {
    sqlx::query_as("SELECT dono, saldo FROM contas ORDER BY id")
        .fetch_all(banco)
        .await
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let banco = SqlitePoolOptions::new()
        .max_connections(1)
        .connect("sqlite::memory:")
        .await?;
    sqlx::migrate!().run(&banco).await?; // lê a pasta migrations

    transferir(&banco, 1, 2, 30).await?;
    println!("{:?}", saldos(&banco).await?);

    let erro = transferir(&banco, 1, 2, 500).await.unwrap_err();
    println!("recusada: {erro}");
    println!("{:?}", saldos(&banco).await?);
    Ok(())
}
```

```bash
cargo run -q
```

```text
[("Ana", 70), ("Bia", 30)]
recusada: error returned from database: (code: 275) CHECK constraint failed: saldo >= 0
[("Ana", 70), ("Bia", 30)]
```

Na segunda transferência, a Bia **chegou a receber** os 500. O débito da Ana falhou, por causa do `CHECK`, e o crédito foi desfeito junto.

## O drop desfaz

Você não escreveu `rollback`. Quando a variável `tx` some sem `commit`, o [Drop](/conceitos/drop-em-rust) dela marca a transação para ser desfeita. Vale para o `?`, para um `return` e para um panic. Esquecer o `commit` também desfaz, e essa é a causa mais comum de “gravei, e não aparece nada”.

O `&mut *tx` parece estranho. Leia como “use a conexão que está **dentro** da transação”. Se você passar `&banco` ali, o comando vai por **outra** conexão, fora do grupo.

## Trabalhar com migrações

```bash
cargo install sqlx-cli --no-default-features --features rustls,postgres
sqlx migrate add criar_pedidos
sqlx migrate run
sqlx migrate info
```

`migrate!()` embute os arquivos no executável: o programa novo leva a sua própria mudança. O sqlx anota o que já aplicou numa tabela chamada `_sqlx_migrations`.

> [!nao] Editar uma migração já aplicada
>
> O sqlx guarda uma impressão digital de cada arquivo. Mudou um byte, ele recusa: *migration was previously applied but has been modified*. Escreva **outra** migração.

> [!atencao] Compilou, e a migração não entrou
>
> O `migrate!` lê a pasta na compilação. Se você só acrescentou um `.sql`, o Cargo pode achar que nada mudou. `sqlx migrate build-script` cria um `build.rs` que resolve isso.
