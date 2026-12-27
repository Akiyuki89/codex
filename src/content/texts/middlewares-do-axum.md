> [!definicao]
>
> Um **middleware** é uma camada que fica **em volta** das rotas. Ele vê o pedido antes, pode barrar ou mudar, e vê a resposta depois. No axum, chama-se **layer**, e as peças vêm da biblioteca **Tower**.

> [!analogia] A entrada do show
>
> Antes do palco, você passa pela **bilheteria**, pela **revista** e pela **pulseira**. Quem não tem ingresso para na primeira barreira. Na saída, passa por elas de novo, no sentido contrário. A banda não cuida de nada disso.

```animacao
entrada-do-show-rust
```

## Prontos da tower-http

```toml Cargo.toml
[package]
name = "camadas"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }
tower-http = { version = "0.7", features = ["timeout", "trace"] }
tracing = "0.1"
tracing-subscriber = "0.3"
```

```rust src/main.rs
use axum::{
    Router,
    extract::Request,
    http::{StatusCode, header},
    middleware::{self, Next},
    response::Response,
    routing::get,
};
use std::time::Duration;
use tower_http::{timeout::TimeoutLayer, trace::TraceLayer};

async fn exigir_chave(pedido: Request, proximo: Next) -> Result<Response, StatusCode> {
    let chave = pedido.headers().get(header::AUTHORIZATION);
    if chave.is_some_and(|c| c == "Bearer segredo") {
        Ok(proximo.run(pedido).await) // pode entrar
    } else {
        Err(StatusCode::UNAUTHORIZED) // para aqui
    }
}

async fn lenta() -> &'static str {
    tokio::time::sleep(Duration::from_secs(30)).await;
    "nunca chega"
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    tracing_subscriber::fmt()
        .with_max_level(tracing::Level::DEBUG)
        .without_time()
        .init();

    let privadas = Router::new()
        .route("/cofre", get(|| async { "ouro" }))
        .layer(middleware::from_fn(exigir_chave));

    let app = Router::new()
        .route("/", get(|| async { "aberta" }))
        .route("/lenta", get(lenta))
        .merge(privadas)
        .layer(TimeoutLayer::with_status_code(
            StatusCode::REQUEST_TIMEOUT,
            Duration::from_millis(200),
        ))
        .layer(TraceLayer::new_for_http());

    let porta = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(porta, app).await
}
```


```bash
curl -s -w ' [%{http_code}]\n' localhost:3000/
curl -s -w '[%{http_code}]\n' localhost:3000/cofre
curl -s -w ' [%{http_code}]\n' -H 'Authorization: Bearer segredo' localhost:3000/cofre
curl -s -w '[%{http_code}]\n' localhost:3000/lenta
```

```text
aberta [200]
[401]
ouro [200]
[408]
```

No terminal do servidor, a `TraceLayer` contou a história do primeiro pedido:


```text
DEBUG request{method=GET uri=/ version=HTTP/1.1}: tower_http::trace::on_request: started processing request
DEBUG request{method=GET uri=/ version=HTTP/1.1}: tower_http::trace::on_response: finished processing request latency=0 ms status=200
```


## Ler o seu middleware

- Recebe o **pedido** e o **próximo** da fila.
- **`proximo.run(pedido).await`** — deixa seguir, e devolve a resposta. O que você escrever depois dessa linha roda na **volta**.
- Devolver sem chamar o próximo **barra** o pedido.

## A ordem

Cada `.layer` embrulha tudo o que veio **antes**. A última é a de fora. No exemplo: o pedido passa pelo `Trace`, depois pelo `Timeout`, depois pela chave, e só então chega à rota.

Rotas acrescentadas **depois** do `.layer` ficam **sem** a camada. É uma fonte clássica de rota aberta por engano.

## O que já vem pronto

| Camada | Para |
| --- | --- |
| `TraceLayer` | Um [span](/conceitos/tracing-em-rust) por pedido |
| `TimeoutLayer` | Prazo |
| `CorsLayer` | Páginas de outro endereço |
| `CompressionLayer` | Respostas menores |
| `RequestBodyLimitLayer` | Tamanho máximo do corpo |
| `SetRequestIdLayer` | Um número para cada pedido |
| `CatchPanicLayer` | Panic vira 500 |

> [!sim] Middleware para o que é de todos
>
> Log, prazo, limite e identificação. Regras de negócio, como “só o dono edita o livro”, ficam na rota, onde se conhece o livro.

> [!atencao] Comparar segredos com cuidado
>
> O `==` para no primeiro caractere diferente, e o tempo de resposta pode dar pistas a quem ataca. Em produção, use uma comparação de tempo constante, como a da crate `subtle`, ou uma biblioteca de autenticação pronta.
