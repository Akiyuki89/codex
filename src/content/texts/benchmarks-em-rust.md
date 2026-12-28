> [!definicao]
>
> Um **benchmark** mede quanto tempo um trecho leva. A crate **criterion** o repete milhares de vezes, separa o ruído e diz se uma mudança foi **de verdade** ou só sorte.

> [!analogia] A balança da cozinha
>
> Pesar uma folha de papel numa balança comum dá zero. Pese um **pacote de 500** e divida. E pese mais de uma vez, com a janela fechada, porque até o vento mexe no ponteiro. É o que o criterion faz com o tempo.

```animacao
balanca-da-cozinha-rust
```

## Montar

```toml Cargo.toml
[package]
name = "medidas"
version = "0.1.0"
edition = "2024"

[dev-dependencies]
criterion = "0.8"

[[bench]]
name = "juntar"
harness = false
```

`harness = false` diz ao Cargo que o criterion cuida da própria `main`.

```rust src/lib.rs
pub fn com_format(palavras: &[&str]) -> String {
    let mut texto = String::new();
    for p in palavras {
        texto = format!("{texto}{p} "); // cria um texto novo a cada volta
    }
    texto
}

pub fn com_push(palavras: &[&str]) -> String {
    let mut texto = String::new();
    for p in palavras {
        texto.push_str(p); // aumenta o mesmo texto
        texto.push(' ');
    }
    texto
}
```

```rust benches/juntar.rs
use criterion::{Criterion, criterion_group, criterion_main};
use std::hint::black_box;

fn medir(c: &mut Criterion) {
    let palavras = vec!["livro"; 1000];
    let mut grupo = c.benchmark_group("juntar");
    grupo.bench_function("format", |b| {
        b.iter(|| medidas::com_format(black_box(&palavras)))
    });
    grupo.bench_function("push", |b| {
        b.iter(|| medidas::com_push(black_box(&palavras)))
    });
    grupo.finish();
}

criterion_group!(benches, medir);
criterion_main!(benches);
```

```bash
cargo bench -q --bench juntar -- --warm-up-time 1 --measurement-time 2 2>/dev/null | grep time:
```

```text
juntar/format           time:   [95.573 µs 97.257 µs 99.066 µs]
juntar/push             time:   [3.0552 µs 3.1899 µs 3.3356 µs]
```

São três números: o mínimo provável, a **melhor estimativa** e o máximo. `µs` é microssegundo, um milionésimo de segundo. Os valores são da máquina em que esta página foi escrita; na sua, serão outros, e a distância entre as duas versões continuará grande.

A primeira copia o texto inteiro a cada palavra. Com mil palavras, são mil cópias, cada vez maiores.

## black_box

O compilador é esperto. Se ele vê que ninguém usa o resultado, **apaga a conta**, e você mede o nada. `black_box` diz: “finja que alguém de fora vai olhar para isto”.

## Antes e depois

O criterion guarda a última medida. Mude o código, rode de novo, e ele responde uma destas:

- *Performance has improved* — melhorou, com margem segura.
- *Performance has regressed* — piorou.
- *No change in performance detected* — a diferença é só ruído.

Para comparar com um ponto fixo: `-- --save-baseline antes` e, depois, `-- --baseline antes`.

## Medir direito

**Antes de acreditar no número**

```fluxo
Use cargo bench, que já compila otimizado
Feche o que estiver pesado e ligue o notebook na tomada
Meça com dados do tamanho real
Repita e veja se o resultado se mantém
Só então mude o código
```

> [!nao] Medir com cargo run
>
> A versão de desenvolvimento pode ser **dezenas de vezes** mais lenta, e a ordem entre duas versões pode até se inverter.

> [!sim] Achar o lugar primeiro
>
> Um benchmark compara duas versões de **um trecho**. Para descobrir **qual** trecho importa, comece por um [perfil](/conceitos/profiling-em-rust).

> [!atencao] divan e o banco nativo
>
> A crate `divan` tem uma escrita mais curta, com `#[divan::bench]`. Já o `#[bench]` da própria linguagem só existe no canal *nightly*. Se um tutorial usa `#![feature(test)]`, é ele.
