> [!definicao]
>
> **axum** é um framework para criar servidores web e APIs em Rust. Você escreve funções `async`, e um **roteador** (*router*) decide qual delas atende cada endereço.

> [!analogia] A recepção do prédio comercial
>
> Quem chega diz aonde vai: “sala 12, entregar documento”. A **recepcionista** consulta o painel e manda à sala certa. Endereço que não existe recebe um “não temos”. Ela não faz o trabalho das salas. O `Router` é a recepção, e cada função é uma sala.

```animacao
recepcao-do-predio-rust
```

## O projeto

```toml Cargo.toml
[package]
name = "livraria-api"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
tokio = { version = "1", features = ["full"] }
```

```rust src/main.rs
use axum::{Json, Router, http::StatusCode, routing::get};
use serde::Serialize;

#[derive(Serialize)]
struct Livro {
    id: u32,
    titulo: &'static str,
}

async fn inicio() -> &'static str {
    "Livraria no ar"
}

async fn listar() -> Json<Vec<Livro>> {
    Json(vec![
        Livro {
            id: 1,
            titulo: "Helena",
        },
        Livro {
            id: 2,
            titulo: "Iracema",
        },
    ])
}

async fn criar() -> (StatusCode, &'static str) {
    (StatusCode::CREATED, "livro criado")
}

async fn nao_achei() -> (StatusCode, &'static str) {
    (StatusCode::NOT_FOUND, "essa sala não existe")
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new()
        .route("/", get(inicio))
        .route("/livros", get(listar).post(criar))
        .fallback(nao_achei);

    let porta = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(porta, app).await
}
```


Rode com `cargo run` e, em outro terminal, faça os pedidos:

```bash
curl -s localhost:3000/
echo
curl -s localhost:3000/livros
echo
curl -s -X POST -w ' [%{http_code}]\n' localhost:3000/livros
curl -s -w ' [%{http_code}]\n' localhost:3000/cozinha
curl -s -X DELETE -w '[%{http_code}]\n' localhost:3000/livros
```

```text
Livraria no ar
[{"id":1,"titulo":"Helena"},{"id":2,"titulo":"Iracema"}]
livro criado [201]
essa sala não existe [404]
[405]
```


O último pedido usou um método que a rota não aceita. O axum respondeu **405** sozinho.

## O que cada função pode devolver

| Devolve | Resposta |
| --- | --- |
| `&'static str`, `String` | Texto, 200 |
| `Json<T>` | JSON, 200 |
| `StatusCode` | Só o código |
| `(StatusCode, Json<T>)` | O código e o corpo |
| `Html<String>` | Página HTML |
| `Result<T, E>` | Um ou outro, como em [erros no axum](/conceitos/erros-no-axum) |

Por trás está uma [trait](/conceitos/traits-em-rust), a `IntoResponse`. Quem a implementa pode ser resposta.

## Organizar as rotas

Num projeto maior, cada assunto monta o seu `Router`, e a `main` junta:

```rust
use axum::{Router, routing::get};

fn rotas_de_livros() -> Router {
    Router::new()
        .route("/", get(|| async { "todos" }))
        .route("/novos", get(|| async { "novos" }))
}

let app: Router = Router::new().nest("/livros", rotas_de_livros());
```

`nest` põe tudo embaixo de `/livros`. `merge` junta sem prefixo.

## E os outros

**Actix Web** é outra opção madura e popular. O axum ganhou espaço por usar as peças do Tokio e da **Tower**, uma coleção de [middlewares](/conceitos/middlewares-do-axum) que serve a vários projetos.

> [!sim] Comece pequeno
>
> Uma `main.rs` com três rotas é um bom começo. Separe em módulos quando a rolagem incomodar.

> [!atencao] 127.0.0.1 não sai de casa
>
> Esse endereço só aceita pedidos da própria máquina. Dentro de um [contêiner](/conceitos/docker-minimo-para-rust), use `0.0.0.0`, ou ninguém de fora consegue chegar.
