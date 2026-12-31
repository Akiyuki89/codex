> [!definicao]
>
> O **driver oficial para Rust** é o pacote `mongodb`. Ele usa o **Tokio** para o código assíncrono e o **Serde** para transformar structs em fichas.

> [!analogia] Carteiro que exige assinatura
>
> Se não há ninguém em casa, ele não larga o pacote na porta. Ele **para e pergunta**: "e se não tiver ninguém?". O compilador do Rust faz isso com a ficha que talvez não exista.

```animacao
carteiro-exigente-mongodb
```

## Instalar

```toml Cargo.toml
[dependencies]
mongodb = "3.11"
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
serde = { version = "1", features = ["derive"] }
futures = "0.3"
```

## Usar

```rust src/main.rs
use futures::TryStreamExt;
use mongodb::{Client, bson::doc};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct Livro {
    titulo: String,
    paginas: i32,
    #[serde(default)]
    lido: bool,
}

#[tokio::main]
async fn main() -> mongodb::error::Result<()> {
    let uri = std::env::var("MONGODB_URI").expect("defina MONGODB_URI");
    let cliente = Client::with_uri_str(uri).await?;
    let livros = cliente.default_database().unwrap().collection::<Livro>("livros");

    livros.insert_many([
        Livro { titulo: "O Mar".into(), paginas: 180, lido: false },
        Livro { titulo: "A Ilha".into(), paginas: 320, lido: true },
    ]).await?;

    let mudou = livros
        .update_one(doc! { "titulo": "O Mar" }, doc! { "$set": { "lido": true } })
        .await?;
    println!("mudou: {}", mudou.modified_count);

    let mut cursor = livros.find(doc! { "lido": true }).sort(doc! { "titulo": 1 }).await?;
    while let Some(livro) = cursor.try_next().await? {
        println!("{} tem {} páginas", livro.titulo, livro.paginas);
    }

    match livros.find_one(doc! { "titulo": "Nenhum" }).await? {
        Some(livro) => println!("achei {}", livro.titulo),
        None => println!("não achei"),
    }
    Ok(())
}
```

```bash
cargo run
```

```text saída
mudou: 1
A Ilha tem 320 páginas
O Mar tem 180 páginas
não achei
```

## Ler o código

- `collection::<Livro>` diz o tipo. O Serde converte na ida e na volta.
- `doc! { ... }` monta um filtro com a cara do mongosh.
- O `?` no fim repassa o erro para quem chamou.
- `.sort(...)` vem **antes** do `.await`: as opções se encadeiam, e só o `await` dispara a busca.
- `try_next` lê uma ficha por vez, sem carregar tudo.

## Fichas que mudam de formato

| No banco | Na struct |
| --- | --- |
| O campo pode faltar | `Option<String>` |
| O campo pode faltar e tem um padrão | `#[serde(default)]` |
| O nome é outro | `#[serde(rename = "_id")]` |
| Um inteiro que virou `double` | Erro ao ler, a menos que você trate |

O último é comum: quem grava pelo mongosh guarda números quebrados, e o Rust espera `i32`. A leitura falha com uma mensagem sobre o tipo.

## Um cliente para todos

O `Client` já é preparado para ser dividido: `cliente.clone()` é barato e usa o **mesmo** pool. Em um servidor com Axum, guarde-o no estado da aplicação.

> [!nao] `find` sem consumir o cursor
>
> O cursor só busca quando você pede. Criar e não ler não dá erro, e o compilador só avisa. Se nada aparece, confira se há um `try_next`, ou um `try_collect::<Vec<_>>().await?`.

> [!atencao] Sem Tokio
>
> O driver tem uma versão que espera, sem `async`, em `mongodb::sync`, ligada com a opção `sync` no `Cargo.toml`. Serve para ferramentas de terminal.
