> [!definicao]
>
> **Compilação cruzada** (*cross-compile*) é gerar, na sua máquina, um programa que vai rodar **em outra**: outro sistema, outro processador. O nome de cada combinação é ***target***, “alvo”.

> [!analogia] O tradutor e o encadernador
>
> Você escreveu um livro e quer vender no Japão. O **tradutor** já está na sua casa: é o compilador, que fala muitas línguas. Falta quem **encaderne** do jeito de lá, com as folhas na ordem certa. Esse é o *linker*. Quase todo problema é a falta dele.

```animacao
tradutor-e-encadernador-rust
```

## O nome do alvo

| Alvo | Onde roda |
| --- | --- |
| `x86_64-unknown-linux-gnu` | Linux comum, em PC e servidor |
| `x86_64-unknown-linux-musl` | Qualquer Linux, sem depender de nada |
| `aarch64-unknown-linux-gnu` | Raspberry Pi de 64 bits, servidores ARM |
| `aarch64-apple-darwin` | Mac com chip Apple |
| `x86_64-pc-windows-msvc` | Windows |
| `wasm32-unknown-unknown` | [Navegador](/conceitos/rust-no-webassembly) |

Leia da esquerda para a direita: processador, fabricante, sistema e biblioteca C.

## Um arquivo que roda em qualquer Linux

O alvo comum usa a biblioteca C **do sistema onde vai rodar**. Se lá ela for mais velha, o programa não abre. O alvo **musl** leva tudo dentro:


```rust src/main.rs
use std::env::consts::{ARCH, OS};

fn main() {
    println!("olá de {OS} em {ARCH}");
}
```

```bash
rustup target add x86_64-unknown-linux-musl 2>/dev/null
cargo build -q --release
cargo build -q --release --target x86_64-unknown-linux-musl

ldd /target/release/ola-mundo | awk '{print "comum:", $1}'
ldd /target/x86_64-unknown-linux-musl/release/ola-mundo 2>&1 | sed 's/^\s*/musl: /'
```

```text
comum: linux-vdso.so.1
comum: libgcc_s.so.1
comum: libc.so.6
comum: /lib64/ld-linux-x86-64.so.2
musl: statically linked
```

O comum pede as bibliotecas da lista. O outro responde “ligado de forma estática”: não precisa de nenhuma. É ele que cabe num [contêiner vazio](/conceitos/docker-minimo-para-rust).

## Para um Raspberry Pi

Aqui o processador muda, e o encadernador da casa não serve. Instale o do alvo e diga ao Cargo qual é:

```toml .cargo/config.toml
[target.aarch64-unknown-linux-gnu]
linker = "aarch64-linux-gnu-gcc"
```

```bash
# antes, uma vez: sudo apt install gcc-aarch64-linux-gnu
rustup target add aarch64-unknown-linux-gnu 2>/dev/null
cargo build -q --release --target aarch64-unknown-linux-gnu
file /target/aarch64-unknown-linux-gnu/release/ola-mundo | cut -d, -f1-2 | cut -d: -f2
```

```text
 ELF 64-bit LSB pie executable, ARM aarch64
```

Para testar sem a placa, o **QEMU** imita o processador:

```bash
qemu-aarch64 -L /usr/aarch64-linux-gnu /target/aarch64-unknown-linux-gnu/release/ola-mundo
```

```text
olá de linux em aarch64
```

## Se faltar o linker

Este é o erro mais comum, e ele não diz com clareza o que fazer:

```bash
CARGO_TARGET_AARCH64_UNKNOWN_LINUX_GNU_LINKER=cc \
  cargo build -q --release --target aarch64-unknown-linux-gnu 2>&1 \
  | grep -oE 'error: linking with .*|.*(incompatible|wrong format|Relocations in generic).*' \
  | cut -c1-90 | head -2
exit 1
```

```text
error: linking with `cc` failed: exit status: 1
```

O linker do PC recebeu peças de outro processador. Confira o `config.toml`.

## Atalhos

| Ferramenta | Como ajuda |
| --- | --- |
| **cargo-zigbuild** | Usa o Zig como linker para vários alvos |
| **cross** | Compila dentro de um contêiner pronto. Sem versão nova desde 2023 |
| **GitHub Actions** | Máquinas Linux, Windows e macOS de verdade |

> [!sim] Para Windows e Mac
>
> Compile em cada sistema, na CI. É mais direto do que juntar as ferramentas de um no outro, e você ainda testa no lugar certo.

> [!nao] Dependência com C
>
> Crates que embrulham uma biblioteca em C precisam também de um **compilador C** do alvo. Se puder, prefira a versão em Rust puro: `rustls` no lugar do OpenSSL.

> [!atencao] musl e desempenho
>
> O `malloc` do musl pode ser lento com muitas threads pedindo memória. Se o perfil mostrar isso, troque o alocador, com a crate `mimalloc`, por exemplo.
