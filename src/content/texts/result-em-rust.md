> [!definicao]
>
> `Result<T, E>` é a resposta de uma operação que **pode falhar**: `Ok(valor)`, quando deu certo, ou `Err(erro)`, com o motivo, quando deu errado. É um [enum](/conceitos/enums-em-rust) comum.

> [!analogia] A encomenda com aviso
>
> O entregador volta com uma de duas coisas: **o pacote** ou **um bilhete** dizendo “endereço não encontrado”. Nunca volta de mãos vazias e calado. E você precisa olhar o que veio antes de abrir a caixa.

```animacao
encomenda-com-aviso-rust
```

## Uma função que pode falhar

```rust src/main.rs
fn dividir(conta: f64, pessoas: u32) -> Result<f64, String> {
    if pessoas == 0 {
        return Err("não há ninguém para pagar".to_string());
    }
    Ok(conta / f64::from(pessoas))
}

fn main() {
    for pessoas in [4, 0] {
        match dividir(100.0, pessoas) {
            Ok(valor) => println!("cada um paga {valor}"),
            Err(motivo) => println!("não deu: {motivo}"),
        }
    }
}
```

```text
cada um paga 25
não deu: não há ninguém para pagar
```

A assinatura conta tudo: “devolvo um número, **ou** um texto com o motivo”. Quem chama não tem como dizer que não sabia.

## E o try/catch?

Não existe. Em linguagens com exceção, um erro **pula** por cima das funções até alguém apanhar, e nada na assinatura avisa. Em Rust, o erro **volta pela porta da frente**, como qualquer valor.

| Situação | Use |
| --- | --- |
| Pode não haver nada, e isso é normal | [`Option`](/conceitos/option-em-rust) |
| Pode falhar, e o motivo importa | `Result` |
| É um defeito do próprio programa | [`panic!`](/conceitos/panic-em-rust) |

## Um erro de verdade, da biblioteca padrão

```rust
let conteudo = std::fs::read_to_string("receita.txt");
match conteudo {
    Ok(texto) => println!("{texto}"),
    Err(erro) => println!("Erro: {erro}"),
}
```

```text
Erro: No such file or directory (os error 2)
```

O arquivo não existe. O programa **continua vivo**, e você decide o que fazer.

## Tratar conforme o motivo

```rust
use std::io::ErrorKind;

let texto = match std::fs::read_to_string("receita.txt") {
    Ok(texto) => texto,
    Err(e) if e.kind() == ErrorKind::NotFound => "receita em branco".to_string(),
    Err(e) => format!("problema sério: {e}"),
};
println!("{texto}");
```

```text
receita em branco
```

## Atalhos

São primos dos atalhos do `Option`:

```rust
let bom = "42".parse::<i32>();
let ruim = "x".parse::<i32>();

println!("{} {}", bom.clone().unwrap_or(0), ruim.clone().unwrap_or(0));
println!("{:?}", bom.map(|n| n + 1)); // mexe no Ok
println!(
    "{:?}",
    ruim.clone().map_err(|e| format!("número ruim: {e}"))
); // mexe no Err
println!("{:?}", ruim.ok()); // vira Option
```

```text
42 0
Ok(43)
Err("número ruim: invalid digit found in string")
None
```

## Ignorar gera aviso

```rust src/main.rs
fn main() {
    std::fs::remove_file("velho.txt");
}
```

```text
warning: unused `Result` that must be used
 --> src/main.rs:2:5
  |
2 |     std::fs::remove_file("velho.txt");
  |     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  |
  = note: this `Result` may be an `Err` variant, which should be handled
  = note: `#[warn(unused_must_use)]` (part of `#[warn(unused)]`) on by default
help: if you wish to disregard this recommendation, use `let _ = ...` to ignore the value
  |
2 |     let _ = std::fs::remove_file("velho.txt");
  |     +++++++
```

O aviso é um cutucão: “isto pode ter falhado, e você nem olhou”. Se for de propósito, escreva `let _ = …`, e fica claro para quem ler.

> [!sim] Devolva o erro, em vez de só imprimir
>
> Uma função que imprime “erro!” e segue a vida esconde o problema de quem a chamou. Devolva `Err` e deixe a decisão para cima. O [operador ?](/conceitos/operador-interrogacao-em-rust) faz isso com um caractere.

> [!atencao] String como erro é rascunho
>
> `Result<T, String>` serve para aprender. Quem recebe só consegue mostrar o texto, e não decidir com base nele. Em código de verdade, use um [erro próprio](/conceitos/erros-proprios-em-rust).
