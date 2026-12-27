> [!definicao]
>
> Uma **crate** é a unidade de código que o compilador monta de uma vez: um **programa** ou uma **biblioteca**. O arquivo `Cargo.toml` descreve o seu pacote e de quais crates ele depende.

> [!analogia] A receita que usa massa pronta
>
> A torta pede “massa folhada, **marca X, linha 1**”. Qualquer lote da linha 1 serve: o fabricante prometeu não mudar o sabor. A linha 2 é outro produto, e trocar exige provar de novo. As versões das crates seguem essa promessa.

```animacao
massa-pronta-rust
```

## Programa e biblioteca

| Arquivo | Vira |
| --- | --- |
| `src/main.rs` | Um executável |
| `src/lib.rs` | Uma biblioteca, que outros podem usar |
| `src/bin/outro.rs` | Mais um executável |

Um pacote pode ter **os dois**. É um arranjo muito usado: a lógica na `lib.rs`, e uma `main.rs` curtinha, que só chama. Assim os [testes de integração](/conceitos/testes-de-integracao-em-rust) alcançam tudo.

```toml Cargo.toml
[package]
name = "livraria"
version = "0.1.0"
edition = "2024"
```

```rust src/lib.rs
pub fn com_desconto(centavos: u32, porcento: u32) -> u32 {
    centavos - centavos * porcento / 100
}
```

```rust src/main.rs
fn main() {
    println!("{}", livraria::com_desconto(5000, 10));
}
```

```bash
cargo run -q
```

```text
4500
```

A `main.rs` usa a biblioteca pelo **nome do pacote**, como se fosse de outra pessoa.

## Os três números

Uma versão como `1.4.2` segue o *SemVer*, versionamento com significado:

- **1** — mudança que **quebra** quem usa.
- **4** — novidade que não quebra.
- **2** — correção.

| No Cargo.toml | Aceita |
| --- | --- |
| `serde = "1.0.200"` | De 1.0.200 até antes da 2.0.0 |
| `rand = "0.10"` | De 0.10.0 até antes da **0.11** |
| `x = "=1.4.2"` | Só essa |
| `x = "1.4, <1.8"` | Uma faixa |

Repare no `0.10`: antes da versão 1, o **segundo** número é o que quebra.

## O papel do Cargo.lock

O `Cargo.toml` diz o que **serve**. O `Cargo.lock` diz o que **foi usado**. Sem mexer nele, todo mundo compila com as mesmas versões, hoje e daqui a um ano.

```bash
cargo add rand@0.10 -q
cargo tree --depth 1
```

```text
livraria v0.1.0 (/projetos/livraria)
└── rand v0.10.5
```

- **`cargo update`** — sobe o lock até o máximo que as regras permitem.
- **`cargo tree`** — mostra quem trouxe quem. Com `-i nome`, responde “por que esta crate está aqui?”.
- **`cargo tree -d`** — lista crates repetidas em versões diferentes.


## Outras origens

```toml Cargo.toml
[dependencies]
desconto = { path = "../desconto" }
regex = { git = "https://github.com/rust-lang/regex", tag = "1.13.2" }

[dev-dependencies]
proptest = "1"

[build-dependencies]
cc = "1"
```

`dev-dependencies` só entram nos testes e exemplos. `build-dependencies` servem ao `build.rs`, um programinha que roda **antes** da compilação.

> [!sim] Escolher uma crate
>
> Olhe em `crates.io` e em `docs.rs`: a última atualização, a documentação, quantas outras dependem dela. Uma dependência é código de alguém rodando no seu programa.

> [!atencao] Duas versões convivem
>
> Se uma crate pede `rand 0.9` e outra, `0.10`, o Cargo leva **as duas**. O programa funciona, e um tipo de uma não serve onde pedem o da outra. Se um erro disser “expected `Rng`, found `Rng`”, rode `cargo tree -d`.
