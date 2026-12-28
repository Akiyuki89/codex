> [!definicao]
>
> Um **workspace** é um conjunto de crates que vivem no mesmo repositório e são compiladas juntas, com **um só** `Cargo.lock` e **uma só** pasta `target`.

> [!analogia] O condomínio
>
> Cada apartamento tem sua porta e sua decoração. A **portaria**, a caixa-d'água e a conta do elevador são uma só, para todos. Se o prédio troca o porteiro, troca para todo mundo no mesmo dia.

```animacao
condominio-de-crates-rust
```

## Montar

```arvore
loja
├── Cargo.toml      # a portaria: lista os membros
├── nucleo
│   ├── Cargo.toml
│   └── src/lib.rs  # regras de negócio
└── cli
    ├── Cargo.toml
    └── src/main.rs # programa de terminal
```

O da raiz não tem `[package]`. Ele só organiza:

```toml Cargo.toml
[workspace]
resolver = "3"
members = ["nucleo", "cli"]

[workspace.package]
version = "0.1.0"
edition = "2024"

[workspace.dependencies]
nucleo = { path = "nucleo" }
serde = { version = "1", features = ["derive"] }

[workspace.lints.clippy]
unwrap_used = "warn"
```

Cada membro **herda** o que quiser, com `workspace = true`:

```toml nucleo/Cargo.toml
[package]
name = "nucleo"
version.workspace = true
edition.workspace = true

[dependencies]
serde.workspace = true

[lints]
workspace = true
```

```toml cli/Cargo.toml
[package]
name = "cli"
version.workspace = true
edition.workspace = true

[dependencies]
nucleo.workspace = true

[lints]
workspace = true
```

```rust nucleo/src/lib.rs
#[derive(serde::Serialize)]
pub struct Produto {
    pub nome: String,
    pub centavos: u32,
}

pub fn total(produtos: &[Produto]) -> u32 {
    produtos.iter().map(|p| p.centavos).sum()
}
```

```rust cli/src/main.rs
use nucleo::{Produto, total};

fn main() {
    let carrinho = [
        Produto {
            nome: "caderno".into(),
            centavos: 1890,
        },
        Produto {
            nome: "caneta".into(),
            centavos: 350,
        },
    ];
    for p in &carrinho {
        println!("{}", p.nome);
    }
    println!("total: {}", total(&carrinho));
}
```

```bash
cargo run -q -p cli
```

```text
caderno
caneta
total: 2240
```

## Comandos

| Comando | Faz |
| --- | --- |
| `cargo run -p cli` | Roda uma crate |
| `cargo test --workspace` | Testa todas |
| `cargo check` na raiz | Confere todas |
| `cargo new entregas` dentro da pasta | Cria e **já inscreve** o membro |

## Quando dividir

> [!sim] Divida quando
>
> Duas partes têm **ciclos diferentes**: uma API e uma ferramenta de terminal que usam as mesmas regras. Ou quando uma parte pesada quase não muda: ela fica compilada, e o resto anda mais rápido.

> [!nao] Não divida cedo demais
>
> Um projeto de duas mil linhas com nove crates dá mais trabalho que benefício. Comece com [módulos](/conceitos/modulos-em-rust). Transformar um módulo em crate depois é tranquilo.

## A parede é de verdade

Entre módulos, um `use` errado passa despercebido. Entre crates, `nucleo` **não consegue** usar o que está em `cli`: a dependência só anda num sentido, e o compilador garante. É uma boa forma de proteger a regra de negócio.

> [!atencao] Os perfis ficam na raiz
>
> `[profile.release]` escrito num membro é **ignorado**, com um aviso. Ajustes de [build](/conceitos/build-de-release-em-rust) vão no `Cargo.toml` de cima.
