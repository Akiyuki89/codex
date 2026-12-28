> [!definicao]
>
> Uma **macro procedural** é uma **função Rust que roda durante a compilação**. Ela recebe o código da sua struct, lê os campos e devolve código novo. É assim que `#[derive(Serialize)]` funciona.

> [!analogia] O escrivão do cartório
>
> Você entrega os documentos. O escrivão **lê** nome, data e endereço e **redige** a escritura completa, no formato certo. A carta com lacunas do `macro_rules!` só preenche. O escrivão entende o que leu e decide o que escrever.

```animacao
escrivao-do-cartorio-rust
```

## Os três tipos

| Tipo | Uso | Exemplo |
| --- | --- | --- |
| **derive** | Acrescenta código ao tipo | `#[derive(Serialize)]` |
| **atributo** | Transforma o item | `#[tokio::main]` |
| **de função** | Parece uma chamada | `sqlx::query!(…)` |

## Um derive do zero

Queremos `#[derive(Campos)]`, que conta os nomes dos campos de uma struct. A macro precisa ficar na **sua própria crate**, então são duas:

```arvore
ficha
├── Cargo.toml
├── src
│   └── main.rs      # quem usa
└── campos-derive
    ├── Cargo.toml   # proc-macro = true
    └── src
        └── lib.rs   # a macro
```

```toml campos-derive/Cargo.toml
[package]
name = "campos-derive"
version = "0.1.0"
edition = "2024"

[lib]
proc-macro = true

[dependencies]
quote = "1"
syn = "3"
```

```toml Cargo.toml
[package]
name = "ficha"
version = "0.1.0"
edition = "2024"

[workspace]
members = ["campos-derive"]

[dependencies]
campos-derive = { path = "campos-derive" }
```

```rust campos-derive/src/lib.rs
use proc_macro::TokenStream;
use quote::quote;
use syn::{Data, DeriveInput, parse_macro_input};

#[proc_macro_derive(Campos)]
pub fn derive_campos(entrada: TokenStream) -> TokenStream {
    // 1. ler: vira uma árvore com nome, campos, tipos
    let tipo = parse_macro_input!(entrada as DeriveInput);
    let nome = &tipo.ident;

    let Data::Struct(dados) = &tipo.data else {
        let erro = syn::Error::new_spanned(nome, "Campos só funciona em struct");
        return erro.into_compile_error().into();
    };
    let campos = dados
        .fields
        .iter()
        .filter_map(|c| c.ident.as_ref())
        .map(|i| i.to_string());

    // 2. escrever: o que está em quote! é o código que sai
    quote! {
        impl #nome {
            pub const CAMPOS: &'static [&'static str] = &[#(#campos),*];
        }
    }
    .into()
}
```

```rust src/main.rs
use campos_derive::Campos;

#[allow(dead_code)]
#[derive(Campos)]
struct Livro {
    titulo: String,
    autor: String,
    paginas: u32,
}

fn main() {
    println!("{:?}", Livro::CAMPOS);
}
```

```bash
cargo run -q
```

```text
["titulo", "autor", "paginas"]
```

- **`syn`** transforma o código numa árvore que você consegue percorrer.
- **`quote!`** faz o contrário. `#nome` encaixa um valor, e `#( … ),*` repete.
- **`into_compile_error`** mostra um erro bonito, no lugar certo do código de quem usa.

## O erro que você escreveu

Num `enum`, a mensagem é a nossa:

```rust src/main.rs
use campos_derive::Campos;

#[derive(Campos)]
enum Cor {
    Azul,
}

fn main() {}
```

```bash
cargo check -q 2>&1 | head -5
```

```text
error: Campos só funciona em struct
 --> src/main.rs:4:6
  |
4 | enum Cor {
  |      ^^^
```

## O preço

- `syn` e `quote` entram na compilação de quem usa a sua crate.
- A macro roda **com as suas permissões** na hora de compilar: pode ler arquivos e usar a rede. Só use macros de crates em que você confia. Veja [segurança das dependências](/conceitos/seguranca-das-dependencias-em-rust).

> [!sim] Boa hora
>
> Muitas structs, todas precisando do mesmo código, que depende dos **campos** de cada uma.

> [!nao] Má hora
>
> Para três tipos, escreva à mão ou use `macro_rules!`. E veja antes se já existe: `derive_more`, `strum` e `bon` cobrem muitos casos.

> [!atencao] Teste o que não compila
>
> A crate `trybuild` confere se o código errado de quem usa a macro mostra a mensagem que você planejou. É a única forma de não quebrar os erros sem perceber.
