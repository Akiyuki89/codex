> [!definicao]
>
> O **borrow checker** é a parte do compilador que confere os empréstimos. Ele aplica duas regras: **muitos leitores ou um escritor**, e **ninguém aponta para o que não existe mais**.

> [!analogia] O semáforo do cruzamento
>
> Quando o sinal abre para os **pedestres**, passam dez, vinte, lado a lado. Quando abre para o **caminhão**, passa só ele. Os dois ao mesmo tempo, nunca. O semáforo parece chato até o dia em que ele falta.

```animacao
semaforo-dos-emprestimos-rust
```

## A regra em uma tabela

| Já existe… | Pedir mais um `&` | Pedir um `&mut` |
| --- | --- | --- |
| Nada | Pode | Pode |
| Um ou mais `&` | Pode | **Não** |
| Um `&mut` | **Não** | **Não** |

## O erro mais comum

```rust src/main.rs
fn main() {
    let mut notas = vec![7, 9, 10];
    let primeira = &notas[0];
    notas.push(8);
    println!("{primeira}");
}
```

```text
error[E0502]: cannot borrow `notas` as mutable because it is also borrowed as immutable
 --> src/main.rs:4:5
  |
3 |     let primeira = &notas[0];
  |                     ----- immutable borrow occurs here
4 |     notas.push(8);
  |     ^^^^^^^^^^^^^ mutable borrow occurs here
5 |     println!("{primeira}");
  |                -------- immutable borrow later used here
```

O `push` pode mudar a lista inteira de lugar, e `primeira` ficaria apontando para um endereço abandonado. O laudo mostra os três momentos: o empréstimo, a alteração e o uso tardio.

## Quatro saídas

**1. Trocar a ordem.** Use antes, altere depois:

```rust
let mut notas = vec![7, 9, 10];
let primeira = &notas[0];
println!("{primeira}"); // último uso
notas.push(8); // agora pode
println!("{notas:?}");
```

```text
7
[7, 9, 10, 8]
```

**2. Copiar o que é pequeno.** Um número não precisa de referência:

```rust
let mut notas = vec![7, 9, 10];
let primeira = notas[0]; // cópia
notas.push(8);
println!("{primeira} {notas:?}");
```

```text
7 [7, 9, 10, 8]
```

**3. Guardar a posição**, e não a referência. Um índice é só um número.

**4. Separar as partes.** Dois campos de uma struct podem ser emprestados ao mesmo tempo. Dois pedaços de uma lista também, com `split_at_mut`:

```rust
let mut placar = [10, 20, 30, 40];
let (casa, fora) = placar.split_at_mut(2);
casa[0] += 1;
fora[0] += 5;
println!("{placar:?}");
```

```text
[11, 20, 35, 40]
```

## Mover o que está emprestado

```rust src/main.rs
fn main() {
    let livro = String::from("Lucíola");
    let leitora = &livro;
    drop(livro);
    println!("{leitora}");
}
```

```text
error[E0505]: cannot move out of `livro` because it is borrowed
 --> src/main.rs:4:10
  |
2 |     let livro = String::from("Lucíola");
  |         ----- binding `livro` declared here
3 |     let leitora = &livro;
  |                   ------ borrow of `livro` occurs here
4 |     drop(livro);
  |          ^^^^^ move out of `livro` occurs here
5 |     println!("{leitora}");
  |                ------- borrow later used here
```

`drop` joga o livro fora. Só que ainda há alguém lendo. O bibliotecário não deixa.

## Quando ele reclama

**Antes de sair pondo clone**

```fluxo
Ache as três linhas do laudo: onde emprestou, onde mudou, onde usou
Pergunte se a ordem pode ser outra
Pergunte se dá para copiar um valor pequeno
Pergunte se cada parte pode ser separada
Só então pense em clone ou em RefCell
```

Muitas vezes, o erro aponta um **desenho** confuso: duas partes do código querem mandar no mesmo dado. Dar um dono claro costuma melhorar o programa, e não só o humor do compilador.

> [!atencao] Ele é cauteloso
>
> O borrow checker recusa todo programa perigoso e, de vez em quando, um que seria seguro, porque não conseguiu provar. Quando você tem certeza, há saídas controladas, como o [RefCell](/conceitos/refcell-em-rust), que confere na hora de rodar.
