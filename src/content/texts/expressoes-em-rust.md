> [!definicao]
>
> Uma **expressão** é um pedaço de código que **produz um valor**: `2 + 3` produz 5. Uma **instrução** faz algo e não produz nada, como `let x = 1;`. Em Rust, quase tudo é expressão, inclusive `if` e blocos entre chaves.

> [!analogia] A máquina de suco e o interruptor
>
> O **interruptor** faz algo, e não devolve nada na sua mão. A **máquina de suco** faz algo e entrega um copo. Em muitas linguagens, o `if` é interruptor. Em Rust, é máquina de suco: você pode pôr um copo embaixo.

```animacao
maquina-de-suco-rust
```

## O if que entrega um valor

```rust
let dias = 12;
let situacao = if dias > 7 { "atrasado" } else { "no prazo" };
println!("{situacao}");
```

```text
atrasado
```

É por isso que Rust não tem o `condicao ? a : b` de outras linguagens. O `if` já faz o serviço. O nome `situacao` recebe um valor uma vez só, e não precisa de `mut`.

## Os dois lados com o mesmo tipo

```rust src/main.rs
fn main() {
    let aberto = true;
    let vagas = if aberto { 10 } else { "nenhuma" };
    println!("{vagas}");
}
```

```text
error[E0308]: `if` and `else` have incompatible types
 --> src/main.rs:3:41
  |
3 |     let vagas = if aberto { 10 } else { "nenhuma" };
  |                             --          ^^^^^^^^^ expected integer, found `&str`
  |                             |
  |                             expected because of this
```

De que tipo seria `vagas`? O compilador precisa de uma resposta só. Aqui, `0` no lugar de `"nenhuma"` resolve.

## Blocos também valem

Um par de chaves cria um cantinho com variáveis próprias. A última linha sem `;` é o valor que sai:

```rust
let total = {
    let preco = 50.0;
    let quantidade = 3.0;
    preco * quantidade
};
println!("{total}");
```

```text
150
```

`preco` e `quantidade` somem no fim do bloco. Fica só o resultado, sem rascunho espalhado.

## O ponto e vírgula decide

| Você escreve | Produz |
| --- | --- |
| `preco * 3` | O resultado |
| `preco * 3;` | `()`, ou seja, nada |
| `let x = 3;` | Instrução: não pode ser usada como valor |

Pense no `;` como “jogue o copo fora e siga”.

## Um uso real

```rust src/main.rs
fn frete(cidade: &str, total: f64) -> f64 {
    let base = if cidade == "Recife" { 10.0 } else { 25.0 };
    if total >= 200.0 { 0.0 } else { base }
}

fn main() {
    println!("{}", frete("Recife", 80.0));
    println!("{}", frete("Manaus", 80.0));
    println!("{}", frete("Manaus", 350.0));
}
```

```text
10
25
0
```

O corpo inteiro da função é um bloco. Por isso a última linha é a resposta: é a mesma regra, em outro lugar.

> [!nao] Tudo numa linha só
>
> Um `if` dentro de outro dentro de um `let` compila, e ninguém entende. Passou de duas saídas, quebre em linhas ou use [match](/conceitos/match-em-rust).

> [!atencao] O caminho que nunca volta
>
> `let n = if ok { 5 } else { return; };` funciona, mesmo com lados diferentes. Quem dá `return` não entrega valor nenhum, então combina com qualquer tipo. Esse “nunca volta” tem símbolo próprio, `!`, e pode ser usado como tipo desde o Rust 1.100.
