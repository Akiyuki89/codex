> [!definicao]
>
> A **edição** é um conjunto de regras da linguagem escolhido por projeto, no `Cargo.toml`. Ela permite mudar detalhes do Rust **sem quebrar** quem ficou na regra antiga.

> [!analogia] A reforma ortográfica
>
> Quando a ortografia mudou, os livros antigos não viraram ilegíveis. Cada livro segue a regra da sua época, e a mesma pessoa lê todos. O compilador é esse leitor: aceita livros de 2015, 2018, 2021 e 2024 na mesma estante.

```animacao
reforma-ortografica-rust
```

## Versão e edição são coisas diferentes

| | Versão | Edição |
| --- | --- | --- |
| Exemplo | 1.101 | 2024 |
| Muda | A cada seis semanas | 2015, 2018, 2021, 2024 |
| Vale para | O compilador no seu computador | Um projeto |
| Troca com | `rustup update` | A linha `edition` do `Cargo.toml` |

O compilador mais novo entende **todas** as edições. Projetos novos já nascem na 2024.

## Um exemplo do que muda

`gen` era um nome de variável como outro qualquer. Na edição 2024 virou palavra reservada, guardada para um uso futuro. Quem está na 2021 segue usando:

```toml Cargo.toml
[package]
name = "velho"
version = "0.1.0"
edition = "2021"
```

```rust src/main.rs
fn main() {
    let gen = 7;
    println!("{gen}");
}
```

```bash
cargo run -q
```

```text
7
```

Agora troque a edição para 2024, sem mexer no código:

```bash
sed -i 's/2021/2024/' Cargo.toml
cargo check -q
```

```text
error: expected identifier, found reserved keyword `gen`
 --> src/main.rs:2:9
  |
2 |     let gen = 7;
  |         ^^^ expected identifier, found reserved keyword
  |
help: escape `gen` to use it as an identifier
  |
2 |     let r#gen = 7;
  |         ++
```


O `help` ensina a saída: `r#gen`, com `r#` na frente, usa a palavra reservada como nome comum.

## Migrar de edição

O Cargo faz a parte repetitiva. Com o código salvo no Git:

1. Rode `cargo fix --edition`. Ele ajusta o que mudaria de sentido.
2. Troque `edition = "2021"` por `edition = "2024"`.
3. Rode `cargo test` e `cargo fmt`.

## Os três canais

- **stable** — o normal. Use este.
- **beta** — a próxima estável, em teste.
- **nightly** — sai toda noite, com recursos que ainda podem mudar ou sumir.

Se um tutorial começa com `#![feature(...)]`, ele usa nightly, e não vai compilar no seu stable.

## Declarar a versão mínima

Se o projeto usa algo recente, avise qual é o Rust mais velho aceito. O nome por aí é **MSRV**, de *minimum supported Rust version*:

```toml Cargo.toml
[package]
name = "agenda"
version = "0.1.0"
edition = "2024"
rust-version = "1.95"
```

Quem tentar com um compilador mais velho recebe um aviso claro, em vez de erros estranhos. O Cargo também usa esse número para escolher versões de crates que funcionem com ele.

> [!atencao] Edição não é atraso
>
> Ficar na 2021 não deixa o programa mais lento nem sem correções. A maior parte das novidades chega a todas as edições. Algumas poucas dependem da nova, como juntar vários `let` num [if](/conceitos/if-let-e-let-else).
