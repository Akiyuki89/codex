> [!definicao]
>
> `Option<T>` representa um valor que **pode não existir**. Ele é `Some(valor)`, quando há, ou `None`, quando não há. Não existe `null` em Rust.

> [!analogia] A caixa de presente
>
> Você recebe uma caixa fechada. Pode ter um relógio ou pode estar **vazia**. Ninguém consegue pôr no pulso uma caixa fechada: primeiro é preciso **abrir e olhar**. O `Option` é a caixa, e o compilador é quem impede de usar sem abrir.

```animacao
caixa-de-presente-rust
```

## Abrir com match

```rust src/main.rs
fn achar_livro(codigo: u32) -> Option<String> {
    if codigo == 7 {
        Some("Vidas Secas".to_string())
    } else {
        None
    }
}

fn main() {
    for codigo in [7, 8] {
        match achar_livro(codigo) {
            Some(titulo) => println!("{codigo}: {titulo}"),
            None => println!("{codigo}: não existe"),
        }
    }
}
```

```text
7: Vidas Secas
8: não existe
```

O tipo da resposta já conta a história: “devolvo uma `String`, **talvez**”.

## Usar sem abrir não compila

```rust src/main.rs
fn main() {
    let desconto: Option<i32> = Some(10);
    let total = 100 - desconto;
    println!("{total}");
}
```

```text
error[E0277]: cannot subtract `Option<i32>` from `{integer}`
 --> src/main.rs:3:21
  |
3 |     let total = 100 - desconto;
  |                     ^ no implementation for `{integer} - Option<i32>`
```

“Não dá para subtrair `Option<i32>` de um número.” É o erro mais famoso de outras linguagens, o acesso a algo nulo, pego **antes** de rodar.

## Atalhos que evitam o match

```rust
let com: Option<i32> = Some(10);
let sem: Option<i32> = None;

println!("{} {}", com.unwrap_or(0), sem.unwrap_or(0)); // reserva
println!("{:?} {:?}", com.map(|d| d * 2), sem.map(|d| d * 2)); // transforma
println!("{:?} {:?}", com.filter(|d| *d > 50), com.or(Some(1)));
println!("{} {}", com.is_some(), sem.is_none());
```

```text
10 0
Some(20) None
None Some(10)
true true
```

O `|d| d * 2` é uma [closure](/conceitos/closures-em-rust): uma função curtinha, sem nome.

| Quero… | Uso |
| --- | --- |
| Um valor reserva | `unwrap_or(0)` |
| Uma reserva cara de calcular | `unwrap_or_else(\|\| calcular())` |
| Transformar, se houver | `map(…)` |
| Encadear outra busca que pode falhar | `and_then(…)` |
| Transformar a falta em erro | `ok_or("não achei")` |

## Encadear buscas

```rust src/main.rs
fn primeira_letra(nomes: &[&str], posicao: usize) -> Option<char> {
    nomes.get(posicao)?.chars().next()
}

fn main() {
    let nomes = ["Ana", "Bia"];
    println!("{:?}", primeira_letra(&nomes, 1));
    println!("{:?}", primeira_letra(&nomes, 9));
}
```

```text
Some('B')
None
```

O `?` diz: “se for `None`, saia da função já, devolvendo `None`”. Ele brilha com erros, em [operador ?](/conceitos/operador-interrogacao-em-rust).

## unwrap: abrir com os dentes

```rust src/main.rs
fn main() {
    let vazia: Vec<i32> = Vec::new();
    println!("{}", vazia.first().unwrap());
}
```

```text
thread 'main' (84483) panicked at src/main.rs:3:34:
called `Option::unwrap()` on a `None` value
```

`unwrap()` diz “eu **garanto** que há algo”. Se não houver, o programa para. Em testes e exemplos, tudo bem. No código de verdade, prefira os atalhos, ou `expect("motivo")`, que ao menos explica.

> [!atencao] De graça, muitas vezes
>
> `Option<&T>` ocupa o mesmo espaço que `&T`: como uma referência nunca é zero, o Rust usa o zero para representar `None`. Você ganha a segurança sem pagar um byte.
