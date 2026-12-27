> [!definicao]
>
> O **build de release** é a compilação feita para **usar**, e não para testar. O compilador gasta mais tempo e entrega um programa menor e bem mais rápido.

> [!analogia] O rascunho e a impressão
>
> Enquanto escreve, você imprime no modo **rascunho**: sai logo, com a tinta fraca. Para entregar o trabalho, escolhe **qualidade máxima**: demora mais, e fica bonito. O texto é o mesmo nos dois.

```animacao
rascunho-e-impressao-rust
```

## Os dois perfis

| | `cargo build` | `cargo build --release` |
| --- | --- | --- |
| Compila | Rápido | Devagar |
| Roda | Devagar | Rápido |
| Conta que estoura | Panic | Dá a volta, sem avisar |
| `debug_assert!` | Confere | Ignora |
| Sai em | `target/debug` | `target/release` |

Repare na terceira linha. Se uma conta **pode** estourar, use [`checked_add`](/conceitos/tipos-basicos-em-rust), e não a sorte.

## Ajustar o perfil

```toml Cargo.toml
[package]
name = "numeros"
version = "1.4.0"
edition = "2024"

[dependencies]
regex = "1"
serde_json = "1"

[profile.release]
lto = true
codegen-units = 1
strip = true
trim-paths = "object"
```

```rust src/main.rs
use regex::Regex;

fn main() {
    let texto = std::env::args().nth(1).unwrap_or_default();
    let digitos = Regex::new(r"\d+").expect("expressão válida");
    let achados: Vec<&str> = digitos.find_iter(&texto).map(|m| m.as_str()).collect();
    println!(
        "{}",
        serde_json::json!({ "versao": env!("CARGO_PKG_VERSION"), "numeros": achados })
    );
}
```

- **`lto`** — otimiza o programa e as dependências **juntos**, no fim.
- **`codegen-units = 1`** — não divide a crate em partes. Compila mais devagar, otimiza melhor.
- **`strip`** — tira os nomes internos das funções.
- **`trim-paths`** — tira do arquivo os caminhos das pastas do seu computador. Existe desde o Rust 1.101.

O `env!("CARGO_PKG_VERSION")` grava a versão do `Cargo.toml` dentro do programa.

## Quanto muda

O mesmo programa, em quatro compilações. As variáveis `CARGO_PROFILE_…` trocam uma opção sem editar o arquivo:

```bash
tamanho() { printf '%-22s %5d KB\n' "$1" $(($(stat -c %s "$2") / 1024)); }

cargo build -q
tamanho "desenvolvimento" /target/debug/numeros

export CARGO_PROFILE_RELEASE_LTO=false CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16
CARGO_PROFILE_RELEASE_STRIP=false cargo build -q --release
tamanho "release sem ajustes" /target/release/numeros

cargo build -q --release
tamanho "com strip" /target/release/numeros

unset CARGO_PROFILE_RELEASE_LTO CARGO_PROFILE_RELEASE_CODEGEN_UNITS
cargo build -q --release
tamanho "com tudo" /target/release/numeros
/target/release/numeros "sala 12, 3 cadeiras"
```

```text
desenvolvimento        21796 KB
release sem ajustes     6865 KB
com strip               2087 KB
com tudo                1709 KB
{"numeros":["12","3"],"versao":"1.4.0"}
```

## Quando o tamanho manda

Para [WebAssembly](/conceitos/rust-no-webassembly) e aparelhos pequenos, há mais duas opções:

```toml Cargo.toml
[profile.release]
opt-level = "z"   # prefere pequeno a rápido
panic = "abort"   # num panic, encerra direto
```

> [!nao] `panic = "abort"` num servidor
>
> Sem ele, um panic derruba só a [tarefa](/conceitos/tarefas-do-tokio), e os outros pedidos seguem. Com ele, cai **o processo inteiro**.

## Um perfil do meio

Se a versão de desenvolvimento está lenta demais para usar, otimize **só as dependências**. Elas compilam uma vez, e o seu código continua rápido de recompilar:

```toml Cargo.toml
[profile.dev.package."*"]
opt-level = 2
```

## Antes de publicar

**Conferência**

```fluxo
Suba a versão no Cargo.toml
cargo test --locked
cargo build --release --locked
Rode o arquivo pronto uma vez
Guarde os símbolos, se precisar investigar quedas
```

O `--locked` garante as mesmas versões do `Cargo.lock`. Sem os símbolos, a pilha de um panic mostra só endereços.

> [!sim] Comece pelo padrão
>
> O `--release` puro já é bom. Acrescente `strip` sempre, e `lto` com `codegen-units = 1` se a demora na compilação não atrapalhar.

> [!atencao] Meça o ganho
>
> `lto` pode ajudar muito ou quase nada, conforme o programa. Compare com um [benchmark](/conceitos/benchmarks-em-rust) antes de aceitar uma compilação bem mais longa.
