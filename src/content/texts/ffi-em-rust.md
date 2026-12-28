> [!definicao]
>
> **FFI** (*foreign function interface*) é a ponte entre linguagens. Quase todas sabem falar “o jeito do C” de chamar funções. O Rust também, dos dois lados: chama e é chamado.

> [!analogia] O adaptador de tomada
>
> O aparelho é brasileiro, e a parede é de outro país. A energia é a mesma, só o **encaixe** muda. O adaptador liga os dois. Mas ele não confere a voltagem: isso é com você.

```animacao
adaptador-de-tomada-rust
```

## Rust chamando C

A função `strlen` já vem com o sistema. Basta dizer que ela existe:

```rust
use std::ffi::{CStr, c_char};

unsafe extern "C" {
    fn strlen(texto: *const c_char) -> usize;
}

fn tamanho(texto: &CStr) -> usize {
    // SAFETY: um CStr sempre termina em zero, que é o que strlen procura
    unsafe { strlen(texto.as_ptr()) }
}

println!("{}", tamanho(c"biblioteca"));
```

```text
10
```

- **`unsafe extern "C"`** — a lista do que existe do outro lado. Se você escrever um tipo errado aqui, ninguém avisa.
- **`c"biblioteca"`** — um texto no formato do C, que termina com um byte zero. A `String` do Rust não termina assim.
- **`tamanho`** — a função segura que embrulha a perigosa. O resto do programa só conhece essa.

## C chamando Rust

```toml Cargo.toml
[package]
name = "juros"
version = "0.1.0"
edition = "2024"

[lib]
crate-type = ["cdylib"]
```

```rust src/lib.rs
#[unsafe(no_mangle)]
pub extern "C" fn com_juros(centavos: u64, por_cento: u32) -> u64 {
    centavos + centavos * u64::from(por_cento) / 100
}
```

- **`cdylib`** — gera uma biblioteca comum do sistema: `.so`, `.dll` ou `.dylib`.
- **`no_mangle`** — mantém o nome `com_juros`. Sem isso, o compilador troca por um nome longo.

Do outro lado, um programa em C:

```c programa.c
#include <stdint.h>
#include <stdio.h>

uint64_t com_juros(uint64_t centavos, uint32_t por_cento);

int main(void) {
    printf("%lu\n", com_juros(10000, 5));
}
```

```bash
cargo build -q --release
gcc programa.c -L /target/release -ljuros -o /tmp/programa
LD_LIBRARY_PATH=/target/release /tmp/programa
```

```text
10500
```

## E Python?

A mesma biblioteca serve, sem uma linha a mais:

```bash
python3 -c "
import ctypes
lib = ctypes.CDLL('/target/release/libjuros.so')
lib.com_juros.argtypes = [ctypes.c_uint64, ctypes.c_uint32]
lib.com_juros.restype = ctypes.c_uint64
print(lib.com_juros(10000, 5))
"
```

```text
10500
```

Para um projeto de verdade, há crates que cuidam dos tipos e dos erros:

| Linguagem | Crate |
| --- | --- |
| Python | `pyo3`, com o `maturin` |
| Node.js | `napi` |
| C++ | `cxx` |
| Swift e Kotlin | `uniffi` |

## Não escreva as declarações à mão

- **bindgen** lê o `.h` do C e escreve o `extern "C"`.
- **cbindgen** faz o contrário: lê o Rust e gera o `.h`.

## Os cuidados na fronteira

| Cuidado | Por quê |
| --- | --- |
| Structs com `#[repr(C)]` | Senão, a [ordem dos campos](/conceitos/layout-de-memoria-em-rust) não é a do C |
| Quem pediu a memória devolve | Um `Box` do Rust não pode ser solto pelo `free` do C |
| Panic não atravessa | Numa função `extern "C"`, um panic encerra o programa |
| Ponteiro pode ser nulo | Confira antes de usar |

> [!sim] Boa hora
>
> Usar uma biblioteca madura em C, ou trocar por Rust só a parte pesada de um projeto em outra linguagem.

> [!nao] Antes de escrever
>
> Procure no `crates.io`. As crates com nome terminado em `-sys` são pontes prontas, e quase sempre há outra, segura, por cima.

> [!atencao] Poucas travessias
>
> Passe um bloco grande de dados numa chamada só, em vez de um item por vez. E deixe a fronteira fina: a lógica fica em Rust comum, testável sem C nenhum.
