> [!definicao]
>
> **WebAssembly**, ou **Wasm**, é um formato de programa que roda no navegador, no Node e em servidores, dentro de uma caixa fechada. O Rust compila para ele, e o JavaScript chama as suas funções.

> [!analogia] O cartucho de videogame
>
> O jogo vem num **cartucho**. Encaixa em qualquer aparelho daquele tipo e roda igual. E o cartucho não abre a gaveta da sua sala: só faz o que o **aparelho** deixa. O Wasm é o cartucho, e o navegador é o aparelho.

```animacao
cartucho-de-videogame-rust
```

## Preparar

```bash
rustup target add wasm32-unknown-unknown
cargo install wasm-pack
```

```toml Cargo.toml
[package]
name = "pontos"
version = "0.1.0"
edition = "2024"

[lib]
crate-type = ["cdylib", "rlib"]

[dependencies]
wasm-bindgen = "0.2"
```

```rust src/lib.rs
use wasm_bindgen::prelude::*;

/// Quantos primos existem até `limite`.
#[wasm_bindgen]
pub fn contar_primos(limite: usize) -> usize {
    let mut primo = vec![true; limite + 1];
    for n in 2..=limite {
        if primo[n] {
            for multiplo in (n * n..=limite).step_by(n) {
                primo[multiplo] = false;
            }
        }
    }
    primo.iter().skip(2).filter(|p| **p).count()
}

#[wasm_bindgen]
pub fn cumprimentar(nome: &str) -> Result<String, JsError> {
    if nome.is_empty() {
        return Err(JsError::new("faltou o nome"));
    }
    Ok(format!("Olá, {nome}!"))
}
```

O `#[wasm_bindgen]` escreve a ponte. Texto entra e sai como texto, e um `Err` vira um **erro do JavaScript**.

## Compilar e chamar

```bash
wasm-pack build --target nodejs 2>&1 | grep -E 'Done|ready'
ls pkg
```

```text
[INFO]: :-) Done in 0.25s
[INFO]: :-) Your wasm pkg is ready to publish at /projetos/pontos/pkg.
package.json
pontos.d.ts
pontos.js
pontos_bg.wasm
pontos_bg.wasm.d.ts
```

A pasta `pkg` é um pacote npm completo, com os tipos do TypeScript. No Node:

```js usar.js
const { contar_primos, cumprimentar } = require("./pkg/pontos.js");

console.log(contar_primos(1_000_000));
console.log(cumprimentar("Ana"));

try {
  cumprimentar("");
} catch (erro) {
  console.log("erro:", erro.message);
}
```

```bash
node usar.js
```

```text
78491
Olá, Ana!
erro: faltou o nome
```

## No navegador

Troque o alvo por `--target web`, e a página carrega o arquivo antes de usar:

```html index.html
<script type="module">
  import init, { contar_primos } from "./pkg/pontos.js";

  await init(); // baixa e prepara o .wasm
  document.body.textContent = contar_primos(1_000_000);
</script>
```

É preciso abrir por um servidor, e não com dois cliques no arquivo. Com Vite ou webpack, use `--target bundler`.

## O que muda lá dentro

- **Não há arquivos, rede nem threads** prontos. O que o navegador tem se usa pelas crates `web-sys` e `js-sys`.
- **`println!` não aparece** no navegador. Use `web_sys::console::log_1`.
- **Um panic** vira um erro sem explicação. A crate `console_error_panic_hook` mostra a mensagem.
- **Cada travessia custa.** Passe um bloco de dados de uma vez, em vez de chamar mil funções pequenas.

## Fora do navegador

O **WASI** é um conjunto de permissões combinadas para o Wasm em servidores: arquivos, relógio, rede. O alvo se chama `wasm32-wasip2`, e quem executa é um programa como o `wasmtime`. Cada permissão é dada na mão, o que serve bem para plugins de terceiros.

> [!sim] Boa hora
>
> Imagem, áudio, compressão, criptografia, planilhas, jogos. Ou para usar **a mesma regra** no servidor e na tela.

> [!nao] Má hora
>
> Para mudar texto e botões da página. O JavaScript já faz isso bem, e o Wasm precisaria chamá-lo de qualquer jeito.

> [!atencao] Olhe o tamanho
>
> O usuário baixa o `.wasm`. Compile com `opt-level = "z"` e `lto = true`, como em [build de release](/conceitos/build-de-release-em-rust), e evite crates grandes. Para telas inteiras em Rust, veja **Leptos** e **Dioxus**.
