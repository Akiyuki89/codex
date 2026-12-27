> [!definicao]
>
> **Move** é a transferência de posse. Quando você faz `let b = a;`, o valor passa a ser de `b`, e `a` deixa de valer.

> [!analogia] O documento do carro
>
> Você vende o carro e entrega o **documento**. O carro continua o mesmo, na mesma vaga. O que mudou foi o nome no papel. A partir daí, você não pode mais dirigir, nem vender de novo. Tentar é o erro `E0382`.

```animacao
documento-do-carro-rust
```

## A transferência

```rust src/main.rs
fn main() {
    let ana = String::from("Dom Casmurro");
    let bia = ana;

    println!("Bia tem {bia}");
    println!("Ana tem {ana}");
}
```

```text
error[E0382]: borrow of moved value: `ana`
 --> src/main.rs:6:24
  |
2 |     let ana = String::from("Dom Casmurro");
  |         --- move occurs because `ana` has type `String`, which does not implement the `Copy` trait
3 |     let bia = ana;
  |               --- value moved here
...
6 |     println!("Ana tem {ana}");
  |                        ^^^ value borrowed here after move
  |
help: consider cloning the value if the performance cost is acceptable
  |
3 |     let bia = ana.clone();
  |                  ++++++++
```

Leia o laudo como uma história em três linhas:

1. **move occurs because…** — `ana` tem o tipo `String`, que não se copia sozinho.
2. **value moved here** — foi aqui que o livro mudou de mão.
3. **value borrowed here after move** — e aqui você tentou usar o que já não era seu.

## Por que não copiar

Copiar um texto de 200 MB sem avisar seria caro. Deixar os dois como donos faria os dois devolverem a mesma memória. Rust escolheu a terceira opção: **um dono só**, sem cópia escondida.

## Funções também recebem a posse

```rust src/main.rs
fn guardar(livro: String) {
    println!("Guardei {livro}");
} // o livro é devolvido aqui

fn main() {
    let meu = String::from("Vidas Secas");
    guardar(meu);
    println!("Ainda tenho {meu}?");
}
```

```text
error[E0382]: borrow of moved value: `meu`
 --> src/main.rs:8:28
  |
6 |     let meu = String::from("Vidas Secas");
  |         --- move occurs because `meu` has type `String`, which does not implement the `Copy` trait
7 |     guardar(meu);
  |             --- value moved here
8 |     println!("Ainda tenho {meu}?");
  |                            ^^^ value borrowed here after move
  |
note: consider changing this parameter type in function `guardar` to borrow instead if owning the value isn't necessary
 --> src/main.rs:1:19
  |
1 | fn guardar(livro: String) {
  |    -------        ^^^^^^ this parameter takes ownership of the value
  |    |
  |    in this function
```

O próprio compilador observa, na `note`: esta função poderia **pegar emprestado** em vez de tomar posse, se não precisar mesmo dela.

## As três saídas

**1. Emprestar.** É a melhor na maioria das vezes:

```rust src/main.rs
fn mostrar(livro: &str) {
    println!("Vi {livro}");
}

fn main() {
    let meu = String::from("Vidas Secas");
    mostrar(&meu);
    println!("Ainda tenho {meu}.");
}
```

```text
Vi Vidas Secas
Ainda tenho Vidas Secas.
```

**2. Devolver.** A função recebe, trabalha e entrega de volta:

```rust src/main.rs
fn carimbar(mut livro: String) -> String {
    livro.push_str(" [carimbado]");
    livro
}

fn main() {
    let meu = String::from("Vidas Secas");
    let meu = carimbar(meu);
    println!("{meu}");
}
```

```text
Vidas Secas [carimbado]
```

**3. Copiar** com [clone](/conceitos/copy-e-clone), quando você precisa mesmo de dois.

## O laço que gasta a lista

```rust src/main.rs
fn main() {
    let livros = vec![String::from("Iracema"), String::from("Senhora")];
    for livro in livros {
        println!("{livro}");
    }
    println!("Eram {}", livros.len());
}
```

```text
error[E0382]: borrow of moved value: `livros`
 --> src/main.rs:6:25
  |
2 |     let livros = vec![String::from("Iracema"), String::from("Senhora")];
  |         ------ move occurs because `livros` has type `Vec<String>`, which does not implement the `Copy` trait
3 |     for livro in livros {
  |                  ------ `livros` moved due to this implicit call to `.into_iter()`
...
6 |     println!("Eram {}", livros.len());
```

O `for` tomou posse da lista. Com `for livro in &livros`, ele só passa os olhos.

> [!atencao] Mover é barato
>
> O move copia só a etiqueta: 24 bytes para uma `String`, tenha ela 3 letras ou 3 milhões. Entregar um valor grande a uma função **não** duplica o conteúdo.
