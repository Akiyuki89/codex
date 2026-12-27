> [!definicao]
>
> Uma **thread** é uma linha de execução. Um programa com várias faz tarefas **ao mesmo tempo**, em núcleos diferentes do processador. Em Rust, cada uma é uma thread de verdade do sistema operacional.

> [!analogia] A cozinha com mais de um cozinheiro
>
> Sozinho, você corta, refoga e lava, uma coisa por vez. Com **três cozinheiros**, tudo anda junto. O jantar só sai quando **todos** terminam. E o problema clássico aparece: dois querem a mesma faca.

```animacao
cozinha-com-tres-rust
```

## Começar e esperar

```rust
use std::thread;

let ajudante = thread::spawn(|| {
    let soma: u64 = (1..=1000).sum();
    soma // o valor da closure é o resultado da thread
});

println!("eu sigo trabalhando");
let resultado = ajudante.join().unwrap();
println!("ela trouxe {resultado}");
```

```text
eu sigo trabalhando
ela trouxe 500500
```

- **`spawn`** — começa a thread com uma [closure](/conceitos/closures-em-rust).
- **`join`** — espera terminar. Devolve `Err` se a thread teve um [panic](/conceitos/panic-em-rust).

Se a `main` termina antes, as outras são cortadas no meio. Por isso o `join`.

## Levar os dados junto

```rust src/main.rs
use std::thread;

fn main() {
    let lista = vec![1, 2, 3];
    let t = thread::spawn(|| {
        println!("{lista:?}");
    });
    t.join().unwrap();
}
```

```text
error[E0373]: closure may outlive the current function, but it borrows `lista`, which is owned by the current function
 --> src/main.rs:5:27
  |
5 |     let t = thread::spawn(|| {
  |                           ^^ may outlive borrowed value `lista`
6 |         println!("{lista:?}");
  |                    ----- `lista` is borrowed here
```

“A closure pode **viver mais** que a função, mas pega `lista` emprestada.” O compilador não sabe que você vai esperar. Com `move`, a lista passa a ser da thread:

```rust
use std::thread;

let lista = vec![1, 2, 3];
let t = thread::spawn(move || lista.iter().sum::<i32>());
println!("{}", t.join().unwrap());
```

```text
6
```

## Emprestar com scope

Se todas as threads terminam **antes** do bloco acabar, dá para emprestar sem `move`:

```rust
use std::thread;

let precos = vec![10, 20, 30, 40];
let (inicio, fim) = precos.split_at(2);

let total: i32 = thread::scope(|s| {
    let a = s.spawn(|| inicio.iter().sum::<i32>());
    let b = s.spawn(|| fim.iter().sum::<i32>());
    a.join().unwrap() + b.join().unwrap()
});
println!("{total} de {} itens", precos.len());
```

```text
100 de 4 itens
```

O `scope` garante o `join` no fim. Daí o compilador aceitar o empréstimo.

## Dividir um laço: rayon

Para “faça isto com cada item, usando todos os núcleos”, use a crate **rayon**. Troque `iter` por `par_iter`:

```rust src/main.rs
use rayon::prelude::*;

fn e_primo(n: u32) -> bool {
    n > 1
        && (2..n)
            .take_while(|d| d * d <= n)
            .all(|d| !n.is_multiple_of(d))
}

fn main() {
    let numeros: Vec<u32> = (1..=100_000).collect();
    let quantos = numeros.par_iter().filter(|n| e_primo(**n)).count();
    println!("{quantos} primos");
}
```

```text
9592 primos
```

Ela mantém um grupo fixo de threads e reparte o trabalho. O resultado é o mesmo do código comum.

## Thread ou async

| Trabalho | Use |
| --- | --- |
| Calcular: imagem, compressão, estatística | Threads ou rayon |
| Esperar: rede, banco, milhares de conexões | [async](/conceitos/async-em-rust) |

> [!sim] Quantas threads
>
> Para cálculo, uma por núcleo: `thread::available_parallelism()` diz quantos há. Mais que isso só faz os cozinheiros se esbarrarem.

> [!atencao] Dividir também custa
>
> Criar uma thread e juntar o resultado leva tempo. Para somar mil números, uma thread só ganha. Divida trabalhos **grandes**, e meça antes e depois.
