> [!definicao]
>
> A **consulta rápida** do Cargo: comandos, um `Cargo.toml` de referência e que crate procurar para cada coisa.

> [!analogia] O painel da lavadora
>
> Ela tem trinta programas. Você usa **quatro**. Os outros ficam no adesivo da tampa, para o dia em que aparecer um edredom.

## Todo dia

| Comando | Faz |
| --- | --- |
| `cargo new nome` | Cria um projeto. Com `--lib`, uma biblioteca |
| `cargo check` | Confere sem gerar o programa |
| `cargo run -- a b` | Compila e roda, passando `a` e `b` |
| `cargo test nome` | Roda os testes com esse nome |
| `cargo fmt` | Arruma o formato |
| `cargo clippy --fix` | Aplica os conselhos seguros |
| `cargo doc --open` | Abre a documentação do projeto e das dependências |

## Dependências

| Comando | Faz |
| --- | --- |
| `cargo add serde -F derive` | Acrescenta, com a [feature](/conceitos/features-do-cargo) |
| `cargo add --dev proptest` | Só para testes |
| `cargo remove serde` | Tira |
| `cargo update` | Sobe dentro do que o `Cargo.toml` permite |
| `cargo tree` | Mostra a árvore |
| `cargo tree -i syn` | Quem trouxe a `syn`? |
| `cargo tree -d` | Quem está em duas versões? |
| `cargo audit` | Procura [falhas conhecidas](/conceitos/seguranca-das-dependencias-em-rust). Instalado à parte |

## Entregar

| Comando | Faz |
| --- | --- |
| `cargo build --release --locked` | A versão final, com as versões do `Cargo.lock` |
| `cargo install --path .` | Instala o programa no seu computador |
| `cargo publish --dry-run` | Ensaia a publicação no crates.io |
| `cargo clean` | Apaga a pasta `target` |

## Opções que servem em quase tudo

| Opção | Faz |
| --- | --- |
| `-p nome` | Só essa crate do [workspace](/conceitos/workspaces-do-cargo) |
| `--workspace` | Todas |
| `--all-features` | Liga todas as features |
| `--no-default-features` | Desliga as que vêm ligadas |
| `--all-targets` | Inclui testes, exemplos e benchmarks |
| `--target ALVO` | [Para outro sistema](/conceitos/compilacao-cruzada-em-rust) |
| `-q` e `-v` | Menos conversa, mais conversa |

## Um Cargo.toml comentado

```toml Cargo.toml
[package]
name = "modelo"
version = "0.1.0"
edition = "2024"
rust-version = "1.90"   # o Rust mais antigo aceito
publish = false         # não vai para o crates.io

[dependencies]
serde = { version = "1", features = ["derive"] }
rand = { version = "0.10", optional = true }

[dev-dependencies]      # só nos testes
tempfile = "3"

[features]
default = []
sorteio = ["dep:rand"]  # liga a dependência opcional

[lints.rust]
unsafe_code = "forbid"

[profile.release]
lto = true
codegen-units = 1
strip = true
```



## Que crate procurar

| Preciso de | Crate |
| --- | --- |
| JSON e outros formatos | [`serde`](/conceitos/serde), `serde_json`, `toml` |
| Argumentos do terminal | [`clap`](/conceitos/clap) |
| Erros, num programa | [`anyhow`](/conceitos/anyhow) |
| Erros, numa biblioteca | [`thiserror`](/conceitos/thiserror) |
| Logs | [`tracing`](/conceitos/tracing-em-rust) |
| Async | [`tokio`](/conceitos/tokio) |
| Servidor web | [`axum`](/conceitos/axum) |
| Chamar APIs | [`reqwest`](/conceitos/cliente-http-em-rust) |
| Banco de dados | [`sqlx`](/conceitos/sqlx), `diesel`, `sea-orm` |
| Paralelo em listas | `rayon` |
| Datas e fusos | `jiff`, `chrono` |
| Sorteio | `rand` |
| Id único | `uuid` |
| Expressão regular | `regex` |
| Telas no terminal | `ratatui` |
| Programa com janela | `tauri`, `egui` |

> [!atencao] Como escolher uma crate
>
> Olhe a data da última versão, quantos projetos usam e se a documentação tem exemplos. O site `lib.rs` organiza por assunto. E pergunte antes: a biblioteca padrão já não faz isso?
