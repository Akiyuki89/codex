> [!definicao]
>
> **sqlx** é uma crate para falar com bancos de dados. Você escreve **SQL**, e ela manda os valores com segurança e transforma cada linha numa struct. Não é um ORM: não esconde o SQL.

> [!analogia] O garçom que conhece a cozinha
>
> Você faz o pedido **com as suas palavras**, e ele leva sem mudar nada. Mas, se você pedir um prato que não existe no cardápio, ele avisa **na hora**, antes de ir até a cozinha. É o que a macro `query!` faz.

```animacao
garcom-que-conhece-a-cozinha-rust
```

## Conectar e consultar

Os exemplos usam o SQLite em memória, para você rodar sem instalar nada.

```toml Cargo.toml
[dependencies]
sqlx = { version = "0.9", features = ["runtime-tokio", "sqlite"] }
tokio = { version = "1", features = ["full"] }
```

```rust src/main.rs
use sqlx::{FromRow, sqlite::SqlitePoolOptions};

#[derive(Debug, FromRow)]
struct Livro {
    id: i64,
    titulo: String,
    ano: Option<i64>, // a coluna aceita NULL
}

#[tokio::main]
async fn main() -> sqlx::Result<()> {
    // em memória, cada conexão teria o próprio banco: por isso, uma só
    let banco = SqlitePoolOptions::new()
        .max_connections(1)
        .connect("sqlite::memory:")
        .await?;

    sqlx::query("CREATE TABLE livros (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL, ano INTEGER)")
        .execute(&banco)
        .await?;

    for (titulo, ano) in [("Helena", Some(1876)), ("Rascunho", None)] {
        let r = sqlx::query("INSERT INTO livros (titulo, ano) VALUES ($1, $2)")
            .bind(titulo)
            .bind(ano)
            .execute(&banco)
            .await?;
        println!("gravou {} linha", r.rows_affected());
    }

    let livros: Vec<Livro> = sqlx::query_as("SELECT id, titulo, ano FROM livros ORDER BY id")
        .fetch_all(&banco)
        .await?;
    for l in &livros {
        println!("{} {} {:?}", l.id, l.titulo, l.ano);
    }
    Ok(())
}
```

```text
gravou 1 linha
gravou 1 linha
1 Helena Some(1876)
2 Rascunho None
```

Para o PostgreSQL, troque a feature por `postgres` e `tls-rustls`, e o tipo por `PgPool::connect("postgres://…")`.

## Buscar o quê

| Método | Entrega |
| --- | --- |
| `fetch_all` | Todas, num `Vec` |
| `fetch_optional` | `Option`: uma ou nenhuma |
| `fetch_one` | Uma; se não houver, erro `RowNotFound` |
| `fetch` | Um [stream](/conceitos/streams-em-rust), linha por linha |
| `query_scalar` | Um valor só, como um `COUNT` |

## Nunca cole valores no SQL

`$1` e `$2` são lugares marcados. O banco recebe o texto do comando e os valores **por caminhos separados**. Um nome como `'; DROP TABLE livros; --` vira só um título esquisito.

Desde a versão 0.9, o sqlx dificulta o erro: `query` só aceita texto **fixo do código**. Montar com `format!` não compila:

```rust src/main.rs
fn main() {
    let nome = "Helena";
    let sql = format!("SELECT * FROM livros WHERE titulo = '{nome}'");
    let _ = sqlx::query::<sqlx::Sqlite>(&sql);
}
```

```text
error[E0277]: dynamic SQL strings should be audited for possible injections
   --> src/main.rs:4:41
    |
  4 |     let _ = sqlx::query::<sqlx::Sqlite>(&sql);
    |             --------------------------- ^^^^ dynamic SQL string
    |             |
    |             required by a bound introduced by this call
    |
    = help: the trait `SqlSafeStr` is not implemented for `&std::string::String`
    = note: prefer literal SQL strings with bind parameters or `QueryBuilder` to add dynamic data to a query.
```

Para SQL montado de propósito, com partes que você controla, há o `QueryBuilder`.

## Conferir na compilação

A macro `query!` conversa com um banco de verdade **enquanto compila**. Ela confere tabelas, colunas e tipos:


```rust src/main.rs
use sqlx::SqlitePool;

#[tokio::main]
async fn main() -> sqlx::Result<()> {
    let banco = SqlitePool::connect("sqlite:livros.db").await?;
    let l = sqlx::query!("SELECT titulo, anoo FROM livros WHERE id = $1", 1)
        .fetch_one(&banco)
        .await?;
    println!("{}", l.titulo);
    Ok(())
}
```


```bash
export DATABASE_URL=sqlite:livros.db
cargo build -q
```

```text
error: error returned from database: (code: 1) no such column: anoo
 --> src/main.rs:6:13
  |
6 |     let l = sqlx::query!("SELECT titulo, anoo FROM livros WHERE id = $1", 1)
  |             ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
```


```text
Helena
```

Um erro de digitação numa coluna, pego antes de rodar. Corrigido, o programa mostra o título. Para compilar sem banco, como no servidor de integração, `cargo sqlx prepare` grava as respostas na pasta `.sqlx`, e você a guarda no Git.

## E os ORMs

**Diesel** confere consultas escritas em Rust. **SeaORM** trabalha com entidades e fica em cima do sqlx. Comece com SQL: serve para entender qualquer um dos dois.

> [!atencao] O pool é o State
>
> `SqlitePool` e `PgPool` já são `Arc` por dentro. Passe direto para o `with_state` do [axum](/conceitos/extratores-do-axum), sem embrulhar. E ajuste `max_connections`: o padrão é 10, e o banco tem o limite dele.
