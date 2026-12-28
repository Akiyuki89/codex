> [!definicao]
>
> **`panic!`** interrompe o programa porque aconteceu algo que **nunca deveria** acontecer. Ele mostra o motivo e o lugar, solta os recursos e para.

> [!analogia] O freio de emergência do metrô
>
> Ninguém puxa o freio porque perdeu a estação: para isso, desce na próxima. O freio é para **fogo no vagão**. Um arquivo que não existe é estação perdida, e pede [Result](/conceitos/result-em-rust). Uma conta que não faz sentido é fogo no vagão.

```animacao
freio-de-emergencia-rust
```

## Puxar o freio

```rust src/main.rs
fn vagas(total: u32, ocupadas: u32) -> u32 {
    if ocupadas > total {
        panic!("ocupadas ({ocupadas}) passa do total ({total})");
    }
    total - ocupadas
}

fn main() {
    println!("{}", vagas(10, 4));
    println!("{}", vagas(10, 12));
}
```

```text
6

thread 'main' (87304) panicked at src/main.rs:3:9:
ocupadas (12) passa do total (10)
note: run with `RUST_BACKTRACE=1` environment variable to display a backtrace
```

A mensagem traz arquivo, linha e coluna. A última linha ensina a ver mais: com `RUST_BACKTRACE=1 cargo run`, aparece a fila de chamadas que levou até ali.

## Quem puxa o freio sozinho

- Acessar uma posição que não existe: `lista[99]`.
- Dividir um inteiro por zero.
- Estourar um número, na versão de desenvolvimento.
- Chamar `unwrap()` num `None` ou `Err`.

## unwrap e expect

Os dois dizem “eu garanto que há um valor”. O `expect` conta **por que** você garante:

```rust src/main.rs
fn main() {
    let porta: u16 = "8080".parse().expect("a porta fixa do código é válida");
    println!("{porta}");

    let lida: u16 = "80a0"
        .parse()
        .expect("PORTA deve ser um número de 0 a 65535");
    println!("{lida}");
}
```

```text
8080

thread 'main' (87540) panicked at src/main.rs:7:10:
PORTA deve ser um número de 0 a 65535: ParseIntError { kind: InvalidDigit }
```

Um bom `expect` escreve a **expectativa**, e não “erro!”. Quem ler a falha às três da manhã já sabe o que conferir.

## Quando é aceitável

> [!sim] Pode
>
> Em testes, em exemplos, em rascunhos, e quando a falha é **impossível** por construção, como converter um texto fixo do próprio código. Também na partida do programa, se sem aquela configuração ele não serve para nada.

> [!nao] Não pode
>
> Com qualquer coisa que venha de fora: o que a pessoa digitou, arquivo, rede, banco. Isso **vai** falhar um dia, e o servidor não pode cair por causa de um CEP errado.

## Marcadores de obra

```rust src/main.rs
fn calcular_frete(_cep: &str) -> f64 {
    todo!("combinar a tabela com a transportadora")
}

fn main() {
    println!("{}", calcular_frete("50030-230"));
}
```

```text
thread 'main' (87724) panicked at src/main.rs:2:5:
not yet implemented: combinar a tabela com a transportadora
```

- **`todo!`** — ainda não fiz. Compila, e deixa você seguir desenhando o resto.
- **`unreachable!`** — este ponto nunca deveria ser alcançado.
- **`assert!(condicao)`** — confere e dá panic se for falso. É a base dos [testes](/conceitos/testes-unitarios-em-rust).

## O que acontece depois do freio

O panic **desmonta** a pilha: volta função por função, devolvendo a memória e fechando arquivos. Se foi numa [thread](/conceitos/threads-em-rust) secundária, só ela morre, e quem espera por ela recebe um `Err`. Se foi na principal, o programa termina, com código 101.

> [!atencao] Peça ajuda ao Clippy
>
> Ponha `unwrap_used = "warn"` em `[lints.clippy]`, no `Cargo.toml`, e cada `unwrap` esquecido vira aviso. É um bom hábito para servidores.
