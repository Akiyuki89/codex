> [!definicao]
>
> O **Cargo** é o gerente do projeto Rust. Ele chama o compilador, baixa bibliotecas, roda testes e gera documentação, sempre com o mesmo formato de comando.

> [!analogia] O mestre de obras
>
> Você não liga para o pedreiro, para o eletricista e para a loja de tijolo. Fala com o **mestre de obras**: “confere a planta”, “levanta a parede”, “entrega pronta”. Ele sabe quem chamar e em que ordem.

```animacao
mestre-de-obras-cargo
```

## Os comandos de todo dia

| Comando | O que faz | Quando |
| --- | --- | --- |
| `cargo check` | Confere se compila, sem montar o executável | A toda hora, enquanto escreve |
| `cargo run` | Compila e executa | Para ver funcionando |
| `cargo test` | Roda os [testes](/conceitos/testes-unitarios-em-rust) | Antes de entregar |
| `cargo fmt` | Arruma o formato do código | Antes de salvar no Git |
| `cargo clippy` | Dá conselhos | Antes de entregar |
| `cargo build --release` | Monta a versão final, otimizada | Para publicar |

O `check` é mais rápido que o `build` porque pula a última etapa, a de gerar o programa.

## Adicionar uma biblioteca

Em Rust, uma biblioteca se chama **crate** (caixote). Elas ficam no `crates.io`. Vamos usar a `rand`, que sorteia números:



```bash
cargo add rand -q
cat Cargo.toml
```

```text
[package]
name = "sorteio"
version = "0.1.0"
edition = "2024"

[dependencies]
rand = "0.10.5"
```

O comando escreveu a última linha por você. Agora use a crate:

```rust src/main.rs
fn main() {
    let dado = rand::random_range(1..=6);
    println!("Saiu um número entre 1 e 6? {}", (1..=6).contains(&dado));
}
```

```bash
cargo run -q
```

```text
Saiu um número entre 1 e 6? true
```

O `-q` vem de *quiet*, quieto: esconde as mensagens de compilação.

## O Cargo.lock

Na primeira compilação surge o arquivo `Cargo.lock`. Ele é a **nota fiscal**: anota a versão exata de cada crate, inclusive as que vieram de carona. Guarde no Git, e todos do time montam com as mesmas peças.

## Mandar opções ao seu programa

O que vem antes de `--` é para o Cargo. O que vem depois é para o seu programa:


```rust src/main.rs
fn main() {
    let nome = std::env::args().nth(1).unwrap_or("visitante".to_string());
    println!("Bem-vindo, {nome}!");
}
```

```bash
cargo run -q
cargo run -q -- Bia
```

```text
Bem-vindo, visitante!
Bem-vindo, Bia!
```

## A pasta target

Tudo o que é gerado mora em `target`. Ela cresce bastante. Pode apagar sem medo com `cargo clean`: a próxima compilação só demora mais.

> [!sim] Um ciclo confortável
>
> Escreva um pouco, rode `cargo check`, corrija. Quando fizer sentido, `cargo run`. Erros pequenos e frequentes são mais tranquilos que vinte de uma vez.

> [!atencao] Rápido só com release
>
> O `cargo run` comum gera uma versão de **desenvolvimento**: compila depressa e roda devagar. Nunca meça velocidade com ela. Use `cargo run --release`. O motivo está em [build de release](/conceitos/build-de-release-em-rust).
