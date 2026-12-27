> [!definicao]
>
> O **tipo** diz o que cabe num valor e o que se pode fazer com ele. Em Rust, todo valor tem um tipo conhecido **na compilação**. Quase sempre o compilador descobre sozinho qual é.

> [!analogia] Potes com tamanho marcado
>
> Na cozinha, há pote de 1 litro, de 2 e de 5. Você escolhe pelo que vai guardar. Pôr 3 litros no pote de 1 faz transbordar. Em Rust, o tamanho está escrito no pote: `u8`, `i32`, `i64`.

```animacao
potes-de-tamanho-marcado-rust
```

## Números inteiros

| Bits | Com sinal | Sem sinal | O maior sem sinal |
| --- | --- | --- | --- |
| 8 | `i8` | `u8` | 255 |
| 16 | `i16` | `u16` | 65.535 |
| 32 | `i32` | `u32` | cerca de 4 bilhões |
| 64 | `i64` | `u64` | cerca de 18 quintilhões |
| 128 | `i128` | `u128` | um número com 39 dígitos |

O `i` aceita negativos. O `u`, de *unsigned*, começa no zero. Existe ainda o `usize`, do tamanho do endereço de memória da máquina: é ele que conta posições em listas.

```rust
let andar = -2; // i32, o padrão
let visitas: u64 = 7_500_000_000; // o _ só ajuda a ler
let letra_a: u8 = b'A'; // o número da letra A
println!("{andar} {visitas} {letra_a}");
```

```text
-2 7500000000 65
```

## Os outros básicos

```rust
let preco = 19.9; // f64, número com vírgula
let aberto = true; // bool: true ou false
let inicial = 'Ç'; // char: um caractere, entre aspas simples
println!("{preco} {aberto} {inicial}");
```

```text
19.9 true Ç
```

Aspas **simples** são de `char`. Aspas **duplas** são de [texto](/conceitos/string-e-str).

## Converter

Rust não mistura tipos numéricos por conta própria. Você escolhe como converter:

```rust
let pequeno: u8 = 200;
let grande = u32::from(pequeno); // sempre cabe
let talvez = u8::try_from(300_i32); // pode não caber
let cortado = 300_i32 as u8; // corta sem avisar

println!("{grande}");
println!("{talvez:?}");
println!("{cortado}");
```

```text
200
Err(TryFromIntError(PosOverflow))
44
```

- **`from`** só existe quando o valor **sempre** cabe.
- **`try_from`** devolve um aviso quando não cabe.
- **`as`** força. O 300 virou 44, porque só os últimos 8 bits ficaram. Use com cuidado.

## Quando transborda

Somar 1 a um `u8` que vale 255 não cabe. Em desenvolvimento, o programa **para** com erro. Na versão `--release`, ele dá a volta e recomeça do zero. Para decidir você mesmo:

```rust
let cheio: u8 = 255;
println!("{:?}", cheio.checked_add(1)); // Nada: não coube
println!("{}", cheio.saturating_add(1)); // Para no máximo
println!("{}", cheio.wrapping_add(1)); // Dá a volta
```

```text
None
255
0
```

## Tuplas: juntar tipos diferentes

```rust
let livro = ("Vidas Secas", 1938, 34.9);
println!("{} saiu em {}", livro.0, livro.1);

let (titulo, _, preco) = livro; // abre o pacote
println!("{titulo}: R$ {preco}");
```

```text
Vidas Secas saiu em 1938
Vidas Secas: R$ 34.9
```

A tupla vazia, `()`, chama-se *unit* e quer dizer “nada a informar”.

## Arrays: vários iguais, tamanho fixo

```rust src/main.rs
fn main() {
    let semana = [12, 8, 15, 9, 20, 31, 27];
    let zeros = [0; 5]; // cinco zeros
    println!("{} dias, {zeros:?}", semana.len());

    let dia = std::env::args().count() + 9; // só se conhece rodando
    println!("{}", semana[dia]);
}
```

```text
7 dias, [0, 0, 0, 0, 0]

thread 'main' (81520) panicked at src/main.rs:7:20:
index out of bounds: the len is 7 but the index is 10
```

As posições começam em **zero**. Pedir a posição 10 de uma lista de 7 **para o programa**, com o motivo na tela. Em C, a mesma conta leria um pedaço qualquer da memória. Para uma lista que cresce, use [Vec](/conceitos/vec-em-rust).

> [!atencao] Dinheiro não é f64
>
> `0.1 + 0.2` em `f64` dá 0,30000000000000004. Guarde dinheiro em **centavos**, num `i64`, ou use uma crate de decimais, como a `rust_decimal`.
