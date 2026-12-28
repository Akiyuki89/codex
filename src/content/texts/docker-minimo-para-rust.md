> [!definicao]
>
> Uma **imagem mínima** leva só o que o programa precisa para rodar. Rust combina com isso: o resultado é **um arquivo**. O Dockerfile usa duas etapas, uma para compilar e outra para entregar.

> [!analogia] A obra e a chave
>
> Para construir a casa, houve betoneira, andaime e entulho. Quem compra recebe **a chave**, e não a betoneira. A primeira etapa é a obra. A segunda é a casa pronta e limpa.

```animacao
obra-e-chave-rust
```

## O programa

```toml Cargo.toml
[package]
name = "saude"
version = "0.1.0"
edition = "2024"

[dependencies]
axum = "0.8"
tokio = { version = "1", features = ["full"] }

[profile.release]
lto = true
codegen-units = 1
strip = true
```

```rust src/main.rs
use axum::{Router, routing::get};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new().route("/saude", get(|| async { "tudo certo" }));
    let porta = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    println!("ouvindo em {}", porta.local_addr()?);
    axum::serve(porta, app)
        .with_graceful_shutdown(desligar())
        .await
}

async fn desligar() {
    use tokio::signal::unix::{SignalKind, signal};
    let mut parar = signal(SignalKind::terminate()).expect("sinal disponível");
    parar.recv().await;
    println!("recebi o aviso, saindo");
}
```

O endereço é **`0.0.0.0`**. Com `127.0.0.1`, o programa só ouviria de dentro do próprio contêiner.

## O Dockerfile

```dockerfile Dockerfile
FROM rust:1-slim-trixie AS obra
WORKDIR /src
RUN rustup target add x86_64-unknown-linux-musl

# 1. só as dependências: esta parte fica guardada
COPY Cargo.toml Cargo.lock ./
RUN mkdir src && echo 'fn main() {}' > src/main.rs \
    && cargo build --release --locked --target x86_64-unknown-linux-musl

# 2. o seu código
COPY src src
RUN touch src/main.rs \
    && cargo build --release --locked --target x86_64-unknown-linux-musl

FROM scratch
COPY --from=obra /src/target/x86_64-unknown-linux-musl/release/saude /app
USER 65532
EXPOSE 3000
CMD ["/app"]
```

- **`FROM scratch`** — começa do **vazio**. Só dá certo porque o alvo [musl](/conceitos/compilacao-cruzada-em-rust) leva tudo dentro.
- **`USER 65532`** — um número qualquer que não é o administrador.
- **`CMD ["/app"]`** — com colchetes, para o programa receber direto o aviso de parada.

Crie também um `.dockerignore` com a linha `target`. Sem ele, o Docker copia gigabytes de compilação antiga.

## Construir e usar

```bash
docker build -t saude .
docker images saude
docker run -d --name saude -p 3000:3000 saude
curl localhost:3000/saude
```

A imagem final ficou com **1,68 MB**. A do compilador, com 1,28 GB. E o `docker stop` termina em um instante, com o programa se despedindo:

```text
ouvindo em 0.0.0.0:3000
recebi o aviso, saindo
```

## O truque das dependências

O Docker refaz um passo só quando algo **antes dele** mudou. O passo 1 depende do `Cargo.toml` e do `Cargo.lock`, que mudam pouco. Mexendo só no `main.rs`, o passo das dependências vem do cache, e a segunda compilação mostra uma crate só:

```text
   Compiling saude v0.1.0 (/src)
    Finished `release` profile [optimized] target(s) in 9.78s
```

O `touch` está ali para o Cargo notar que o arquivo de mentira foi trocado pelo de verdade.

Num [workspace](/conceitos/workspaces-do-cargo) com várias crates, esse truque fica trabalhoso. A ferramenta **cargo-chef** faz a mesma coisa sozinha.

## A imagem vazia é vazia mesmo

Não há `sh`, `ls` nem `curl` lá dentro. Pedir um terminal dá nisto:

```text
exec: "/bin/sh": stat /bin/sh: no such file or directory
```

É bom para a segurança: um invasor também não encontra nada. E pede alguns cuidados:

| Falta | O que fazer |
| --- | --- |
| Certificados, para chamar `https://` | Copie `/etc/ssl/certs/ca-certificates.crt` ou use a imagem *distroless* |
| Fusos horários | Copie `/usr/share/zoneinfo` ou embuta com a crate de datas |
| Pasta `/tmp` | Monte uma, se o programa grava arquivos |
| Terminal para investigar | Suba ao lado um contêiner com ferramentas, na mesma rede |

> [!sim] Meio-termo confortável
>
> `gcr.io/distroless/static-debian13` já traz certificados, fusos e um usuário comum, e ainda é pequena. É uma ótima escolha se você não quer pensar na tabela acima.

> [!nao] Alpine por hábito
>
> Funciona, mas para um programa que já leva tudo dentro ela só acrescenta um sistema a manter atualizado.

> [!atencao] Logs na saída padrão
>
> O programa escreve na tela, e o Docker guarda. Com o [tracing](/conceitos/tracing-em-rust) em formato JSON, o serviço de logs entende cada campo. Não grave log em arquivo dentro do contêiner: ele some junto.
