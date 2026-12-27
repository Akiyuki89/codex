> [!definicao]
>
> Todo texto em Rust é guardado em **UTF-8**, um código em que cada caractere ocupa de **1 a 4 bytes**. Letras sem acento ocupam 1; `ç` e `ã`, 2; emojis, 4.

> [!analogia] A estante com livros de larguras diferentes
>
> Numa estante, há livros finos e livros grossos. “Me dê o que está no **centímetro 7**” pode cair no meio de um deles. “Me dê o **terceiro livro**” sempre funciona, só que você precisa contar desde o começo. Bytes são centímetros. `chars` são os livros.

```animacao
livros-de-larguras-diferentes-rust
```

## Bytes e letras

```rust
let palavra = "ação";
println!("{} bytes", palavra.len());
println!("{} letras", palavra.chars().count());

for (posicao, letra) in palavra.char_indices() {
    print!("{posicao}:{letra} ");
}
println!();
```

```text
6 bytes
4 letras
0:a 1:ç 3:ã 5:o 
```

As posições pulam de 1 para 3 e de 3 para 5: `ç` e `ã` ocupam duas casas cada.

## Por que não existe texto[0]

```rust src/main.rs
fn main() {
    let palavra = "ação";
    println!("{}", palavra[0]);
}
```

```text
error[E0277]: the type `str` cannot be indexed by `{integer}`
 --> src/main.rs:3:28
  |
3 |     println!("{}", palavra[0]);
  |                            ^ string indices are ranges of `usize`
  |
  = help: the trait `SliceIndex<str>` is not implemented for `{integer}`
  = note: you can use `.chars().nth()` or `.bytes().nth()`
          for more information, see chapter 8 in The Book: <https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings>
```

Outras linguagens deixam, e devolvem meia letra ou escondem o custo de contar. Rust pede que você diga o que quer:

```rust
let palavra = "ação";
println!("{:?}", palavra.chars().next()); // primeira letra
println!("{:?}", palavra.chars().nth(2)); // terceira
println!("{}", palavra.chars().rev().collect::<String>()); // ao contrário
```

```text
Some('a')
Some('ã')
oãça
```

## O canivete

```rust
let frase = "  Olá, Mundo Grande  ";
println!("[{}]", frase.trim());
println!("{}", frase.trim().to_uppercase());
println!("{}", frase.contains("Mundo"));
println!("{}", frase.trim().replace("Grande", "Pequeno"));
println!("{:?}", frase.trim().starts_with("Olá"));
```

```text
[Olá, Mundo Grande]
OLÁ, MUNDO GRANDE
true
Olá, Mundo Pequeno
true
```

Nenhum desses altera o original. `trim` devolve uma vista; `to_uppercase` e `replace`, um texto novo.

## Cortar em pedaços

```rust
let linha = "ana,31,Recife";
let partes: Vec<&str> = linha.split(',').collect();
println!("{partes:?}");

let texto = "um  dois\ntrês";
println!("{:?}", texto.split_whitespace().collect::<Vec<_>>());
println!("{}", texto.lines().count());

if let Some((chave, valor)) = "cor=roxo".split_once('=') {
    println!("{chave} vale {valor}");
}
```

```text
["ana", "31", "Recife"]
["um", "dois", "três"]
2
cor vale roxo
```

Os pedaços são `&str`: apontam para o texto original, sem copiar. O `collect` junta os itens de um [iterador](/conceitos/iteradores-em-rust) numa lista.

## Texto vira número

```rust
let bom = "42".parse::<i32>();
let ruim = "4x2".parse::<i32>();
println!("{bom:?}");
println!("{ruim:?}");
```

```text
Ok(42)
Err(ParseIntError { kind: InvalidDigit })
```

O `parse` pode falhar, e por isso devolve um [Result](/conceitos/result-em-rust). O `::<i32>` diz para que tipo converter. Por causa do formato, o apelido é *turbofish*: `::<>` lembra um peixe.

## Primeira letra maiúscula

```rust src/main.rs
fn capitalizar(palavra: &str) -> String {
    let mut letras = palavra.chars();
    match letras.next() {
        Some(primeira) => primeira.to_uppercase().collect::<String>() + letras.as_str(),
        None => String::new(),
    }
}

fn main() {
    println!("{} {}", capitalizar("ágata"), capitalizar(""));
}
```

```text
Ágata 
```

`to_uppercase` de uma letra pode devolver **mais de uma**: o `ß` alemão vira `SS`. Por isso o `collect`.

> [!atencao] char ainda não é o que o olho vê
>
> Uma bandeira ou um emoji de família são vários `char` seguidos, desenhados como um só. Para cortar textos com emoji sem estragar nada, use a crate `unicode-segmentation`.
