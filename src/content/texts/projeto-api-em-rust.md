> [!definicao]
>
> Vamos construir a API da nossa **biblioteca com um livro de cada**: cadastrar, emprestar e devolver. A regra é a mesma do [borrow checker](/conceitos/borrow-checker), agora com gente de verdade: enquanto alguém está com o livro, ninguém mais leva.

> [!analogia] O cartão no bolso do livro
>
> Antigamente, cada livro tinha um **cartão** colado na contracapa. Emprestou, escreve o nome. Devolveu, risca. Se já há um nome, o livro não está na estante. O banco é o cartão.

## O plano

| Pedido | Faz | Pode responder |
| --- | --- | --- |
| `POST /livros` | Cadastra | 201, 422 |
| `GET /livros` | Lista | 200 |
| `POST /livros/{id}/emprestimo` | Empresta | 200, 404, 409 |
| `DELETE /livros/{id}/emprestimo` | Devolve | 204, 404 |

```toml Cargo.toml
[package]
name = "emprestimos"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1"
axum = "0.8"
serde = { version = "1", features = ["derive"] }
serde_json = "1"
sqlx = { version = "0.9", features = ["runtime-tokio", "sqlite", "migrate"] }
thiserror = "2"
tokio = { version = "1", features = ["full"] }
tower-http = { version = "0.7", features = ["trace"] }
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter"] }

[dev-dependencies]
http-body-util = "0.1"
tower = { version = "0.5", features = ["util"] }
```

```sql migrations/0001_livros.sql
CREATE TABLE livros (
    id     INTEGER PRIMARY KEY,
    titulo TEXT NOT NULL,
    leitor TEXT            -- vazio: está na estante
);
```

## 1. Os erros

Uma lista do que pode dar errado, e o código de cada um. O detalhe técnico vai para o log, e nunca para o cliente.

```rust src/erro.rs
use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::json;

#[derive(Debug, thiserror::Error)]
pub enum Erro {
    #[error("esse livro não existe")]
    NaoExiste,
    #[error("o livro está com {0}")]
    JaEmprestado(String),
    #[error("{0}")]
    Invalido(&'static str),
    #[error("erro interno")]
    Banco(#[from] sqlx::Error),
}

impl IntoResponse for Erro {
    fn into_response(self) -> Response {
        let codigo = match &self {
            Erro::NaoExiste => StatusCode::NOT_FOUND,
            Erro::JaEmprestado(_) => StatusCode::CONFLICT,
            Erro::Invalido(_) => StatusCode::UNPROCESSABLE_ENTITY,
            Erro::Banco(causa) => {
                tracing::error!(%causa, "falha no banco");
                StatusCode::INTERNAL_SERVER_ERROR
            }
        };
        (codigo, Json(json!({ "erro": self.to_string() }))).into_response()
    }
}
```

## 2. As rotas

```rust src/rotas.rs
use crate::erro::Erro;
use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};
use serde::{Deserialize, Serialize};
use sqlx::SqlitePool;

#[derive(Serialize, sqlx::FromRow)]
pub struct Livro {
    id: i64,
    titulo: String,
    leitor: Option<String>,
}

#[derive(Deserialize)]
pub struct NovoLivro {
    titulo: String,
}

#[derive(Deserialize)]
pub struct Emprestimo {
    leitor: String,
}

pub async fn listar(State(banco): State<SqlitePool>) -> Result<Json<Vec<Livro>>, Erro> {
    let livros = sqlx::query_as("SELECT id, titulo, leitor FROM livros ORDER BY titulo")
        .fetch_all(&banco)
        .await?;
    Ok(Json(livros))
}

pub async fn cadastrar(
    State(banco): State<SqlitePool>,
    Json(novo): Json<NovoLivro>,
) -> Result<(StatusCode, Json<Livro>), Erro> {
    let titulo = novo.titulo.trim();
    if titulo.is_empty() {
        return Err(Erro::Invalido("o título está vazio"));
    }
    let livro = sqlx::query_as("INSERT INTO livros (titulo) VALUES (?) RETURNING *")
        .bind(titulo)
        .fetch_one(&banco)
        .await?;
    Ok((StatusCode::CREATED, Json(livro)))
}

pub async fn emprestar(
    State(banco): State<SqlitePool>,
    Path(id): Path<i64>,
    Json(pedido): Json<Emprestimo>,
) -> Result<Json<Livro>, Erro> {
    // só muda se ninguém estiver com ele: pergunta e resposta num passo só
    let emprestado =
        sqlx::query_as("UPDATE livros SET leitor = ? WHERE id = ? AND leitor IS NULL RETURNING *")
            .bind(&pedido.leitor)
            .bind(id)
            .fetch_optional(&banco)
            .await?;
    if let Some(livro) = emprestado {
        return Ok(Json(livro));
    }

    // não mudou nada: ou não existe, ou está com alguém
    let com_quem: Option<Option<String>> =
        sqlx::query_scalar("SELECT leitor FROM livros WHERE id = ?")
            .bind(id)
            .fetch_optional(&banco)
            .await?;
    match com_quem {
        None => Err(Erro::NaoExiste),
        Some(leitor) => Err(Erro::JaEmprestado(leitor.unwrap_or_default())),
    }
}

pub async fn devolver(
    State(banco): State<SqlitePool>,
    Path(id): Path<i64>,
) -> Result<StatusCode, Erro> {
    let mudou = sqlx::query("UPDATE livros SET leitor = NULL WHERE id = ?")
        .bind(id)
        .execute(&banco)
        .await?
        .rows_affected();
    if mudou == 0 {
        Err(Erro::NaoExiste)
    } else {
        Ok(StatusCode::NO_CONTENT)
    }
}
```

O ponto principal é o `UPDATE … WHERE leitor IS NULL`. Se fossem dois passos, “está livre?” e depois “empresta”, duas pessoas poderiam receber “sim” ao mesmo tempo. Num passo só, o banco escolhe uma.

## 3. Montar e ligar

```rust src/lib.rs
mod erro;
mod rotas;

use axum::{
    Router,
    routing::{get, post},
};
use sqlx::SqlitePool;
use tower_http::trace::TraceLayer;

pub fn app(banco: SqlitePool) -> Router {
    Router::new()
        .route("/livros", get(rotas::listar).post(rotas::cadastrar))
        .route(
            "/livros/{id}/emprestimo",
            post(rotas::emprestar).delete(rotas::devolver),
        )
        .layer(TraceLayer::new_for_http())
        .with_state(banco)
}
```

```rust src/main.rs
use anyhow::{Context, Result};
use sqlx::sqlite::{SqliteConnectOptions, SqlitePool};
use std::env;
use tokio::signal::unix::{SignalKind, signal};

#[tokio::main]
async fn main() -> Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(env::var("RUST_LOG").unwrap_or_else(|_| "info".into()))
        .init();

    let arquivo = env::var("BANCO").unwrap_or_else(|_| "biblioteca.db".into());
    let opcoes = SqliteConnectOptions::new()
        .filename(&arquivo)
        .create_if_missing(true);
    let banco = SqlitePool::connect_with(opcoes)
        .await
        .with_context(|| format!("não abri o banco {arquivo}"))?;
    sqlx::migrate!()
        .run(&banco)
        .await
        .context("não apliquei as migrações")?;

    let porta = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    tracing::info!("ouvindo em {}", porta.local_addr()?);

    let mut parar = signal(SignalKind::terminate())?;
    axum::serve(porta, emprestimos::app(banco.clone()))
        .with_graceful_shutdown(async move {
            parar.recv().await;
            tracing::info!("terminando os pedidos em andamento");
        })
        .await?;
    banco.close().await;
    Ok(())
}
```

## 4. Usar

```bash
export BANCO=/tmp/biblioteca.db; rm -f $BANCO
liga emprestimos

json='content-type: application/json'
api=localhost:3000/livros
curl -s $api -H "$json" -d '{"titulo":"Dom Casmurro"}'; echo
curl -s $api/1/emprestimo -H "$json" -d '{"leitor":"Ana"}'; echo
curl -s $api/1/emprestimo -H "$json" -d '{"leitor":"Beto"}'; echo
curl -s $api/9/emprestimo -H "$json" -d '{"leitor":"Beto"}'; echo
curl -s -X DELETE $api/1/emprestimo -w '%{http_code}\n'
curl -s $api/1/emprestimo -H "$json" -d '{"leitor":"Beto"}'; echo
desliga
```

```text
{"id":1,"titulo":"Dom Casmurro","leitor":null}
{"id":1,"titulo":"Dom Casmurro","leitor":"Ana"}
{"erro":"o livro está com Ana"}
{"erro":"esse livro não existe"}
204
{"id":1,"titulo":"Dom Casmurro","leitor":"Beto"}
```

## 5. Testar

O teste mais importante: duas pessoas pedindo **ao mesmo tempo**.

```rust tests/api.rs
use axum::{
    Router,
    body::Body,
    http::{Method, Request, StatusCode, header},
};
use http_body_util::BodyExt;
use serde_json::{Value, json};
use sqlx::SqlitePool;
use tower::ServiceExt;

async fn pedir(app: &Router, metodo: Method, rota: &str, corpo: Value) -> (StatusCode, Value) {
    let pedido = Request::builder()
        .method(metodo)
        .uri(rota)
        .header(header::CONTENT_TYPE, "application/json")
        .body(Body::from(corpo.to_string()))
        .unwrap();
    let resposta = app.clone().oneshot(pedido).await.unwrap();
    let codigo = resposta.status();
    let bytes = resposta.into_body().collect().await.unwrap().to_bytes();
    (
        codigo,
        serde_json::from_slice(&bytes).unwrap_or(Value::Null),
    )
}

#[sqlx::test]
async fn so_um_leva_o_livro(banco: SqlitePool) {
    let app = emprestimos::app(banco);
    pedir(
        &app,
        Method::POST,
        "/livros",
        json!({ "titulo": "Vidas Secas" }),
    )
    .await;

    let rota = "/livros/1/emprestimo";
    let (ana, beto) = tokio::join!(
        pedir(&app, Method::POST, rota, json!({ "leitor": "Ana" })),
        pedir(&app, Method::POST, rota, json!({ "leitor": "Beto" })),
    );
    let mut codigos = [ana.0, beto.0];
    codigos.sort();
    assert_eq!(codigos, [StatusCode::OK, StatusCode::CONFLICT]);
}

#[sqlx::test]
async fn devolvido_volta_para_a_estante(banco: SqlitePool) {
    let app = emprestimos::app(banco);
    pedir(
        &app,
        Method::POST,
        "/livros",
        json!({ "titulo": "Vidas Secas" }),
    )
    .await;
    let rota = "/livros/1/emprestimo";
    pedir(&app, Method::POST, rota, json!({ "leitor": "Ana" })).await;
    pedir(&app, Method::DELETE, rota, Value::Null).await;

    let (_, livros) = pedir(&app, Method::GET, "/livros", Value::Null).await;
    assert_eq!(livros[0]["leitor"], Value::Null);
}

#[sqlx::test]
async fn titulo_vazio_e_livro_inexistente(banco: SqlitePool) {
    let app = emprestimos::app(banco);
    let (codigo, corpo) = pedir(&app, Method::POST, "/livros", json!({ "titulo": "  " })).await;
    assert_eq!(codigo, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(corpo["erro"], "o título está vazio");

    let (codigo, _) = pedir(&app, Method::DELETE, "/livros/7/emprestimo", Value::Null).await;
    assert_eq!(codigo, StatusCode::NOT_FOUND);
}
```

```bash
cargo test -q --test api 2>/dev/null | grep result
```

```text
test result: ok. 3 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.02s
```

## Para continuar

1. Devolver um livro que já estava na estante deveria dar erro? Decida e escreva o teste.
2. Guarde o **histórico** numa segunda tabela, na mesma [transação](/conceitos/migracoes-e-transacoes-com-sqlx).
3. Acrescente limite de tempo e tamanho com [middlewares](/conceitos/middlewares-do-axum).
4. Publique com a [imagem mínima](/conceitos/docker-minimo-para-rust), guardando o banco num volume.
5. Troque o SQLite por PostgreSQL: mudam o pool, os `?` para `$1` e pouca coisa mais.

> [!atencao] A regra no banco
>
> Conferir no código é bom para dar mensagens claras. Mas quem garante, com dois servidores no ar, é o banco. Ponha a condição no `UPDATE` ou numa restrição da tabela.
