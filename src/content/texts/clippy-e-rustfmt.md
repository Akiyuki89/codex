> [!definicao]
>
> **rustfmt** arruma a **aparência** do código: espaços, quebras, ordem dos `use`. **Clippy** lê o código e dá **conselhos**: defeitos prováveis, desperdícios e jeitos mais claros de escrever.

> [!analogia] O passador e o revisor
>
> Antes de sair para a entrevista, o **passador** alisa a camisa: não opina, só alisa. O **revisor** lê o seu currículo e diz: “esta frase está confusa, e aqui você repetiu a data”. Um cuida do amassado. O outro, do conteúdo.

```animacao
passador-e-revisor-rust
```

## rustfmt


```rust src/main.rs
fn main(){
  let nomes=vec!["Ana","Bia"];
    for i in 0..nomes.len(){ println!("{}",nomes[i]); }
    let vazia = nomes.len()==0;
    if vazia==true { println!("ninguém") }
}
```

```bash
cargo fmt
cat src/main.rs
```

```text
fn main() {
    let nomes = vec!["Ana", "Bia"];
    for i in 0..nomes.len() {
        println!("{}", nomes[i]);
    }
    let vazia = nomes.len() == 0;
    if vazia == true {
        println!("ninguém")
    }
}
```

Você quase não configura nada, e essa é a vantagem: todo projeto Rust tem a mesma cara. No editor, ligue **formatar ao salvar** e esqueça o assunto.

## Clippy

O código acima funciona. O Clippy tem quatro comentários:

```bash
cargo clippy 2>&1 | grep -E '^(warning|help)|-->' | grep -v generated
```

```text
warning: the loop variable `i` is only used to index `nomes`
 --> src/main.rs:3:14
 --> src/main.rs:4:24
help: consider using an iterator
warning: length comparison to zero
 --> src/main.rs:6:17
warning: equality checks against true are unnecessary
 --> src/main.rs:7:8
warning: useless use of `vec!`
 --> src/main.rs:2:17
```

Cada conselho completo traz o trecho, a sugestão e um link com a explicação. Muitos se aplicam sozinhos:

```bash
cargo clippy --fix --allow-no-vcs -q 2>/dev/null
cat src/main.rs
```

```text
fn main() {
    let nomes = ["Ana", "Bia"];
    for i in 0..nomes.len() {
        println!("{}", nomes[i]);
    }
    let vazia = nomes.is_empty();
    if vazia {
        println!("ninguém")
    }
}
```

O laço ficou como estava: para ele, o Clippy só sugere, e quem troca é você. Leia sempre o que mudou antes de aceitar. Sugestão não é ordem.

## Escolher o rigor

No `Cargo.toml`:

```toml Cargo.toml
[lints.rust]
unsafe_code = "forbid"

[lints.clippy]
pedantic = { level = "warn", priority = -1 }
unwrap_used = "warn"
module_name_repetitions = "allow"
```

| Nível | Faz |
| --- | --- |
| `allow` | Silencia |
| `warn` | Avisa |
| `deny` | Não compila |
| `forbid` | Não compila, e ninguém abre exceção |

`pedantic` é um grupo exigente, bom para aprender. A prioridade `-1` deixa as linhas de baixo mandarem mais que o grupo.

Para uma exceção pontual, prefira `expect` a `allow`: ele avisa quando a exceção **deixa de ser necessária**.

```rust
#[expect(clippy::approx_constant, reason = "a prova pede 3.14, e não PI")]
let pi_da_prova = 3.14;
println!("{pi_da_prova}");
```

```text
3.14
```

## Na CI

O servidor confere a cada mudança, para ninguém depender da memória:

```yaml .github/workflows/ci.yml
name: ci
on:
  push:
    branches: [main]
  pull_request:

env:
  CARGO_BUILD_WARNINGS: deny

jobs:
  conferir:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: rustup toolchain install stable --profile minimal -c rustfmt,clippy
      - uses: Swatinem/rust-cache@v2
      - run: cargo fmt --check
      - run: cargo clippy --all-targets --all-features --locked
      - run: cargo test --all-features --locked
```

- **`CARGO_BUILD_WARNINGS: deny`** — aviso vira erro, só ali. Existe desde o Rust 1.97. Antes, usava-se `clippy -- -D warnings`.
- **`rust-cache`** — guarda as dependências compiladas de uma execução para outra.
- **`--locked`** — falha se o `Cargo.lock` estiver desatualizado.

A ideia geral de esteira está em [CI no pull request](/conceitos/ci-no-pull-request).

> [!nao] Avisos como erro no computador de todos
>
> `#![deny(warnings)]` no código quebra o projeto quando sai um Rust novo, com um conselho novo. Deixe o rigor na CI.

> [!atencao] Um motivo por exceção
>
> Todo `allow` ou `expect` merece um `reason`. Daqui a seis meses, a pergunta será “por que isto está aqui?”, e a resposta já estará na linha.
