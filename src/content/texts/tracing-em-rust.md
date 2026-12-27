> [!definicao]
>
> **tracing** é a crate padrão para registrar o que o programa faz. Ela tem **eventos**, coisas que acontecem num instante, e **spans**, períodos com começo e fim. Outra crate, a **tracing-subscriber**, decide como mostrar.

> [!analogia] O prontuário do hospital
>
> Um caderno com “deu remédio”, “febre”, “alta”, tudo misturado, não serve. O **prontuário** junta por **paciente**: cada anotação já sai com o nome e o quarto no cabeçalho. O span é o prontuário aberto. O evento é a anotação.

```animacao
prontuario-do-hospital-rust
```

## Ligar

```toml Cargo.toml
[package]
name = "registros"
version = "0.1.0"
edition = "2024"

[dependencies]
tracing = "0.1"
tracing-subscriber = { version = "0.3", features = ["env-filter", "json"] }
```

```rust src/main.rs
use tracing::{debug, info, warn};

fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::from_default_env())
        .without_time() // só para o exemplo caber na página
        .init();

    info!("loja aberta");
    info!(pedido = 42, total = 189.9, "pedido recebido");
    warn!(produto = "caderno", restam = 2, "estoque baixo");
    debug!("detalhe que só interessa a quem investiga");
}
```

```bash
RUST_LOG=info cargo run -q
```

```text
 INFO registros: loja aberta
 INFO registros: pedido recebido pedido=42 total=189.9
 WARN registros: estoque baixo produto="caderno" restam=2
```

`pedido = 42` é um **campo**. Numa ferramenta de busca, dá para pedir “todos os registros com pedido 42”, sem procurar dentro de frases.

## Os níveis

| Nível | Para |
| --- | --- |
| `error!` | Falhou, e alguém precisa olhar |
| `warn!` | Estranho, mas seguiu |
| `info!` | Marcos: pedido criado, serviço no ar |
| `debug!` | Investigar |
| `trace!` | Passo a passo, muito volume |

`RUST_LOG` escolhe sem recompilar, e por pedaço do programa: `RUST_LOG=warn,registros=debug` mostra só avisos das bibliotecas, e tudo até *debug* do seu código.

## Spans: o cabeçalho que se repete sozinho

```rust src/main.rs
use tracing::{info, instrument};

#[instrument]
fn cobrar(pedido: u32) {
    info!("falando com o banco");
    conferir_limite(1890);
}

#[instrument]
fn conferir_limite(centavos: u32) {
    info!("dentro do limite");
}

fn main() {
    tracing_subscriber::fmt().without_time().init();
    cobrar(42);
    cobrar(43);
}
```

```bash
cargo run -q
```

```text
 INFO cobrar{pedido=42}: registros: falando com o banco
 INFO cobrar{pedido=42}:conferir_limite{centavos=1890}: registros: dentro do limite
 INFO cobrar{pedido=43}: registros: falando com o banco
 INFO cobrar{pedido=43}:conferir_limite{centavos=1890}: registros: dentro do limite
```

O `#[instrument]` abre um span com o nome da função e os **parâmetros**. Repare: “dentro do limite” não menciona o pedido, e a linha mostra de qual era. Num servidor com cem pedidos ao mesmo tempo, isso separa as histórias.

> [!nao] Parâmetros secretos no span
>
> `#[instrument]` registra **todos** os parâmetros. Senha e cartão iriam para o log. Use `#[instrument(skip(senha))]`, ou `skip_all` e escolha os campos com `fields(…)`.

## JSON para as máquinas

Em produção, quem lê primeiro é outro programa. Troque o formato:

```rust src/main.rs
use tracing::info;

fn main() {
    tracing_subscriber::fmt().json().without_time().init();
    info!(pedido = 42, "pago");
}
```

```bash
cargo run -q
```

```text
{"level":"INFO","fields":{"message":"pago","pedido":42},"target":"registros"}
```

O [middleware do axum](/conceitos/middlewares-do-axum) cria um span para cada requisição, e o [OpenTelemetry](/conceitos/instrumentacao-com-opentelemetry) leva os spans para ferramentas que desenham a linha do tempo.

> [!sim] Quem configura é o programa
>
> Uma biblioteca só **emite** eventos, com `tracing`. A `main` do programa escolhe o formato e o destino, uma vez só.

> [!atencao] Debug e Display nos campos
>
> `info!(?pedido)` registra com `{:?}`, e `info!(%nome)`, com `{}`. São atalhos de `pedido = ?pedido` e `nome = %nome`. Com eles, você evita montar textos com `format!` só para o log.
