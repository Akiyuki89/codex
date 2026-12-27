> [!definicao]
>
> Um **slice** (fatia) é uma referência para um **trecho seguido** de uma lista ou de um texto. Ele não copia nada: guarda onde começa e quantos itens tem.

> [!analogia] A janela do trem
>
> Pela janela, você vê um **pedaço** da paisagem. A paisagem não foi cortada nem levada para dentro do vagão. Mude a janela, e o trecho é outro. Se a paisagem some, a janela não tem o que mostrar.

```animacao
janela-do-trem-rust
```

## Escolher o trecho

```rust
let dias = ["seg", "ter", "qua", "qui", "sex", "sab", "dom"];

println!("{:?}", &dias[1..4]); // do 1 até antes do 4
println!("{:?}", &dias[..2]); // do começo
println!("{:?}", &dias[5..]); // até o fim
println!("{}", dias[2..].len());
```

```text
["ter", "qua", "qui"]
["seg", "ter"]
["sab", "dom"]
5
```

As posições começam em zero, e o fim **não entra**, como no [for](/conceitos/if-e-lacos-em-rust). Com `..=`, entra.

## Uma função que aceita tudo

```rust src/main.rs
fn soma(valores: &[i32]) -> i32 {
    let mut total = 0;
    for v in valores {
        total += v;
    }
    total
}

fn main() {
    let array = [1, 2, 3];
    let lista = vec![10, 20, 30, 40];
    println!("{}", soma(&array));
    println!("{}", soma(&lista));
    println!("{}", soma(&lista[2..]));
}
```

```text
6
100
70
```

`&[i32]` se lê: “uma vista de vários `i32`”. Por isso, em parâmetros, prefira `&[T]` a `&Vec<T>`, pelo mesmo motivo que `&str` ganha de `&String`. Aliás, **`&str` é um slice**: uma fatia de texto.

## Sem susto no limite

`lista[10]` numa lista curta para o programa. O `get` pergunta com educação:

```rust
let notas = vec![7, 9, 10];
println!("{:?}", notas.get(1));
println!("{:?}", notas.get(10));
println!("{:?}", notas.get(1..3));
```

```text
Some(9)
None
Some([9, 10])
```

`Some` quer dizer “tem”; `None`, “não tem”. É um [Option](/conceitos/option-em-rust).

## Ferramentas prontas

```rust
let vendas = [5, 8, 2, 9, 4, 7];

println!("{:?}", vendas.first());
println!("{}", vendas.contains(&9));
for dupla in vendas.chunks(2) {
    print!("{dupla:?} "); // de dois em dois
}
println!();
for vizinhos in vendas.windows(3) {
    print!("{} ", vizinhos.iter().sum::<i32>()); // janela que desliza
}
println!();
```

```text
Some(5)
true
[5, 8] [2, 9] [4, 7] 
15 19 15 20 
```

`windows` é a janela do trem andando: útil para médias móveis e comparações com o vizinho.

## Fatiar texto pede cuidado

```rust src/main.rs
fn main() {
    let palavra = "ação";
    println!("{}", &palavra[0..1]);
    println!("{}", &palavra[0..2]);
}
```

```text
a

thread 'main' (83387) panicked at src/main.rs:4:28:
end byte index 2 is not a char boundary; it is inside 'ç' (bytes 1..3 of string)
```

As posições do texto são **bytes**. O `ç` ocupa dois, e a fatia cairia no meio dele. Para letras, use `chars()`, em [texto e UTF-8](/conceitos/texto-e-utf-8-em-rust).

> [!atencao] Também dá para alterar pela janela
>
> `&mut lista[..3]` empresta só os três primeiros, com direito de mudar. Métodos como `sort`, `reverse` e `swap` são de slices: por isso funcionam em arrays e em `Vec`.
