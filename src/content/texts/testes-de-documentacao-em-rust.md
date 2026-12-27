> [!definicao]
>
> Um **comentário de documentação** começa com `///` e vira uma página na web. Se ele traz um exemplo de código, o `cargo test` o **executa**. O nome disso é **doctest**.

> [!analogia] A receita na embalagem
>
> Na caixa do bolo está escrito: “3 ovos, 200 ml de leite, 40 minutos”. Se a fábrica muda a fórmula e **esquece a embalagem**, todo mundo erra o bolo. Uma fábrica séria **assa um bolo pela embalagem** a cada lote. É o doctest.

```animacao
receita-na-embalagem-rust
```

## Escrever


```rust src/lib.rs
//! Funções pequenas para arrumar textos.

/// Corta o texto em até `limite` letras e põe reticências se cortou.
///
/// Conta letras, e não bytes: acentos não estragam o corte.
///
/// # Exemplos
///
/// ```
/// use texto_util::resumir;
///
/// assert_eq!(resumir("coração", 4), "cora…");
/// assert_eq!(resumir("oi", 4), "oi");
/// ```
///
/// # Panics
///
/// Se `limite` for zero.
///
/// ```should_panic
/// texto_util::resumir("oi", 0);
/// ```
pub fn resumir(texto: &str, limite: usize) -> String {
    assert!(limite > 0, "o limite precisa ser maior que zero");
    if texto.chars().count() <= limite {
        return texto.to_string();
    }
    texto.chars().take(limite).chain(['…']).collect()
}
```

```bash
cargo test --doc
```

```text
   Compiling texto-util v0.1.0 (/projetos/texto-util)
    Finished `test` profile [unoptimized + debuginfo] target(s) in 5.27s
   Doc-tests texto_util

running 2 tests
test src/lib.rs - resumir (line 20) - should panic ... ok
test src/lib.rs - resumir (line 9) ... ok

test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s

all doctests ran in 0.19s; merged doctests compilation took 0.19s
```

- **`///`** documenta o que vem **abaixo**.
- **`//!`** documenta o arquivo ou a crate inteira, por dentro.
- O exemplo usa a crate pelo nome, como quem está de fora. O hífen de `texto-util` vira sublinhado no código.

## Ver a página

`cargo doc --open` gera o site e o abre no navegador, no mesmo visual de toda crate. Quando você publica no `crates.io`, o site `docs.rs` faz isso sozinho.

## As seções combinadas

| Título | Conta |
| --- | --- |
| `# Exemplos` ou `# Examples` | Como se usa |
| `# Panics` | Quando o programa para |
| `# Errors` | Que erros a função devolve |
| `# Safety` | O que garantir para usar algo [`unsafe`](/conceitos/unsafe-em-rust) |

O Clippy conhece os nomes em inglês e, no modo mais exigente, cobra os três últimos.

## Links entre itens

Escreva o nome entre colchetes, e o rustdoc acha a página: `Veja também [resumir]` ou ``[`Vec::push`]``. Se o item sumir, `cargo doc` avisa do link quebrado.

## Controlar o exemplo

| Marca depois das crases | Faz |
| --- | --- |
| `should_panic` | Precisa parar com panic |
| `no_run` | Compila, e não executa: rede, servidor |
| `compile_fail` | Precisa **não** compilar |
| `ignore` | Nem compila. Evite |
| `text` | Não é código Rust |

Uma linha que começa com `# ` dentro do exemplo é **executada, e não aparece** na página. Serve para esconder preparação que só atrapalharia a leitura.

> [!sim] Documente o porquê e os limites
>
> “Soma dois números” em cima de `somar` não ajuda. “Devolve `None` se passar do máximo” ajuda.

> [!atencao] Só existe em bibliotecas
>
> Doctests não rodam em crates que só têm `main.rs`. É mais um motivo para pôr a lógica em `lib.rs`. E, para cobrar documentação de tudo o que é público, há `#![warn(missing_docs)]` no alto da crate.
