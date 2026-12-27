> [!definicao]
>
> `match` compara um valor com uma lista de **moldes** (*patterns*), de cima para baixo, e executa o primeiro que combina. Ele é uma [expressão](/conceitos/expressoes-em-rust): entrega um valor.

> [!analogia] O brinquedo de encaixar formas
>
> A criança tem um cubo, uma bola e uma estrela, e uma caixa com buracos. Cada peça só passa no **buraco da forma dela**. Se inventarem uma peça nova e não houver buraco, a fábrica **nem vende** o brinquedo. É o que o compilador faz quando falta um caso.

```animacao
brinquedo-de-encaixe-rust
```

## Moldes de valores

```rust src/main.rs
fn faixa(nota: u32) -> &'static str {
    match nota {
        10 => "perfeito",
        7..=9 => "passou",
        5 | 6 => "recuperação",
        0..=4 => "reprovou",
        _ => "nota inválida",
    }
}

fn main() {
    for n in [10, 8, 6, 2, 11] {
        println!("{n}: {}", faixa(n));
    }
}
```

```text
10: perfeito
8: passou
6: recuperação
2: reprovou
11: nota inválida
```

- `7..=9` — um intervalo.
- `5 | 6` — um **ou** outro.
- `_` — qualquer coisa. Fica por último.

## Esquecer um caso não compila

```rust src/main.rs
enum Sinal {
    Verde,
    Amarelo,
    Vermelho,
}

fn main() {
    let sinal = Sinal::Verde;
    match sinal {
        Sinal::Verde => println!("siga"),
        Sinal::Vermelho => println!("pare"),
    }
}
```

```text
error[E0004]: non-exhaustive patterns: `Sinal::Amarelo` not covered
  --> src/main.rs:9:11
   |
 9 |     match sinal {
   |           ^^^^^ pattern `Sinal::Amarelo` not covered
```

É um presente para o futuro. Daqui a um ano, você acrescenta uma variante ao enum, e o compilador mostra **todos** os lugares que precisam decidir o que fazer com ela.

## Abrir o pacote

```rust src/main.rs
struct Ponto {
    x: i32,
    y: i32,
}

fn onde(p: &Ponto) -> String {
    match p {
        Ponto { x: 0, y: 0 } => "na origem".to_string(),
        Ponto { x, y: 0 } => format!("no chão, em x = {x}"),
        Ponto { x: 0, .. } => "na parede".to_string(),
        Ponto { x, y } => format!("solto em {x}, {y}"),
    }
}

fn main() {
    for p in [
        Ponto { x: 0, y: 0 },
        Ponto { x: 3, y: 0 },
        Ponto { x: 0, y: 5 },
        Ponto { x: 2, y: 9 },
    ] {
        println!("{}", onde(&p));
    }
}
```

```text
na origem
no chão, em x = 3
na parede
solto em 2, 9
```

`..` ignora os outros campos. Dá para abrir tuplas, listas e enums do mesmo jeito.

## Refinar com if

Uma condição depois do molde se chama **guarda**. E o `@` guarda o valor num nome enquanto testa:

```rust src/main.rs
fn entrada(idade: u32, socio: bool) -> String {
    match idade {
        0..=5 => "grátis".to_string(),
        _ if socio => "meia, sócio".to_string(),
        idosa @ 60.. => format!("meia, {idosa} anos"),
        _ => "inteira".to_string(),
    }
}

fn main() {
    println!("{}", entrada(3, false));
    println!("{}", entrada(30, true));
    println!("{}", entrada(72, false));
    println!("{}", entrada(30, false));
}
```

```text
grátis
meia, sócio
meia, 72 anos
inteira
```

Desde o Rust 1.95, a guarda também aceita um molde: `Some(texto) if let Ok(n) = texto.parse::<u32>() => …`.

## Listas por formato

```rust src/main.rs
fn fila(pessoas: &[&str]) -> String {
    match pessoas {
        [] => "vazia".to_string(),
        [so] => format!("só {so}"),
        [primeira, .., ultima] => format!("de {primeira} a {ultima}"),
    }
}

fn main() {
    println!(
        "{} / {} / {}",
        fila(&[]),
        fila(&["Ana"]),
        fila(&["Ana", "Bia", "Caio"])
    );
}
```

```text
vazia / só Ana / de Ana a Caio
```

> [!nao] Usar _ num enum seu
>
> O `_` apaga o aviso de caso esquecido. Em enums que você controla, escreva todas as variantes. Guarde o `_` para números, textos e enums de outras pessoas.

> [!atencao] Um nome no molde cria variável
>
> `match cor { vermelho => … }` não compara com a constante `vermelho`: cria uma variável nova, que combina com **tudo**. Constantes vão em maiúsculas, e variantes levam o nome do enum. O compilador avisa que os casos seguintes nunca serão alcançados.
