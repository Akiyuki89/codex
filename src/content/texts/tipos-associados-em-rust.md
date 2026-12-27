> [!definicao]
>
> Um **tipo associado** é um tipo que faz parte do contrato de uma [trait](/conceitos/traits-em-rust) e que cada implementação **preenche uma vez**. O mais famoso é o `Item`, dos iteradores.

> [!analogia] O bico da mangueira
>
> Toda máquina de lavar carro tem uma mangueira, e cada **modelo** usa um bico próprio, que já vem de fábrica. Quem usa não escolhe o bico toda vez: compra a máquina, e o bico é aquele. O tipo associado é o bico do modelo.

```animacao
bico-da-mangueira-rust
```

## Um tipo decidido por quem implementa

```rust src/main.rs
trait Maquina {
    type Produto;

    fn produzir(&self) -> Self::Produto;
}

struct Padaria;
struct Relogio;

impl Maquina for Padaria {
    type Produto = String;

    fn produzir(&self) -> String {
        "pão".to_string()
    }
}

impl Maquina for Relogio {
    type Produto = u64;

    fn produzir(&self) -> u64 {
        1030
    }
}

fn main() {
    println!("{} às {}", Padaria.produzir(), Relogio.produzir());
}
```

```text
pão às 1030
```

## Genérico ou associado

| Pergunta | Genérico, `trait T<X>` | Associado, `type X` |
| --- | --- | --- |
| Quantas implementações no mesmo tipo? | Várias, uma por `X` | **Uma** |
| Quem escolhe o `X`? | Quem usa | Quem implementa |
| Exemplo | `From<X>`: um tipo vem de muitos | `Iterator`: uma lista entrega **um** tipo de item |

Para exigir um tipo associado específico, escreva entre os sinais: `impl Iterator<Item = u32>`.

## Operadores são traits

Quando você escreve `a + b`, o Rust chama `a.add(b)`, da trait `Add`. Ensine-a ao seu tipo:

```rust src/main.rs
use std::ops::{Add, AddAssign, Mul};

#[derive(Debug, Clone, Copy, PartialEq)]
struct Dinheiro(i64);

impl Add for Dinheiro {
    type Output = Dinheiro;

    fn add(self, outro: Dinheiro) -> Dinheiro {
        Dinheiro(self.0 + outro.0)
    }
}

impl Mul<i64> for Dinheiro {
    type Output = Dinheiro;

    fn mul(self, vezes: i64) -> Dinheiro {
        Dinheiro(self.0 * vezes)
    }
}

impl AddAssign for Dinheiro {
    fn add_assign(&mut self, outro: Dinheiro) {
        self.0 += outro.0;
    }
}

fn main() {
    let caderno = Dinheiro(1890);
    let mut total = caderno * 2 + Dinheiro(350);
    total += Dinheiro(50);
    println!("{total:?}");
}
```

```text
Dinheiro(4180)
```

Repare nos dois mecanismos juntos: `Mul<i64>` é **genérico** (dá para multiplicar por vários tipos), e `Output` é **associado** (cada conta tem um resultado).

| Sinal | Trait |
| --- | --- |
| `+` `-` `*` `/` | `Add` `Sub` `Mul` `Div` |
| `+=` | `AddAssign` |
| `-x` | `Neg` |
| `a[i]` | `Index` |
| `==` | `PartialEq` |
| `<` `>` | `PartialOrd` |

## O erro ajuda

Somar coisas que não combinam não compila:

```rust src/main.rs
use std::ops::Add;

struct Metros(f64);
struct Quilos(f64);

impl Add for Metros {
    type Output = Metros;

    fn add(self, outro: Metros) -> Metros {
        Metros(self.0 + outro.0)
    }
}

fn main() {
    let soma = Metros(2.0) + Quilos(70.0);
    println!("{}", soma.0);
}
```

```text
error[E0308]: mismatched types
  --> src/main.rs:15:30
   |
15 |     let soma = Metros(2.0) + Quilos(70.0);
   |                -----------   ^^^^^^^^^^^^ expected `Metros`, found `Quilos`
   |                |
   |                expected because this is `Metros`
```

## Somar uma lista do seu tipo

Para usar `.sum()`, implemente `Sum`. Ou evite a cerimônia com `fold`: `lista.into_iter().fold(Dinheiro(0), |a, b| a + b)`.

> [!nao] Sinais com sentido novo
>
> `+` para “adicionar item no carrinho” ou `<<` para “enviar mensagem” obriga todo mundo a decorar um dialeto. Use operadores só onde a matemática é a mesma. Para o resto, um método com nome.

> [!atencao] Constantes associadas também existem
>
> Uma trait pode exigir `const LIMITE: u32;`, e cada tipo dá o seu valor. É assim que `i32::MAX` e `u8::MAX` se parecem tanto, embora ali sejam constantes do próprio tipo.
