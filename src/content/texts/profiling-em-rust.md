> [!definicao]
>
> **Profiling** é medir o programa inteiro **enquanto trabalha** e ver em que funções o tempo foi parar. Serve para saber **onde** mexer, antes de mexer.

> [!analogia] A conta de luz
>
> A conta veio alta. Trocar as lâmpadas da casa toda dá trabalho e talvez não mude nada. Um **medidor em cada aparelho** mostra em uma tarde: é a geladeira velha. O profiler é o medidor.

```animacao
conta-de-luz-rust
```

## Preparar a compilação

É preciso medir a versão **otimizada**, mas com os nomes das funções dentro. Crie um perfil só para isso:

```toml Cargo.toml
[package]
name = "lento"
version = "0.1.0"
edition = "2024"

[profile.profiling]
inherits = "release"
debug = true
```

E um programa com um desperdício escondido:

```rust src/main.rs
#[inline(never)]
fn ja_existe(vistos: &[u64], id: u64) -> bool {
    vistos.contains(&id) // olha a lista inteira
}

#[inline(never)]
fn embaralhar(n: u64) -> u64 {
    n.wrapping_mul(6_364_136_223_846_793_005).rotate_left(17) % 5_000
}

fn main() {
    let mut vistos = Vec::new();
    for n in 0..20_000 {
        let id = embaralhar(n);
        if !ja_existe(&vistos, id) {
            vistos.push(id);
        }
    }
    println!("{} diferentes", vistos.len());
}
```

O `#[inline(never)]` está aí só para as funções aparecerem separadas no resultado.

## Ver onde o tempo foi

O **callgrind**, que faz parte do Valgrind, conta instruções. É lento, e tem uma qualidade: dá quase o mesmo número toda vez.

```bash
cargo build -q --profile profiling
valgrind --tool=callgrind --callgrind-out-file=/tmp/cg.out /target/profiling/lento 2>/dev/null
callgrind_annotate /tmp/cg.out | grep -E 'main.rs:|cmp.rs|iter|PROGRAM' | head -4 | sed -E 's#/rustc/[0-9a-f]+/library/##; s# \[/target.*##'
```

```text
2376 diferentes
50,563,955 (100.0%)  PROGRAM TOTALS
39,717,227 (78.55%)  core/src/slice/cmp.rs:lento::ja_existe
   180,021 ( 0.36%)  src/main.rs:lento::main
   160,000 ( 0.32%)  src/main.rs:lento::embaralhar
```

Quase tudo está na procura da lista. Agora sabemos onde mexer: um [`HashSet`](/conceitos/outras-colecoes-em-rust) responde “já existe?” sem olhar tudo.

```rust src/main.rs
use std::collections::HashSet;

#[inline(never)]
fn embaralhar(n: u64) -> u64 {
    n.wrapping_mul(6_364_136_223_846_793_005).rotate_left(17) % 5_000
}

fn main() {
    let mut vistos = HashSet::new();
    for n in 0..20_000 {
        vistos.insert(embaralhar(n)); // não entra repetido
    }
    println!("{} diferentes", vistos.len());
}
```

```bash
cargo build -q --profile profiling
valgrind --tool=callgrind --callgrind-out-file=/tmp/cg2.out /target/profiling/lento 2>/dev/null
for f in /tmp/cg.out /tmp/cg2.out; do grep -E '^(summary|totals)' $f | head -1; done
```

```text
2376 diferentes
summary: 50563955
summary: 3432695
```

São as instruções de antes e de depois. O resultado do programa é o mesmo.

## Ferramentas do dia a dia

| Ferramenta | Para quê | Comando |
| --- | --- | --- |
| **samply** | Tempo, com tela no navegador | `samply record ./target/profiling/lento` |
| **cargo flamegraph** | Gera um [flame graph](/conceitos/perf-e-flame-graphs) em SVG | `cargo flamegraph --profile profiling` |
| **callgrind** | Instruções, bem estável | `valgrind --tool=callgrind …` |
| **dhat** | Cada pedido de memória | Uma crate no seu código |
| **tokio-console** | Tarefas presas no Tokio | `tokio-console` |

As duas primeiras olham o programa muitas vezes por segundo e anotam onde ele está. Quase não atrasam, e servem para programas de verdade. No Linux, precisam de permissão do sistema para medir.

No flame graph, a **largura** é o tempo. Procure os blocos largos, e não os altos.

## E a memória

A crate **dhat** conta tudo o que foi pedido ao [heap](/conceitos/pilha-e-heap-em-rust):


```rust src/main.rs
#[global_allocator]
static ALOCADOR: dhat::Alloc = dhat::Alloc;

fn main() {
    let _perfil = dhat::Profiler::new_heap();

    let nomes: Vec<String> = (0..1000).map(|n| format!("leitor {n}")).collect();
    let mut total = 0;
    for nome in nomes.clone() {
        // este clone é necessário?
        total += nome.len();
    }
    println!("{total} letras");
}
```

```bash
cargo run -q --release 2>&1 | grep -v 'dhat: The data'
```

```text
9890 letras
dhat: Total:     72,914 bytes in 2,003 blocks
dhat: At t-gmax: 71,890 bytes in 2,002 blocks
dhat: At t-end:  1,024 bytes in 1 blocks
```

São mais de 2 mil blocos. Metade veio do `clone`. Com `for nome in &nomes`, eles somem.

## Os suspeitos de sempre

**Onde olhar primeiro**

```fluxo
Rodou com --release?
Há clone ou to_string dentro de um laço?
Há procura em lista dentro de outro laço?
Lê ou grava arquivo sem BufReader ou BufWriter?
Espera a rede uma chamada de cada vez?
```

> [!atencao] Um conserto por vez
>
> Mude uma coisa, meça de novo e anote. Mudando três de uma vez, você não sabe qual ajudou, e talvez uma delas tenha piorado.
