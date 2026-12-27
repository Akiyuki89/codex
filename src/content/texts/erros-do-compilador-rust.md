> [!definicao]
>
> Quando o código tem um problema, o compilador para e escreve um **laudo**: o que houve, em que linha e, quase sempre, uma sugestão. Aprender a ler esse laudo é a habilidade que mais economiza tempo em Rust.

> [!analogia] O exame de sangue comentado
>
> Um exame ruim traz só “glicose: 140”. Um exame bom traz o número, marca **onde** está fora do normal, explica **por quê** e escreve embaixo: “procure tal médico”. O laudo do Rust é do segundo tipo. Assusta pelo tamanho, e o tamanho é ajuda.

```animacao
exame-comentado-rust
```

## Um erro de verdade

Falta um detalhe neste programa:

```rust src/main.rs
fn main() {
    let idade: i32 = "42";
    println!("{idade}");
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:2:22
  |
2 |     let idade: i32 = "42";
  |                ---   ^^^^ expected `i32`, found `&str`
  |                |
  |                expected due to this
```

Leia de cima para baixo:

1. **`error[E0308]: mismatched types`** — o resumo: “os tipos não combinam”.
2. **`--> src/main.rs:2:22`** — o endereço: arquivo, linha 2, coluna 22.
3. **`^^^^`** — o ponto exato, com o recado: “esperava `i32`, encontrei `&str`”.
4. **`---`** — um lugar que ajuda a entender: “foi aqui que você pediu `i32`”.

`i32` é um número inteiro. `"42"`, entre aspas, é um texto. Conserto: tire as aspas.

```rust src/main.rs
fn main() {
    let idade: i32 = 42;
    println!("{idade}");
}
```

```text
42
```

## Quando a resposta vem junto

Às vezes, o conserto está escrito no próprio laudo:

```rust src/main.rs
fn main() {
    let quantidade = 3;
    println!("{}", quantidad);
}
```

```text
error[E0425]: cannot find value `quantidad` in this scope
 --> src/main.rs:3:20
  |
3 |     println!("{}", quantidad);
  |                    ^^^^^^^^^ not found in this scope
  |
help: a local variable with a similar name exists
  |
3 |     println!("{}", quantidade);
  |                             +
```

Repare no **help**: ele achou um nome parecido e mostra a linha corrigida, com `+` no que entra.

## Pedir a explicação longa

Todo código `E0…` tem uma página com exemplos:

```bash
rustc --explain E0308
```

No editor, com o rust-analyzer, basta parar o mouse sobre o erro. Muitos consertos aparecem como uma lâmpada: um clique e pronto.

## Erro ou aviso

| Palavra | Significa |
| --- | --- |
| `error` | Não compila. Precisa resolver |
| `warning` | Compila, mas há algo estranho, como uma variável que ninguém usa |
| `note` | Informação extra |
| `help` | Sugestão de conserto |

```rust src/main.rs
fn main() {
    let desconto = 10;
    println!("Total: 90");
}
```

```text
warning: unused variable: `desconto`
 --> src/main.rs:2:9
  |
2 |     let desconto = 10;
  |         ^^^^^^^^ help: if this is intentional, prefix it with an underscore: `_desconto`
  |
  = note: `#[warn(unused_variables)]` (part of `#[warn(unused)]`) on by default
```

O programa roda, mas o aviso levanta uma boa pergunta: será que você esqueceu de aplicar o desconto?

## Um método que funciona

**Quando a tela encher de erros**

```fluxo
Suba até o primeiro erro
Leia a primeira linha e o endereço
Procure uma linha help
Conserte só esse e rode cargo check
Repita até limpar
```

> [!atencao] Vinte erros podem ser um só
>
> Uma vírgula esquecida confunde tudo o que vem depois. Conserte o **primeiro** da lista e compile outra vez. É comum os outros sumirem juntos.
