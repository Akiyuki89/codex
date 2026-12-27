> [!definicao]
>
> Um **projeto Rust** é uma pasta com um arquivo de configuração, o `Cargo.toml`, e o código dentro de `src`. O comando `cargo new` cria tudo isso pronto para rodar.

> [!analogia] O bolo de caixinha
>
> O primeiro bolo não começa moendo trigo. Você abre a **caixinha**, segue as instruções e sente o cheiro em meia hora. Depois troca o recheio, muda a cobertura e entende o papel de cada ingrediente. O `cargo new` é a caixinha: funciona antes de você mudar qualquer coisa.

```animacao
bolo-de-caixinha-rust
```

## Criar

```bash
rm -rf ola
cargo new ola
```

```text
    Creating binary (application) `ola` package
note: see more `Cargo.toml` keys and their definitions at https://doc.rust-lang.org/cargo/reference/manifest.html
```

O resultado é esta pasta:

```arvore
ola
├── Cargo.toml   # nome, versão e dependências
└── src
    └── main.rs  # o programa
```

O Cargo também prepara um repositório Git, com um `.gitignore` que deixa de fora a pasta `target`.

## O programa que já veio

```rust src/main.rs
fn main() {
    println!("Hello, world!");
}
```

```text
Hello, world!
```

Peça por peça:

- **`fn`** — vem de *function*. Cria uma função, um bloco de instruções com nome.
- **`main`** — o nome combinado. O programa sempre começa por ela.
- **`{ }`** — as chaves guardam o que a função faz.
- **`println!`** — escreve uma linha na tela. O `!` avisa que é uma **macro**, um código que escreve código. Por enquanto, use como se fosse uma função.
- **`;`** — termina a instrução, como um ponto final.

## Rodar

Entre na pasta e rode:

```bash
cd ola
cargo run
```

```text
   Compiling ola v0.1.0 (/projetos/ola)
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.24s
     Running `target/debug/ola`
Hello, world!
```

Três coisas aconteceram: o Cargo **compilou**, disse onde pôs o executável (`target/debug/ola`) e o **executou**.

## Mudar

Troque o conteúdo do arquivo e rode de novo:

```rust src/main.rs
fn main() {
    let nome = "Ana";
    println!("Olá, {nome}!");
    println!("Daqui a 5 anos será {}.", 2026 + 5);
}
```

```text
Olá, Ana!
Daqui a 5 anos será 2031.
```

O que está entre chaves, dentro do texto, é trocado pelo valor. Há muito mais truques em [formatação com println!](/conceitos/formatacao-com-println).

## O Cargo.toml

```toml Cargo.toml
[package]
name = "ola"
version = "0.1.0"
edition = "2024"

[dependencies]
```

`name` é o nome do executável. `edition` é a [edição](/conceitos/edicoes-do-rust) da linguagem. Embaixo de `[dependencies]` entram as bibliotecas de outras pessoas.


> [!atencao] Dois jeitos de ler os exemplos
>
> Daqui para a frente, exemplos com `fn main` são programas completos: cole no `src/main.rs` e rode. Os que não têm `fn main` são trechos: ponha dentro das chaves da `main`. Todos foram executados, e a caixa logo abaixo mostra a saída de verdade.
