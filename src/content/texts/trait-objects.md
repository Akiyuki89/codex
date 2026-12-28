> [!definicao]
>
> Um **trait object**, escrito `dyn Trait`, é um valor cujo tipo exato **foi esquecido**. Só se sabe que ele tem aquela [trait](/conceitos/traits-em-rust). O método certo é escolhido **enquanto o programa roda**.

> [!analogia] O controle remoto universal
>
> O controle tem o botão “ligar”. Na sala, ele aponta para uma TV; no quarto, para um ar-condicionado. O controle **não sabe** o que é o aparelho. Aperta “ligar”, e cada um faz do seu jeito.

```animacao
controle-universal-rust
```

## Tipos diferentes na mesma lista

Um `Vec<T>` só guarda **um** tipo. Com `dyn`, o tipo da lista é a capacidade:

```rust src/main.rs
trait Forma {
    fn area(&self) -> f64;
}

struct Quadrado(f64);
struct Circulo(f64);

impl Forma for Quadrado {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

impl Forma for Circulo {
    fn area(&self) -> f64 {
        std::f64::consts::PI * self.0 * self.0
    }
}

fn main() {
    let formas: Vec<Box<dyn Forma>> = vec![Box::new(Quadrado(2.0)), Box::new(Circulo(1.0))];
    for forma in &formas {
        println!("{:.2}", forma.area());
    }
}
```

```text
4.00
3.14
```

A [`Box`](/conceitos/box-em-rust) é necessária porque cada forma tem um tamanho, e a lista precisa de itens iguais. A caixa sempre ocupa o mesmo espaço.

## Como ele acha o método

Um `&dyn Forma` são **dois** endereços: o do dado e o de uma **tabela** com os métodos daquele tipo, a *vtable*.

```rust src/main.rs
use std::fmt::Display;

fn main() {
    println!("&i32: {} bytes", size_of::<&i32>());
    println!("&dyn Display: {} bytes", size_of::<&dyn Display>());
}
```

```text
&i32: 8 bytes
&dyn Display: 16 bytes
```

Chamar um método faz uma parada a mais: olhar a tabela.

## Generics ou dyn

| | `impl Trait` / `<T>` | `dyn Trait` |
| --- | --- | --- |
| Quando se sabe o tipo | Na compilação | Na execução |
| Código gerado | Uma cópia por tipo | Uma cópia só |
| Lista com tipos misturados | Não | **Sim** |
| Chamada | Direta | Pela tabela |

```rust src/main.rs
trait Canal {
    fn enviar(&self, texto: &str);
}

struct Email;
struct Sms;

impl Canal for Email {
    fn enviar(&self, texto: &str) {
        println!("e-mail: {texto}");
    }
}

impl Canal for Sms {
    fn enviar(&self, texto: &str) {
        println!("sms: {texto}");
    }
}

fn escolher(preferencia: &str) -> Box<dyn Canal> {
    if preferencia == "sms" {
        Box::new(Sms)
    } else {
        Box::new(Email)
    }
}

fn main() {
    for p in ["sms", "email"] {
        escolher(p).enviar("seu livro chegou");
    }
}
```

```text
sms: seu livro chegou
e-mail: seu livro chegou
```

A escolha depende de um texto que só existe na execução. Aqui, `impl Canal` na saída não funcionaria: são dois tipos.

## Um enum também resolve

> [!sim] Conjunto fechado
>
> Se você conhece **todas** as opções, um [enum](/conceitos/enums-em-rust) com `match` é mais direto, e o compilador cobra os casos esquecidos.

> [!sim] Conjunto aberto
>
> Se outras pessoas vão criar novas opções, como plugins e adaptadores, use `dyn`. É a base do padrão [Strategy](/conceitos/strategy).

## Nem toda trait serve

Uma trait só vira `dyn` se os métodos puderem ser chamados sem saber o tipo. Devolver `Self` ou ter parâmetro genérico impede:

```rust src/main.rs
trait Copiar {
    fn copiar(&self) -> Self;
}

fn usar(item: &dyn Copiar) {
    let _ = item;
}

fn main() {}
```

```text
error[E0038]: the trait `Copiar` is not dyn compatible
 --> src/main.rs:5:16
  |
5 | fn usar(item: &dyn Copiar) {
  |                ^^^^^^^^^^ `Copiar` is not dyn compatible
  |
note: for a trait to be dyn compatible it needs to allow building a vtable
      for more information, visit <https://doc.rust-lang.org/reference/items/traits.html#dyn-compatibility>
 --> src/main.rs:2:25
  |
1 | trait Copiar {
  |       ------ this trait is not dyn compatible...
2 |     fn copiar(&self) -> Self;
  |                         ^^^^ ...because method `copiar` references the `Self` type in its return type
```

O nome da regra é *dyn compatibility*. Em textos antigos, *object safety*.

> [!atencao] Não tenha medo do custo
>
> A parada na tabela custa muito pouco. Ela só pesa em laços que rodam milhões de vezes. Num envio de e-mail, a rede demora infinitamente mais. Escolha pela clareza, e [meça](/conceitos/profiling-em-rust) se desconfiar.
