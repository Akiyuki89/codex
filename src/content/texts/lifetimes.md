> [!definicao]
>
> **Lifetime** (tempo de vida) é o trecho do programa em que uma referência **vale**. A regra é uma só: ninguém pode continuar com o empréstimo depois que o **dono** foi embora.

> [!analogia] A carteirinha do clube
>
> Você entra na piscina com a carteirinha do seu tio, que é sócio. Se ele sai do clube na terça, sua carteirinha **perde o valor na terça**, por mais que você quisesse nadar no sábado. Lifetime é a data de validade do empréstimo, e quem manda nela é o sócio.

```animacao
carteirinha-do-clube-rust
```

## Um empréstimo vencido

```rust src/main.rs
fn main() {
    let emprestado;
    {
        let livro = String::from("Helena");
        emprestado = &livro;
    } // livro é devolvido aqui
    println!("{emprestado}");
}
```

```text
error[E0597]: `livro` does not live long enough
 --> src/main.rs:5:22
  |
4 |         let livro = String::from("Helena");
  |             ----- binding `livro` declared here
5 |         emprestado = &livro;
  |                      ^^^^^^ borrowed value does not live long enough
6 |     } // livro é devolvido aqui
  |     - `livro` dropped here while still borrowed
7 |     println!("{emprestado}");
  |                ---------- borrow later used here
```

Leia de cima para baixo: `livro` nasce aqui, é emprestado aqui, **morre aqui ainda emprestado**, e alguém tenta usar depois.

Desenhando as duas vidas:

| Linha | `livro` | `emprestado` |
| --- | --- | --- |
| `let livro = …` | vivo | |
| `emprestado = &livro` | vivo | vale |
| `}` | **acabou** | não pode mais valer |
| `println!` | | tentou usar |

Em C, esse programa compilaria e leria uma memória que já é de outro. O nome disso é **referência solta**, ou *dangling reference*.

## O conserto: o dono do lado de fora

```rust
let livro = String::from("Helena");
let emprestado;
{
    emprestado = &livro;
}
println!("{emprestado}");
```

```text
Helena
```

Agora o dono vive até o fim, e o empréstimo cabe dentro da vida dele.

## O caso que todo mundo encontra

Devolver uma referência para algo criado **dentro** da função:

```rust src/main.rs
fn montar_titulo() -> &String {
    let titulo = String::from("Helena");
    &titulo
}

fn main() {
    println!("{}", montar_titulo());
}
```

```text
error[E0106]: missing lifetime specifier
 --> src/main.rs:1:23
  |
1 | fn montar_titulo() -> &String {
  |                       ^ expected named lifetime parameter
  |
  = help: this function's return type contains a borrowed value, but there is no value for it to be borrowed from
```

“Esta função devolve um valor emprestado, mas não há **de quem** emprestar.” O `titulo` acaba junto com a função. Seria uma carteirinha de um sócio que já saiu.

A saída é entregar o **valor**, e não uma referência:

```rust src/main.rs
fn montar_titulo() -> String {
    String::from("Helena")
}

fn main() {
    println!("{}", montar_titulo());
}
```

```text
Helena
```

Isso é barato: um [move](/conceitos/move-em-rust) copia só a etiqueta.

## Você quase nunca escreve lifetimes

Todo empréstimo tem o seu, e o compilador os calcula. Você só precisa **escrever** um quando a função recebe **mais de uma** referência e devolve outra, porque aí falta informação. É o assunto do [próximo artigo](/conceitos/anotacoes-de-lifetime).

> [!sim] Regra de bolso
>
> Função que **cria** algo devolve o valor (`String`, `Vec`). Função que **escolhe um pedaço** do que recebeu pode devolver uma referência.

> [!atencao] Lifetime não estica nada
>
> Escrever uma anotação não faz o valor viver mais. Ela só **descreve** uma relação para o compilador conferir. Se o dono some cedo demais, a solução é mudar o dono de lugar.
