> [!definicao]
>
> Um **extrator** é um parâmetro que tira uma parte do pedido e a entrega **no tipo certo**. Se o pedido não serve, o axum responde com erro, e a sua função **nem é chamada**.

> [!analogia] A triagem do correio
>
> Antes de a carta chegar à sua mesa, alguém já leu o **endereço**, conferiu os **selos** e abriu o **envelope**. Você recebe tudo separado. Carta sem selo volta da porta, e você nem fica sabendo.

```animacao
triagem-do-correio-rust
```

## Os quatro principais


```rust src/main.rs
use axum::{
    Json, Router,
    extract::{Path, Query, State},
    http::StatusCode,
    routing::get,
};
use serde::{Deserialize, Serialize};
use std::sync::{Arc, RwLock};

#[derive(Clone, Serialize)]
struct Livro {
    id: usize,
    titulo: String,
}

#[derive(Deserialize)]
struct NovoLivro {
    titulo: String,
}

#[derive(Deserialize)]
struct Filtro {
    busca: Option<String>,
}

#[derive(Clone, Default)]
struct App {
    livros: Arc<RwLock<Vec<Livro>>>,
}

async fn listar(State(app): State<App>, Query(filtro): Query<Filtro>) -> Json<Vec<Livro>> {
    let busca = filtro.busca.unwrap_or_default();
    let livros = app.livros.read().expect("trava boa");
    Json(
        livros
            .iter()
            .filter(|l| l.titulo.contains(&busca))
            .cloned()
            .collect(),
    )
}

async fn ver(State(app): State<App>, Path(id): Path<usize>) -> Result<Json<Livro>, StatusCode> {
    let livros = app.livros.read().expect("trava boa");
    livros
        .iter()
        .find(|l| l.id == id)
        .cloned()
        .map(Json)
        .ok_or(StatusCode::NOT_FOUND)
}

async fn criar(
    State(app): State<App>,
    Json(novo): Json<NovoLivro>, // o corpo vem por último
) -> (StatusCode, Json<Livro>) {
    let mut livros = app.livros.write().expect("trava boa");
    let livro = Livro {
        id: livros.len() + 1,
        titulo: novo.titulo,
    };
    livros.push(livro.clone());
    (StatusCode::CREATED, Json(livro))
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new()
        .route("/livros", get(listar).post(criar))
        .route("/livros/{id}", get(ver))
        .with_state(App::default());
    let porta = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(porta, app).await
}
```


```bash
curl -s localhost:3000/livros --json '{"titulo": "Helena"}'
echo
curl -s localhost:3000/livros --json '{"titulo": "Iracema"}'
echo
curl -s 'localhost:3000/livros?busca=Ira'
echo
curl -s localhost:3000/livros/1
echo
```

```text
{"id":1,"titulo":"Helena"}
{"id":2,"titulo":"Iracema"}
[{"id":2,"titulo":"Iracema"}]
{"id":1,"titulo":"Helena"}
```

| Extrator | Tira de |
| --- | --- |
| `Path(id)` | `/livros/{id}` |
| `Query(filtro)` | `?busca=Ira` |
| `Json(corpo)` | Corpo do pedido |
| `State(app)` | O que você passou em `with_state` |
| `HeaderMap` | Cabeçalhos |

`Path(id): Path<usize>` é um [molde](/conceitos/match-em-rust) no parâmetro: ele já abre o pacote.

## Pedidos ruins param na porta

```bash
curl -s -w ' [%{http_code}]\n' localhost:3000/livros/abc
curl -s -w ' [%{http_code}]\n' localhost:3000/livros --json '{"nome": "Helena"}'
curl -s -w ' [%{http_code}]\n' -X POST localhost:3000/livros -d 'oi'
```

```text
Invalid URL: Cannot parse `abc` to a `u64` [400]
Failed to deserialize the JSON body into the target type: missing field `titulo` at line 1 column 18 [422]
Expected request with `Content-Type: application/json` [415]
```


Nenhuma linha sua rodou. O tipo `usize` barrou o `abc`, e a struct barrou o JSON sem título. É o [Serde](/conceitos/serde) trabalhando.

## Estado compartilhado

O `State` é **clonado a cada pedido**. Por isso, ele deve ser barato de clonar: um [`Arc`](/conceitos/arc-e-mutex-em-rust) por dentro, ou algo que já é assim, como o pool do [sqlx](/conceitos/sqlx).

## Ordem importa

O corpo de um pedido só pode ser lido **uma vez**. Então `Json`, `String` ou `Bytes` ficam em **último** lugar. Se você trocar, a mensagem é das piores do Rust: *the trait bound `fn(…): Handler<_, _>` is not satisfied*. Ela não diz o motivo. Confira, nesta ordem:

1. O extrator do corpo é o último?
2. A função é `async`?
3. O tipo devolvido pode virar resposta?

Ou ponha `#[axum::debug_handler]` em cima da função, com a feature `macros`, e o laudo fica claro.

> [!sim] Uma struct para receber, outra para devolver
>
> `NovoLivro` não tem `id`, porque quem cria não escolhe o id. Se você receber a struct completa, alguém vai mandar campos que não devia.

> [!atencao] Chaves, e não dois-pontos
>
> Até a versão 0.7, o caminho era `/livros/:id`. Desde a 0.8, é `/livros/{id}`. Tutoriais antigos com `:id` fazem o programa parar logo ao iniciar.
