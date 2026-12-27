> [!definicao]
>
> Uma **função** é um bloco de código com nome, que recebe valores e pode devolver outro. Em Rust, você escreve o **tipo** de cada entrada e o tipo da saída.

> [!analogia] O balcão da lavanderia
>
> Na placa está escrito: “aceitamos **roupa**, devolvemos **roupa passada**”. Ninguém tenta entregar um sofá. A assinatura da função é a placa: diz o que entra, o que sai, e o resto é problema da equipe lá dentro.

```animacao
balcao-da-lavanderia-rust
```

## A placa

```rust src/main.rs
fn multa(dias: u32, valor_por_dia: f64) -> f64 {
    f64::from(dias) * valor_por_dia
}

fn main() {
    let total = multa(4, 1.5);
    println!("Multa: R$ {total:.2}");
}
```

```text
Multa: R$ 6.00
```

- **`dias: u32`** — nome, dois-pontos, tipo. Sempre.
- **`-> f64`** — o tipo da resposta.
- **A última linha não tem `;`** — ela **é** a resposta.

Nomes de função usam minúsculas com sublinhado: `calcular_multa`.

## O ponto e vírgula que some com a resposta

```rust src/main.rs
fn dobro(n: i32) -> i32 {
    n * 2;
}

fn main() {
    println!("{}", dobro(4));
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:1:21
  |
1 | fn dobro(n: i32) -> i32 {
  |    -----            ^^^ expected `i32`, found `()`
  |    |
  |    implicitly returns `()` as its body has no tail or `return` expression
2 |     n * 2;
  |          - help: remove this semicolon to return this value
```

O `;` transforma a conta numa instrução e joga o resultado fora. A função passa a devolver `()`, o “nada”. A última linha do laudo diz tudo: “remova este ponto e vírgula”.

## Sair antes

O `return` existe, e serve para sair **no meio**:

```rust src/main.rs
fn desconto(idade: u32) -> u32 {
    if idade < 12 {
        return 100;
    }
    if idade >= 60 {
        return 50;
    }
    0
}

fn main() {
    println!("{} {} {}", desconto(8), desconto(30), desconto(70));
}
```

```text
100 0 50
```

## Devolver mais de um valor

```rust src/main.rs
fn menor_e_maior(a: i32, b: i32) -> (i32, i32) {
    if a < b { (a, b) } else { (b, a) }
}

fn main() {
    let (menor, maior) = menor_e_maior(9, 4);
    println!("de {menor} a {maior}");
}
```

```text
de 4 a 9
```

Se passar de dois ou três valores, crie uma [struct](/conceitos/structs-em-rust): nomes ajudam mais que posições.

## Função que não devolve nada

Sem a seta, a função devolve `()`. É o caso da `main` e de quem só mostra algo na tela.

## O que não existe aqui

- **Valor padrão** para parâmetro. Use [Option](/conceitos/option-em-rust) ou o padrão [builder](/conceitos/builder-em-rust).
- **Duas funções com o mesmo nome** e parâmetros diferentes no mesmo lugar.
- **Quantidade livre** de argumentos. Só [macros](/conceitos/macros-declarativas-em-rust), como `println!`, aceitam isso. Para vários valores, receba uma lista.

> [!atencao] A ordem no arquivo não importa
>
> A `main` pode chamar uma função escrita embaixo dela. Muita gente põe a `main` no alto e os detalhes depois, como num jornal: primeiro a manchete.
