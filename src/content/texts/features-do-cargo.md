> [!definicao]
>
> Uma **feature** é uma parte **opcional** de uma crate. Quem usa escolhe quais ligar. O que fica desligado **nem é compilado**.

> [!analogia] A pizza com adicionais
>
> A massa e o molho vêm sempre. Borda recheada, azeitona e pimenta são **adicionais**: você marca no pedido e paga só pelo que marcou. Adicional que ninguém marcou nem sai da geladeira.

```animacao
pizza-com-adicionais-rust
```

## Ligar features de uma crate

```toml Cargo.toml
[dependencies]
serde = { version = "1", features = ["derive"] }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
reqwest = { version = "0.13", default-features = false, features = ["json"] }
```

Pelo terminal: `cargo add serde --features derive`. O comando ainda lista as features que existem.

`default-features = false` desliga o que vem marcado de fábrica. Serve para compilar mais rápido e gerar um programa menor.

## Criar as suas

```toml Cargo.toml
[package]
name = "saudacao"
version = "0.1.0"
edition = "2024"

[features]
default = ["cores"]
cores = []
sorteio = ["dep:rand"]

[dependencies]
rand = { version = "0.10", optional = true }
```

- **`default`** — as que já vêm ligadas.
- **`dep:rand`** — ligar `sorteio` traz a crate `rand`. Sem ela, `rand` nem é baixada.

```rust src/main.rs
fn main() {
    if cfg!(feature = "cores") {
        println!("com cores");
    }
    sortear();
}

#[cfg(feature = "sorteio")]
fn sortear() {
    let n = rand::random_range(1..=1);
    println!("sorteado: {n}");
}

#[cfg(not(feature = "sorteio"))]
fn sortear() {
    println!("sem sorteio");
}
```

```bash
cargo run -q
echo "---"
cargo run -q --features sorteio
echo "---"
cargo run -q --no-default-features
```

```text
com cores
sem sorteio
---
com cores
sorteado: 1
---
sem sorteio
```

- **`#[cfg(…)]`** — o item existe **ou não existe**. Por isso há duas versões de `sortear`.
- **`cfg!(…)`** — vira `true` ou `false`, e os dois lados precisam compilar.

## Mais que features

`cfg` também conhece o sistema, a arquitetura e o tipo de build. Desde o Rust 1.95, `cfg_select!` escolhe entre vários casos:

```rust src/main.rs
fn pasta_de_config() -> &'static str {
    cfg_select! {
        windows => { "%APPDATA%" }
        target_os = "macos" => { "~/Library/Application Support" }
        _ => { "~/.config" }
    }
}

fn main() {
    println!("{}", pasta_de_config());
    println!("desenvolvimento? {}", cfg!(debug_assertions));
}
```

```text
~/.config
desenvolvimento? true
```

`#[cfg(test)]`, que você verá nos [testes](/conceitos/testes-unitarios-em-rust), é o mesmo mecanismo.

## Features somam

Se duas crates do projeto usam `tokio`, uma com `net` e outra com `time`, ele é compilado **uma vez**, com as duas. Daí a regra:

> [!sim] Feature acrescenta
>
> `json`, `postgres`, `tls`: cada uma traz algo a mais, e todas podem conviver.

> [!nao] Feature que tira ou troca
>
> Uma feature `sem-seguranca` ou um par que não pode ser ligado junto quebra o projeto de quem, sem saber, recebeu as duas.

> [!atencao] Teste as combinações
>
> O código de uma feature desligada pode estar quebrado há meses sem ninguém notar. No servidor de integração, rode ao menos `cargo check --no-default-features` e `cargo check --all-features`.
