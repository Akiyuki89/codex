> [!definicao]
>
> Um **iterador** é algo que entrega itens **um por vez**. Ele tem um método central, `next()`, que devolve `Some(item)` ou, quando acaba, `None`.

> [!analogia] O dispensador de senhas
>
> A máquina da padaria não imprime mil senhas de manhã. Ela solta **uma** quando alguém puxa. Se ninguém puxa, ela não faz nada. O iterador é essa máquina, e `next` é o puxão.

```animacao
dispensador-de-senhas-rust
```

## Puxar na mão

```rust
let frutas = ["uva", "caju"];
let mut maquina = frutas.iter();
println!("{:?}", maquina.next());
println!("{:?}", maquina.next());
println!("{:?}", maquina.next());
```

```text
Some("uva")
Some("caju")
None
```

O [for](/conceitos/if-e-lacos-em-rust) faz exatamente isso por você: puxa até vir `None`.

## Três portas de entrada

```rust
let mut v = vec![1, 2, 3];

let soma: i32 = v.iter().sum(); // empresta
v.iter_mut().for_each(|x| *x *= 10); // empresta e altera
let textos: Vec<String> = v.into_iter().map(|x| x.to_string()).collect(); // consome
println!("{soma} {textos:?}");
```

```text
6 ["10", "20", "30"]
```

| Método | Entrega | O mesmo que |
| --- | --- | --- |
| `v.iter()` | `&T` | `for x in &v` |
| `v.iter_mut()` | `&mut T` | `for x in &mut v` |
| `v.into_iter()` | `T` | `for x in v` |

## Preguiça

`map` descreve um trabalho. Quem o **executa** é um consumidor, como `sum`, `collect` ou `for`:

```rust src/main.rs
fn main() {
    let v = [1, 2, 3];
    v.iter().map(|x| x * 2);
}
```

```text
warning: unused `Map` that must be used
 --> src/main.rs:3:5
  |
3 |     v.iter().map(|x| x * 2);
  |     ^^^^^^^^^^^^^^^^^^^^^^^
  |
  = note: iterators are lazy and do nothing unless consumed
  = note: `#[warn(unused_must_use)]` (part of `#[warn(unused)]`) on by default
help: if you wish to disregard this recommendation, use `let _ = ...` to ignore the value
  |
3 |     let _ = v.iter().map(|x| x * 2);
  |     +++++++
```

Nenhuma conta foi feita. A `note` diz: “iteradores são preguiçosos e não fazem nada se não forem consumidos”.

A preguiça é útil. Esta faixa é infinita, e o programa termina:

```rust
let quadrados: Vec<u64> = (1..).map(|n| n * n).take_while(|q| *q < 60).collect();
println!("{quadrados:?}");
```

```text
[1, 4, 9, 16, 25, 36, 49]
```

## Os consumidores

Eles puxam até o fim e entregam um resultado:

```rust
let notas = [7, 9, 10, 4];
println!("{} {:?}", notas.iter().sum::<i32>(), notas.iter().max());
println!("{}", notas.iter().any(|n| *n < 5)); // algum?
println!("{}", notas.iter().all(|n| *n > 5)); // todos?
println!("{:?}", notas.iter().position(|n| *n == 10)); // onde?
println!("{:?}", notas.iter().find(|n| **n > 8)); // qual o primeiro?
```

```text
30 Some(10)
true
false
Some(2)
Some(9)
```

`any`, `all`, `position` e `find` **param cedo**, assim que sabem a resposta.

## collect: guardar em algum lugar

O `collect` precisa saber **em quê**. Diga no tipo da variável ou com o *turbofish*:

```rust
use std::collections::HashMap;

let letras: String = ['R', 'u', 's', 't'].iter().collect();
let mapa: HashMap<_, _> = [("a", 1), ("b", 2)].into_iter().collect();
let lista = (1..=3).collect::<Vec<i32>>();
println!("{letras} {} {lista:?}", mapa["b"]);
```

```text
Rust 2 [1, 2, 3]
```

O `_` quer dizer “descubra você”.

> [!sim] for ou iterador?
>
> Para **fazer** algo com cada item, `for` é claro. Para **transformar** uma lista em outra ou em um número, a corrente de [adaptadores](/conceitos/adaptadores-de-iteradores) diz mais com menos.

> [!atencao] Os dois asteriscos do `find`
>
> `iter()` entrega `&i32`, e o `find` empresta de novo: `&&i32`. Daí os dois asteriscos. Para fugir deles, escreva o molde no parâmetro, `|&&n| n > 8`, ou use `.iter().copied()` com números.
