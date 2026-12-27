> [!definicao]
>
> Uma **variável** é um nome para um valor. Em Rust, ela nasce **imutável**: depois de receber o valor, não troca mais. Para poder trocar, escreva `mut`, de *mutable*.

> [!analogia] Caneta e lápis
>
> Preencher um formulário a **caneta** dá segurança: quem ler amanhã sabe que ninguém mexeu. O **lápis** serve para o rascunho, que ainda vai mudar. Em Rust, `let` é caneta. `let mut` é lápis, e está escrito na etiqueta.

```animacao
caneta-e-lapis-rust
```

## A caneta

```rust src/main.rs
fn main() {
    let estoque = 10;
    println!("Temos {estoque}");
    estoque = 9;
    println!("Temos {estoque}");
}
```

```text
error[E0384]: cannot assign twice to immutable variable `estoque`
 --> src/main.rs:4:5
  |
2 |     let estoque = 10;
  |         ------- first assignment to `estoque`
3 |     println!("Temos {estoque}");
4 |     estoque = 9;
  |     ^^^^^^^^^^^ cannot assign twice to immutable variable
  |
help: consider making this binding mutable
  |
2 |     let mut estoque = 10;
  |         +++
```

A mensagem diz: “não dá para atribuir duas vezes a uma variável imutável”. E o `help` já sugere a saída.

## O lápis

```rust src/main.rs
fn main() {
    let mut estoque = 10;
    println!("Temos {estoque}");
    estoque = 9;
    estoque -= 2; // o mesmo que: estoque = estoque - 2
    println!("Temos {estoque}");
}
```

```text
Temos 10
Temos 7
```

Por que travar por padrão? Porque, num programa grande, a pergunta mais comum é “quem mudou isto?”. Sem `mut`, a resposta já é: ninguém.

## Repetir o nome: shadowing

Você pode usar `let` de novo com o **mesmo nome**. A variável nova faz sombra na antiga. O nome disso é *shadowing*:

```rust
let idade = " 42 "; // texto, com espaços
let idade = idade.trim(); // texto, sem espaços
let idade: u32 = idade.parse().unwrap(); // número
println!("Ano que vem: {}", idade + 1);
```

```text
Ano que vem: 43
```

São **três** variáveis com um nome só, cada uma com o seu tipo. É útil quando o valor vai sendo preparado em etapas, e evita nomes como `idade_texto2`. O `unwrap` quer dizer “tenho certeza de que deu certo”; ele é explicado em [Option](/conceitos/option-em-rust).

| | `mut` | Shadowing |
| --- | --- | --- |
| Quantas variáveis | Uma, que muda | Uma nova a cada `let` |
| Pode trocar o tipo | Não | Sim |
| Uso típico | Contador, soma, lista que cresce | Transformar em etapas |

## Constantes

Para um valor fixo do programa inteiro, use `const`. O tipo é obrigatório e o nome vai em maiúsculas:

```rust src/main.rs
const LIMITE_DE_LIVROS: u32 = 3;
const DIAS_EM_SEGUNDOS: u32 = 7 * 24 * 60 * 60;

fn main() {
    println!("Até {LIMITE_DE_LIVROS} livros por {DIAS_EM_SEGUNDOS} segundos.");
}
```

```text
Até 3 livros por 604800 segundos.
```

A conta é feita na compilação. Existe também o `static`, um valor com **endereço único** que vive do começo ao fim do programa. Na dúvida, use `const`.

## Quem não é usada recebe aviso

Uma variável sem uso gera um aviso. Se for de propósito, comece o nome com `_`:

```rust
let _reservado = "para depois";
println!("Sem avisos.");
```

```text
Sem avisos.
```

> [!sim] Comece sempre com let
>
> Só acrescente `mut` quando o compilador pedir. No fim, os poucos `mut` do código mostram onde as coisas mudam.

> [!atencao] O tipo não muda nunca
>
> `let mut x = 5;` permite trocar o 5 por 6, e não por `"seis"`. O `mut` libera o **valor**. O tipo fica decidido na criação.
