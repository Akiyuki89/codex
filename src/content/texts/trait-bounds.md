> [!definicao]
>
> Um **trait bound** (exigência de trait) limita quais tipos servem numa função genérica: só os que têm certas [traits](/conceitos/traits-em-rust).

> [!analogia] A vaga de emprego
>
> “Precisa-se de alguém que **dirija** e **fale inglês**.” A vaga não pede um nome, pede capacidades. Quem cumpre, entra. E a chefia pode contar com as duas, sem conferir de novo todo dia.

```animacao
vaga-de-emprego-rust
```

## Três jeitos de escrever

```rust src/main.rs
use std::fmt::Display;

fn curto(item: impl Display) -> String {
    format!("[{item}]")
}

fn completo<T: Display>(item: T) -> String {
    format!("[{item}]")
}

fn com_where<T>(item: T) -> String
where
    T: Display,
{
    format!("[{item}]")
}

fn main() {
    println!("{} {} {}", curto(1), completo("a"), com_where(2.5));
}
```

```text
[1] [a] [2.5]
```

Os três fazem a mesma coisa. Qual escolher:

| Forma | Quando |
| --- | --- |
| `impl Trait` | Uma exigência, um parâmetro |
| `<T: Trait>` | Dois parâmetros precisam ser do **mesmo** tipo |
| `where` | Muitas exigências, ou compridas |

## Várias exigências

Use `+`:

```rust src/main.rs
use std::fmt::Display;

fn campeao<T: PartialOrd + Display>(a: T, b: T) -> String {
    if a > b {
        format!("{a} venceu")
    } else {
        format!("{b} venceu")
    }
}

fn main() {
    println!("{}", campeao(7, 3));
    println!("{}", campeao("ana", "bia"));
}
```

```text
7 venceu
bia venceu
```

Na segunda chamada, texto é comparado em ordem alfabética, e “bia” vem depois.

## Quando o candidato não cumpre

```rust src/main.rs
use std::fmt::Display;

struct Livro;

fn mostrar(item: impl Display) {
    println!("{item}");
}

fn main() {
    mostrar(Livro);
}
```

```text
error[E0277]: `Livro` doesn't implement `std::fmt::Display`
  --> src/main.rs:10:13
   |
10 |     mostrar(Livro);
   |     ------- ^^^^^ unsatisfied trait bound
   |     |
   |     required by a bound introduced by this call
   |
help: the trait `std::fmt::Display` is not implemented for `Livro`
  --> src/main.rs:3:1
   |
 3 | struct Livro;
   | ^^^^^^^^^^^^
```

Leia como: “`Livro` não cumpre a vaga, porque falta `Display`”. O laudo aponta **onde** você chamou e **quem** exigiu.

## Devolver sem dizer o nome

Na saída, `impl Trait` quer dizer “devolvo **algum** tipo que sabe fazer isto”:

```rust src/main.rs
fn pares_ate(limite: u32) -> impl Iterator<Item = u32> {
    (0..=limite).step_by(2)
}

fn main() {
    println!("{:?}", pares_ate(8).collect::<Vec<_>>());
}
```

```text
[0, 2, 4, 6, 8]
```

É ótimo para [closures](/conceitos/closures-em-rust) e iteradores, cujo tipo é enorme ou nem tem nome. O tipo por trás é **um só**. Se a função devolveria tipos diferentes conforme o caso, você precisa de [trait objects](/conceitos/trait-objects).

## Métodos que só existem para alguns

Uma exigência no `impl` libera métodos apenas quando o miolo permite:

```rust src/main.rs
struct Caixa<T>(T);

impl<T> Caixa<T> {
    fn abrir(self) -> T {
        self.0
    }
}

impl<T: Clone> Caixa<T> {
    fn espiar(&self) -> T {
        self.0.clone()
    }
}

fn main() {
    let c = Caixa(String::from("bilhete"));
    println!("{}", c.espiar());
    println!("{}", c.abrir());
}
```

```text
bilhete
bilhete
```

Uma `Caixa` com algo que não se clona tem `abrir`, e não tem `espiar`.

> [!sim] Exija o mínimo
>
> Se você só mostra o valor, peça `Display`, e não `Display + Clone + Default`. Cada exigência a mais fecha a porta para alguém.

> [!nao] Exigência na struct
>
> Em geral, não escreva `struct Caixa<T: Clone>`. Ponha a exigência no `impl` que precisa dela. Na struct, ela se espalha por todo lugar que menciona o tipo.

> [!atencao] Send + 'static
>
> Em código com threads e Tokio, você vai ver `T: Send + 'static`. São exigências também: “pode mudar de thread” e “não depende de empréstimos curtos”. Estão em [Send e Sync](/conceitos/send-e-sync) e em [lifetimes](/conceitos/lifetimes-em-structs-e-static).
