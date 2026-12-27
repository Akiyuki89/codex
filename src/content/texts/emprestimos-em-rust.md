> [!definicao]
>
> **Emprestar** (*borrow*) é deixar alguém usar um valor sem virar dono. Você cria uma **referência** com o sinal `&`. Ela é um endereço: aponta para o valor, que continua onde estava.

> [!analogia] Ler na mesa da biblioteca
>
> Você não leva o livro para casa. **Lê ali na mesa**, e devolve. O nome na ficha não muda. E cabem várias pessoas olhando a mesma página, porque ler não atrapalha ninguém.

```animacao
leitura-na-mesa-rust
```

## Emprestar para uma função

```rust src/main.rs
fn contar_letras(texto: &String) -> usize {
    texto.chars().count()
}

fn main() {
    let titulo = String::from("Ficções");
    let letras = contar_letras(&titulo);
    println!("{titulo} tem {letras} letras");
}
```

```text
Ficções tem 7 letras
```

- **`&titulo`** — “empreste o título”.
- **`texto: &String`** — “recebo emprestado”.
- Depois da chamada, `titulo` continua valendo, porque a posse **não saiu** da `main`.

Na prática, prefira `&str` em vez de `&String`: aceita mais coisas, como explica [String e &str](/conceitos/string-e-str).

## Vários leitores

```rust
let livro = String::from("Quincas Borba");
let ana = &livro;
let bia = &livro;
println!("{ana} | {bia} | {livro}");
```

```text
Quincas Borba | Quincas Borba | Quincas Borba
```

Três nomes, **um texto só** na memória.

## Quem lê não altera

```rust src/main.rs
fn riscar(texto: &String) {
    texto.push_str(" (riscado)");
}

fn main() {
    let livro = String::from("Quincas Borba");
    riscar(&livro);
    println!("{livro}");
}
```

```text
error[E0596]: cannot borrow `*texto` as mutable, as it is behind a `&` reference
 --> src/main.rs:2:5
  |
2 |     texto.push_str(" (riscado)");
  |     ^^^^^ `texto` is a `&` reference, so it cannot be borrowed as mutable
  |
help: consider changing this to be a mutable reference
  |
1 | fn riscar(texto: &mut String) {
  |                   +++
```

“Não posso emprestar `*texto` como mutável, porque está atrás de uma referência `&`.” Para alterar, existe outro tipo de empréstimo, o [`&mut`](/conceitos/emprestimo-mutavel).

## O asterisco

`&` cria a referência. `*` faz o caminho contrário: **segue** o endereço até o valor.

```rust
let idade = 41;
let r = &idade;
println!("{}", *r + 1);
println!("{}", *r == 41);
```

```text
42
true
```

Você verá poucos asteriscos por aí. O ponto (`r.metodo()`) e o `println!` já seguem a referência sozinhos.

## Emprestar ou entregar

| A função precisa… | Receba |
| --- | --- |
| Só ler | `&T` |
| Alterar o que é de quem chamou | `&mut T` |
| Guardar para sempre, ou consumir | `T` |

> [!sim] O padrão
>
> Comece por `&T`. Só tome posse quando for guardar o valor em algum lugar.

> [!atencao] Referência nunca é vazia
>
> Em Rust, uma `&T` sempre aponta para algo que existe. Não há `null` aqui. Quando pode não haver nada, o tipo diz isso às claras: [Option](/conceitos/option-em-rust).
