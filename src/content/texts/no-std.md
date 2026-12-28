> [!definicao]
>
> Uma crate **`no_std`** não usa a biblioteca padrão completa. Usa só o **`core`**, a parte que não depende de sistema operacional. É o que permite rodar Rust num chip de poucos kilobytes.

> [!analogia] O acampamento
>
> Em casa, há geladeira, fogão e água na torneira. No **acampamento**, há o que coube na mochila: um canivete, uma panela, fósforo. Dá para cozinhar. Só não dá para abrir a geladeira, porque ela não está lá.

```animacao
mochila-do-acampamento-rust
```

## As três camadas

| Camada | Precisa de | Traz |
| --- | --- | --- |
| **`core`** | Nada | `Option`, `Result`, iteradores, números, `&str` |
| **`alloc`** | Um [heap](/conceitos/pilha-e-heap-em-rust) | `Vec`, `String`, `Box`, `Arc` |
| **`std`** | Um sistema operacional | Arquivos, rede, threads, relógio, `HashMap` |

No dia a dia, `std` mostra tudo junto. `std::option::Option` **é** o `core::option::Option`.

## Uma crate sem std


```rust src/lib.rs
#![no_std]

/// Guarda as últimas `N` leituras, sem pedir memória nenhuma.
pub struct Leituras<const N: usize> {
    valores: [i16; N],
    total: usize,
}

impl<const N: usize> Leituras<N> {
    pub const fn nova() -> Self {
        Self {
            valores: [0; N],
            total: 0,
        }
    }

    pub fn anotar(&mut self, valor: i16) {
        self.valores[self.total % N] = valor; // a mais velha dá lugar
        self.total += 1;
    }

    pub fn media(&self) -> Option<i32> {
        let usadas = self.total.min(N);
        let soma: i32 = self.valores[..usadas].iter().map(|v| i32::from(*v)).sum();
        (usadas > 0).then(|| soma / usadas as i32)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_leitura_mais_velha_sai() {
        let mut l = Leituras::<3>::nova();
        assert_eq!(l.media(), None);
        for v in [90, 20, 21, 22] {
            l.anotar(v);
        }
        assert_eq!(l.media(), Some(21));
    }
}
```

Sem `Vec`, o tamanho fica no tipo, com [const generics](/conceitos/const-generics).

Os testes rodam no **seu computador**, que tem `std`. E a mesma crate compila para um chip Cortex-M4:

```bash
cargo test -q --lib 2>&1 | grep result
rustup target add thumbv7em-none-eabihf 2>/dev/null
cargo build --target thumbv7em-none-eabihf 2>&1 | grep Finished
```

```text
test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
    Finished `dev` profile [unoptimized + debuginfo] target(s) in 0.05s
```

O `none` no nome do alvo quer dizer: **nenhum** sistema operacional.

## Se você esquecer


```rust src/lib.rs
#![no_std]

pub fn ultima_leitura() -> usize {
    std::fs::read("leituras.txt").map_or(0, |b| b.len())
}
```

```bash
cargo check -q
```

```text
error[E0433]: cannot find module or crate `std` in this scope
 --> src/lib.rs:4:5
  |
4 |     std::fs::read("leituras.txt").map_or(0, |b| b.len())
  |     ^^^ use of unresolved module or unlinked crate `std`
  |
  = help: if you wanted to use a crate named `std`, use `cargo add std` to add it to your `Cargo.toml`
```

Não há pasta nem arquivo num chip. A geladeira não veio.

## Um programa inteiro para o chip

Um executável precisa ainda de três coisas que o sistema dava de graça: por onde começar, o que fazer num panic e como falar com os pinos. As crates cuidam disso:

- **Embassy** — [async](/conceitos/async-em-rust) para chips. Cada tarefa espera um botão ou um sensor, e o chip dorme enquanto isso.
- **embedded-hal** — traits comuns. Um sensor escrito para ela funciona em chips de marcas diferentes.
- **esp-hal**, **embassy-stm32**, **embassy-rp** — a ponte para cada família: ESP32, STM32, Raspberry Pi Pico.
- **probe-rs** — grava o programa e mostra os logs. **defmt** faz logs que ocupam pouco.
- **heapless** — `Vec` e `String` com tamanho máximo fixo, sem heap.

> [!sim] Também serve a bibliotecas
>
> Um leitor de formato que não abre arquivos pode ser `no_std` e funcionar em chips, em [WebAssembly](/conceitos/rust-no-webassembly) e no servidor. É comum ter `std` como uma [feature](/conceitos/features-do-cargo) ligada por padrão.

> [!nao] Raspberry Pi comum
>
> O modelo com Linux tem sistema operacional. Ali é Rust normal, com `std`. Quem não tem é o **Pico**.

> [!atencao] Por onde começar
>
> Uma placa Raspberry Pi Pico 2 ou ESP32-C3 custa pouco, e os exemplos do Embassy para as duas são completos. O primeiro programa é sempre o mesmo: piscar uma luz.
