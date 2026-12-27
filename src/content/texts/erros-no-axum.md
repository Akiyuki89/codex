> [!definicao]
>
> Uma função do axum pode devolver `Result<T, E>`, se o `E` souber virar **resposta HTTP**. Você ensina isso com a trait **`IntoResponse`**, num lugar só.

> [!analogia] O tradutor do hospital
>
> O médico escreve “cefaleia tensional”. Na sala de espera, a família ouve: “é dor de cabeça, já passa”. O **tradutor** fica entre os dois: o prontuário guarda o termo exato, e quem está de fora recebe algo que entende, sem o que não deve saber.

```animacao
tradutor-do-hospital-rust
```

## O tradutor


```rust src/erro.rs
use axum::{
    Json,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use serde_json::json;

#[derive(Debug, thiserror::Error)]
pub enum ApiErro {
    #[error("{0} não existe")]
    NaoAchei(&'static str),

    #[error("{0}")]
    Invalido(String),

    #[error("erro interno")]
    Arquivo(#[from] std::io::Error),
}

impl IntoResponse for ApiErro {
    fn into_response(self) -> Response {
        let codigo = match &self {
            Self::NaoAchei(_) => StatusCode::NOT_FOUND,
            Self::Invalido(_) => StatusCode::UNPROCESSABLE_ENTITY,
            Self::Arquivo(causa) => {
                eprintln!("LOG: {causa}"); // o detalhe fica aqui dentro
                StatusCode::INTERNAL_SERVER_ERROR
            }
        };
        (codigo, Json(json!({ "erro": self.to_string() }))).into_response()
    }
}
```

O enum usa [thiserror](/conceitos/thiserror). O `match` escolhe o código de cada caso.

## As rotas ficam limpas

```rust src/main.rs
mod erro;

use axum::{Router, extract::Path, routing::get};
use erro::ApiErro;

async fn livro(Path(id): Path<u32>) -> Result<String, ApiErro> {
    if id == 0 {
        return Err(ApiErro::Invalido("o id começa em 1".into()));
    }
    if id > 2 {
        return Err(ApiErro::NaoAchei("livro"));
    }
    Ok(format!("livro {id}"))
}

async fn regulamento() -> Result<String, ApiErro> {
    let texto = tokio::fs::read_to_string("regulamento.txt").await?; // io::Error vira ApiErro
    Ok(texto)
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new()
        .route("/livros/{id}", get(livro))
        .route("/regulamento", get(regulamento));
    let porta = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(porta, app).await
}
```


```bash
for caminho in livros/1 livros/9 livros/0 regulamento; do
  curl -s -w ' [%{http_code}]\n' localhost:3000/$caminho
done
```

```text
livro 1 [200]
{"erro":"livro não existe"} [404]
{"erro":"o id começa em 1"} [422]
{"erro":"erro interno"} [500]
```

E, no terminal do servidor:


```text
LOG: No such file or directory (os error 2)
```


O arquivo faltava. Quem chamou recebeu “erro interno”. O motivo verdadeiro ficou no **log**.

## Que código usar

| Situação | Código |
| --- | --- |
| Não existe | 404 |
| Formato certo, valor errado | 422 |
| Não se identificou | 401 |
| Identificado, sem permissão | 403 |
| Já existe, conflito | 409 |
| Falha sua | 500 |

## Uma função que ainda falha feio

Um [panic](/conceitos/panic-em-rust) dentro de uma rota derruba só aquele pedido: a conexão fecha sem resposta, e o servidor continua. Para responder 500 com educação, use a camada `CatchPanicLayer`, da `tower-http`.

> [!nao] Mandar o erro cru
>
> Devolver `causa.to_string()` pode mostrar o nome da tabela, o caminho do arquivo ou o endereço do banco. É um presente para quem quer invadir.

> [!atencao] O formato é um contrato
>
> Escolha **um** formato de erro para a API inteira e mantenha. Existe um padrão pronto, a RFC 9457, com campos `type`, `title`, `status` e `detail`. Quem consome agradece por tratar tudo do mesmo jeito.
