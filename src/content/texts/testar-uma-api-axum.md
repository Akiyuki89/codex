> [!definicao]
>
> Para testar uma API, não é preciso abrir uma porta. O `Router` é um valor: você entrega um **pedido** a ele e recebe a **resposta**, na mesma função. O método que faz isso é o **`oneshot`**.

> [!analogia] O ensaio na sala
>
> Uma banda não precisa lotar o estádio para saber se a música está certa. Toca **na sala de ensaio**, com os mesmos instrumentos e a mesma partitura. O estádio, com luz e som, é para o último ensaio, e não para todos.

```animacao
ensaio-na-sala-rust
```

## Separe a montagem da main

O segredo é uma função que **monta** o app. A `main` a usa com a porta; o teste, sem:

```toml Cargo.toml
[package]
name = "ensaio"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
tokio = { version = "1", features = ["full"] }

[dev-dependencies]
http-body-util = "0.1"
tower = { version = "0.5", features = ["util"] }
```

```rust src/lib.rs
use axum::{Json, Router, http::StatusCode, routing::post};
use serde::{Deserialize, Serialize};

#[derive(Deserialize)]
struct Pedido {
    centavos: u32,
    cupom: Option<String>,
}

#[derive(Serialize)]
struct Total {
    centavos: u32,
}

async fn calcular(Json(p): Json<Pedido>) -> Result<Json<Total>, StatusCode> {
    let desconto = match p.cupom.as_deref() {
        None => 0,
        Some("LER10") => 10,
        Some(_) => return Err(StatusCode::NOT_FOUND),
    };
    Ok(Json(Total {
        centavos: p.centavos - p.centavos * desconto / 100,
    }))
}

pub fn app() -> Router {
    Router::new().route("/total", post(calcular))
}
```

```rust src/main.rs
#[tokio::main]
async fn main() -> std::io::Result<()> {
    let porta = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    axum::serve(porta, ensaio::app()).await
}
```

## Os testes

```rust tests/total.rs
use axum::{
    body::Body,
    http::{Request, StatusCode, header},
};
use http_body_util::BodyExt;
use serde_json::{Value, json};
use tower::ServiceExt; // traz o oneshot

async fn pedir(corpo: Value) -> (StatusCode, Value) {
    let pedido = Request::post("/total")
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(corpo.to_string()))
        .unwrap();
    let resposta = ensaio::app().oneshot(pedido).await.unwrap();
    let codigo = resposta.status();
    let bytes = resposta.into_body().collect().await.unwrap().to_bytes();
    (
        codigo,
        serde_json::from_slice(&bytes).unwrap_or(Value::Null),
    )
}

#[tokio::test]
async fn sem_cupom_paga_tudo() {
    let (codigo, corpo) = pedir(json!({ "centavos": 5000 })).await;
    assert_eq!(codigo, StatusCode::OK);
    assert_eq!(corpo, json!({ "centavos": 5000 }));
}

#[tokio::test]
async fn cupom_da_dez_por_cento() {
    let (_, corpo) = pedir(json!({ "centavos": 5000, "cupom": "LER10" })).await;
    assert_eq!(corpo["centavos"], 4500);
}

#[tokio::test]
async fn cupom_desconhecido_da_404() {
    let (codigo, _) = pedir(json!({ "centavos": 5000, "cupom": "XYZ" })).await;
    assert_eq!(codigo, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn pedido_sem_valor_e_recusado() {
    let (codigo, _) = pedir(json!({ "cupom": "LER10" })).await;
    assert_eq!(codigo, StatusCode::UNPROCESSABLE_ENTITY);
}
```

```bash
cargo test -q --test total
```

```text
running 4 tests
....
test result: ok. 4 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

A função `pedir` esconde a parte repetida. Cada teste fica com três linhas: o pedido e o que se espera.

## Com banco de dados

O `State` ajuda: em produção, `app(banco)` recebe o pool de verdade; no teste, recebe outro. O [sqlx](/conceitos/sqlx) tem um atalho: `#[sqlx::test]` cria um **banco novo para cada teste**, aplica as migrações e apaga no fim.


```sql migrations/0001_livros.sql
CREATE TABLE livros (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL);
```


```rust tests/banco.rs
async fn quantos(banco: &sqlx::SqlitePool) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM livros")
        .fetch_one(banco)
        .await
        .unwrap()
}

#[sqlx::test]
async fn grava_um(banco: sqlx::SqlitePool) {
    sqlx::query("INSERT INTO livros (titulo) VALUES ('Helena')")
        .execute(&banco)
        .await
        .unwrap();
    assert_eq!(quantos(&banco).await, 1);
}

#[sqlx::test]
async fn comeca_vazio(banco: sqlx::SqlitePool) {
    assert_eq!(quantos(&banco).await, 0);
}
```

```bash
cargo test -q --test banco
```

```text
running 2 tests
..
test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.03s
```

## Quando abrir a porta de verdade

> [!sim] Quase sempre, oneshot
>
> É rápido, e nenhum teste briga por porta. Os middlewares do `Router` rodam também.

> [!sim] Às vezes, um servidor real
>
> Para WebSocket, streaming ou para testar com um [cliente HTTP](/conceitos/cliente-http-em-rust). Use a porta `0`, e o sistema escolhe uma livre.

> [!atencao] Teste o caminho torto
>
> Todo mundo testa o 200. O que quebra em produção é o campo que faltou, o cupom vencido, o id que não existe. Um teste para cada código que a rota pode devolver é uma boa régua.
