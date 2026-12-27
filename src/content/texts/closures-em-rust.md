> [!definicao]
>
> Uma **closure** é uma função sem nome, escrita no lugar em que é usada, que **enxerga as variáveis** ao redor. Os parâmetros vão entre barras: `|x| x + 1`.

> [!analogia] O bilhete com o contexto
>
> “Regue **as plantas da varanda**, com **o regador azul**.” O bilhete é curto porque conta com o que está na casa. Se a pessoa for regar em outro lugar, precisa **levar** o regador junto. Isso é o `move`.

```animacao
bilhete-com-contexto-rust
```

## Do nome à closure

```rust src/main.rs
fn dobrar(x: i32) -> i32 {
    x * 2
}

fn main() {
    let dobro = |x: i32| x * 2;
    println!("{} {}", dobrar(5), dobro(5));

    let taxa = 3;
    let com_taxa = |valor: i32| {
        let total = valor + taxa; // taxa vem de fora
        total * 2
    };
    println!("{}", com_taxa(10));
}
```

```text
10 10
26
```

Uma `fn` não consegue usar `taxa`. A closure consegue: ela **captura** o que precisa. Os tipos quase sempre podem ser omitidos.

## Onde aparecem

O uso número um é passar um pedacinho de comportamento a outra função:

```rust
let mut nomes = vec!["Caio", "Ana", "Beatriz"];
nomes.sort_by_key(|n| n.len());
println!("{nomes:?}");

let minimo = 4;
nomes.retain(|n| n.len() >= minimo);
println!("{nomes:?}");
```

```text
["Ana", "Caio", "Beatriz"]
["Caio", "Beatriz"]
```

## Como ela pega as variáveis

O compilador escolhe o **menor** acesso que serve:

```rust
let nome = String::from("Ana");
let ler = || println!("oi, {nome}"); // empresta
ler();

let mut total = 0;
let mut somar = |x| total += x; // empresta para alterar
somar(5);
somar(7);

let entregar = || nome; // leva embora
let dono_novo = entregar();
println!("{total} {dono_novo}");
```

```text
oi, Ana
12 Ana
```

| Trait | A closure… | Pode ser chamada |
| --- | --- | --- |
| `Fn` | só lê | Quantas vezes quiser |
| `FnMut` | altera algo | Quantas quiser, uma por vez |
| `FnOnce` | consome algo | **Uma vez** |

Quem é `Fn` também serve onde pedem `FnMut` e `FnOnce`.

## move: levar junto

Se a closure vai viver mais que as variáveis, ela precisa ser **dona** delas:

```rust src/main.rs
fn criar_multa(por_dia: i32) -> impl Fn(i32) -> i32 {
    move |dias| dias * por_dia
}

fn main() {
    let infantil = criar_multa(1);
    let adulto = criar_multa(3);
    println!("{} {}", infantil(4), adulto(4));
}
```

```text
4 12
```

`por_dia` acabaria junto com a função. Com `move`, cada closure guarda o seu. É o mesmo caso das [threads](/conceitos/threads-em-rust).

## Receber uma closure

```rust src/main.rs
fn repetir(vezes: u32, mut acao: impl FnMut(u32)) {
    for i in 1..=vezes {
        acao(i);
    }
}

fn main() {
    let mut soma = 0;
    repetir(4, |i| soma += i);
    println!("{soma}");
}
```

```text
10
```

Peça sempre o mais **permissivo** que serve: `FnOnce`, se você chama uma vez só; `FnMut`, se chama várias; `Fn`, se precisa chamar de vários lugares ao mesmo tempo.

> [!atencao] Cada closure tem um tipo só seu
>
> Duas closures idênticas têm tipos diferentes, sem nome que você possa escrever. Por isso se usa `impl Fn(…)`. Para guardar várias numa lista, é preciso `Vec<Box<dyn Fn(i32) -> i32>>`, assunto de [trait objects](/conceitos/trait-objects).
