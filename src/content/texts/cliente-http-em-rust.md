> [!definicao]
>
> **reqwest** é uma crate para **fazer pedidos HTTP**: buscar uma página, chamar uma API, enviar JSON. Ela é async e usa o [Tokio](/conceitos/tokio).

> [!analogia] O office-boy
>
> Você manda alguém à repartição com um papel. Combina antes **até que horas espera**. Ele pode voltar com o documento, com um “**não temos**” ou não voltar. “Não temos” é uma resposta: ele foi, falou com alguém e voltou. É diferente de não ter chegado lá.

```animacao
office-boy-rust
```

## Buscar e enviar

O exemplo sobe um servidor de mentira, com [axum](/conceitos/axum), para não depender da internet:

```rust src/main.rs
use axum::{Json, Router, routing::get};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use std::time::Duration;

#[derive(Debug, Serialize, Deserialize)]
struct Livro {
    titulo: String,
    ano: u16,
}

async fn servidor_de_mentira() -> String {
    let app = Router::new().route(
        "/livros",
        get(|| async {
            Json(vec![Livro {
                titulo: "Helena".into(),
                ano: 1876,
            }])
        })
        .post(|Json(l): Json<Livro>| async move { format!("recebi {}", l.titulo) }),
    );
    let porta = tokio::net::TcpListener::bind("127.0.0.1:0")
        .await
        .expect("porta livre");
    let url = format!("http://{}", porta.local_addr().expect("endereço"));
    tokio::spawn(async move { axum::serve(porta, app).await });
    url
}

#[tokio::main]
async fn main() -> reqwest::Result<()> {
    let url = servidor_de_mentira().await;
    let cliente = Client::builder().timeout(Duration::from_secs(5)).build()?;

    let livros: Vec<Livro> = cliente
        .get(format!("{url}/livros"))
        .send()
        .await?
        .json()
        .await?;
    println!("{livros:?}");

    let novo = Livro {
        titulo: "Iracema".into(),
        ano: 1865,
    };
    let texto = cliente
        .post(format!("{url}/livros"))
        .json(&novo)
        .send()
        .await?
        .text()
        .await?;
    println!("{texto}");

    let r = cliente.get(format!("{url}/filmes")).send().await?; // não existe
    println!("{} é Err? não, chegou até aqui", r.status());
    println!("virou erro? {}", r.error_for_status().is_err());
    Ok(())
}
```

```text
[Livro { titulo: "Helena", ano: 1876 }]
recebi Iracema
404 Not Found é Err? não, chegou até aqui
virou erro? true
```

São dois `.await`, porque são duas esperas: uma pelos **cabeçalhos** (`send`) e outra pelo **corpo** (`json` ou `text`).

## Instalar

```toml Cargo.toml
[dependencies]
reqwest = { version = "0.13", features = ["json"] }
```

Desde a 0.13, os métodos `query` e `form` também são [features](/conceitos/features-do-cargo) que você liga.

## Três finais diferentes

| O que houve | O que você recebe |
| --- | --- |
| Rede caiu, prazo estourou | `Err` no `send` |
| Chegou um 404 ou 500 | `Ok`, com o status |
| O corpo não é o JSON esperado | `Err` no `json` |

O do meio engana muita gente. Chame `error_for_status()?` antes de ler o corpo, ou confira o `status()`.

```rust src/main.rs
use std::time::Duration;

#[tokio::main]
async fn main() {
    let cliente = reqwest::Client::new();
    let r = cliente
        .get("http://127.0.0.1:1")
        .timeout(Duration::from_secs(1))
        .send()
        .await;
    let erro = r.unwrap_err();
    println!(
        "prazo: {}, conexão: {}",
        erro.is_timeout(),
        erro.is_connect()
    );
}
```

```text
prazo: false, conexão: true
```

## Um cliente para o programa todo

`Client` guarda conexões abertas para reaproveitar. Criar um a cada pedido joga isso fora e refaz o aperto de mão do HTTPS toda vez. Ele é barato de clonar: ponha no `State` da sua API.

> [!sim] Tentar de novo, com educação
>
> Só repita o que é seguro repetir, como um `GET`. Espere um pouco mais a cada tentativa e desista depois de algumas. Um `POST` de pagamento repetido cobra duas vezes.

> [!atencao] O prazo padrão é nenhum
>
> Sem `timeout`, o reqwest espera o servidor **para sempre**. Ponha um no `Client`, que vale para tudo, e um menor nos pedidos que precisam de resposta rápida.
