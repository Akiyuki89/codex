> [!definicao]
>
> **Generics** deixam você escrever o código **uma vez** e usá-lo com vários tipos. No lugar do tipo, você põe um nome, quase sempre **`T`**.

> [!analogia] A forma de gelo
>
> A mesma **forma** faz gelo de água, de suco ou de café. O formato é da forma, e o sabor é de quem enche. E, na hora de tirar, você sabe o que tem dentro: ninguém mistura café com limonada no mesmo cubo.

```animacao
forma-de-gelo-rust
```

## Sem a forma

Para achar o primeiro item de uma lista de números e de uma lista de textos, seriam duas funções iguais. Com `T`, é uma:

```rust src/main.rs
fn primeiro<T>(lista: &[T]) -> Option<&T> {
    lista.first()
}

fn main() {
    println!("{:?}", primeiro(&[10, 20]));
    println!("{:?}", primeiro(&["uva", "caju"]));
}
```

```text
Some(10)
Some("uva")
```

- **`<T>`** — “existe um tipo, e vou chamá-lo de T”.
- **`&[T]`** — uma vista de vários T.
- Você não diz qual é. O compilador **olha o que você passou** e completa.

## Structs genéricas

```rust src/main.rs
#[derive(Debug)]
struct Etiquetado<T> {
    valor: T,
    etiqueta: String,
}

impl<T> Etiquetado<T> {
    fn novo(valor: T, etiqueta: &str) -> Self {
        Self {
            valor,
            etiqueta: etiqueta.to_string(),
        }
    }
}

fn main() {
    let idade = Etiquetado::novo(41, "idade");
    let cidade = Etiquetado::novo("Recife", "cidade");
    println!("{idade:?}");
    println!("{} = {}", cidade.etiqueta, cidade.valor);
}
```

```text
Etiquetado { valor: 41, etiqueta: "idade" }
cidade = Recife
```

Você já usa vários tipos genéricos: `Vec<T>`, `Option<T>`, `Result<T, E>`, `HashMap<K, V>`. As letras são só costume: *T* de tipo, *K* de *key*, *V* de valor, *E* de erro.

## T não sabe fazer nada

```rust src/main.rs
fn maior<T>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{}", maior(3, 8));
}
```

```text
error[E0369]: binary operation `>` cannot be applied to type `T`
 --> src/main.rs:2:10
  |
2 |     if a > b { a } else { b }
  |        - ^ - T
  |        |
  |        T
  |
help: consider restricting type parameter `T` with trait `PartialOrd`
  |
1 | fn maior<T: std::cmp::PartialOrd>(a: T, b: T) -> T {
  |           ++++++++++++++++++++++
```

“Não dá para usar `>` entre dois `T`.” E se alguém passasse duas conexões de banco? Qual é a maior? O compilador quer que você **exija** a capacidade. O `help` mostra como:

```rust src/main.rs
fn maior<T: PartialOrd>(a: T, b: T) -> T {
    if a > b { a } else { b }
}

fn main() {
    println!("{} {}", maior(3, 8), maior('a', 'c'));
}
```

```text
8 c
```

`T: PartialOrd` se lê: “um T que **sabe ser comparado**”. Esses “sabe fazer” são as [traits](/conceitos/traits-em-rust), o próximo assunto.

## O que o compilador faz com isso

Ele cria **uma cópia para cada tipo** usado: uma `maior` para `i32`, outra para `char`. O nome é **monomorfização**. O programa final não carrega dúvida nenhuma sobre tipos, e corre como se você tivesse escrito cada uma à mão.

O preço é outro: mais tempo de compilação e um executável um pouco maior.

> [!sim] Use quando
>
> O código é **idêntico** para vários tipos: coleções, caches, funções de busca, respostas de API com um miolo variável.

> [!nao] Espere quando
>
> Só existe um tipo hoje. Escreva o concreto. Transformar em genérico depois é um passo curto, e desfazer um genérico inútil é chato.

> [!atencao] Quando ele não adivinha
>
> `let v = Vec::new();`, sem nunca pôr nada, dá erro: “preciso de uma anotação de tipo”. Diga na variável, `let v: Vec<u8> = …`, ou na chamada, `Vec::<u8>::new()`.
