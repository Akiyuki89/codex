> [!definicao]
>
> Uma **macro** é código que **escreve código**. Ela roda antes da compilação de verdade: você chama `vec![1, 2, 3]`, e ela se troca pelas linhas que criam o `Vec`.

> [!analogia] A mala direta
>
> A escola tem uma carta com **lacunas**: “Prezado(a) ____, a reunião será na sala ____”. Com uma lista de nomes, saem duzentas cartas prontas. A macro é a carta com lacunas. O compilador lê só as cartas já preenchidas.

```animacao
mala-direta-rust
```

## A primeira

```rust
macro_rules! quadrado {
    ($x:expr) => {
        $x * $x
    };
}

println!("{}", quadrado!(5));
println!("{}", quadrado!(2 + 1));
```

```text
25
9
```

- **`$x`** é a lacuna. **`:expr`** diz o que cabe nela: uma expressão.
- O que vem depois de `=>` é a carta.
- `2 + 1` entra como **uma peça só**. Em C, a mesma macro daria 5, porque lá se troca texto.

## Quantos vierem

Uma função tem um número fixo de argumentos. A macro repete:

```rust
macro_rules! maior {
($unico:expr) => { $unico };
($primeiro:expr, $($resto:expr),+) => {{
    let a = $primeiro;
    let b = maior!($($resto),+);
    if a > b { a } else { b }
}};
}

println!("{}", maior!(3, 9, 4));
println!("{}", maior!(7));
```

```text
9
7
```

Leia `$( … ),+` assim: “isto, uma ou mais vezes, com vírgula no meio”. Com `*`, seria “zero ou mais”.

Há **duas regras**, e a primeira que servir é usada, como num `match`.

## Um uso de verdade: não repetir impl

```rust
trait Area {
    fn area(&self) -> f64;
}

struct Quadrado(f64);
struct Circulo(f64);

macro_rules! areas {
($($tipo:ty => $conta:expr;)+) => {
    $(impl Area for $tipo {
        fn area(&self) -> f64 {
            let conta: fn(f64) -> f64 = $conta;
            conta(self.0)
        }
    })+
};
}

areas! {
    Quadrado => |lado| lado * lado;
    Circulo => |raio| 3.0 * raio * raio;
}

println!("{} {}", Quadrado(2.0).area(), Circulo(2.0).area());
```

```text
4 12
```

A biblioteca padrão faz isso para implementar um trait em todos os tipos de número.

## O que cabe na lacuna

| Marca | Aceita |
| --- | --- |
| `expr` | Uma expressão: `a + b`, `soma(2)` |
| `ident` | Um nome: `idade` |
| `ty` | Um tipo: `Vec<u8>` |
| `literal` | Um valor escrito: `10`, `"oi"` |
| `block` | Um bloco entre chaves |
| `tt` | Qualquer pedaço |

## A macro não mexe nas suas variáveis

```rust
macro_rules! criar {
    () => {
        let segredo = 42;
    };
}

fn main() {
    criar!();
    println!("{segredo}");
}
```

```text
error[E0425]: cannot find value `segredo` in this scope
 --> src/main.rs:9:16
  |
1 | macro_rules! criar {
...
9 |     println!("{segredo}");
  |                ^^^^^^^ not found in this scope
  |
help: an identifier with the same name is defined here, but is not accessible due to macro hygiene
 --> src/main.rs:3:13
  |
3 |         let segredo = 42;
  |             ^^^^^^^
...
8 |     criar!();
  |     -------- in this macro invocation
```

Nomes criados lá dentro não vazam para fora. Isso se chama **higiene**, e evita que duas partes do código briguem por um nome. Se a ideia é criar uma variável, receba o nome como `ident`.

## Usar em outros arquivos

`macro_rules!` vale **dali para baixo**, no mesmo arquivo. Para o resto da crate, escreva `pub(crate) use minha_macro;` logo depois dela. Para outras crates, ponha `#[macro_export]` em cima.

Para ver no que a macro virou, há o `cargo expand`, instalado à parte. O rust-analyzer faz o mesmo no editor, no comando *Expand macro recursively*.

> [!sim] Boa hora
>
> Repetir `impl` para vários tipos, aceitar argumentos à vontade, ou capturar o texto do código, como faz o `assert!`.

> [!nao] Má hora
>
> Quando uma função ou um [generic](/conceitos/generics-em-rust) resolve. Erro dentro de macro é mais difícil de ler, e o editor ajuda menos.

> [!atencao] Avalie uma vez só
>
> `quadrado!(sortear())` chamaria `sortear` **duas vezes**. Guarde a lacuna numa variável antes de usar, como `maior!` faz com `let a`.
