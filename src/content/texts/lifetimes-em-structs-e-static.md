> [!definicao]
>
> Uma struct pode guardar uma **referência**, desde que declare de quem depende, com um lifetime. E **`'static`** é o lifetime mais longo: vale até o programa terminar.

> [!analogia] O marca-página e a placa da rua
>
> Um **marca-página** só serve enquanto o livro existir. Jogou o livro fora, ele marca nada. Já a **placa da rua** está lá antes de você chegar e continua depois. O marca-página é a struct com `'a`. A placa é o `'static`.

```animacao
marca-pagina-e-placa-rust
```

## A struct que depende de alguém

```rust src/main.rs
struct Trecho<'a> {
    texto: &'a str,
    pagina: u32,
}

fn main() {
    let livro = String::from("Tudo era vasto. O sertão, também.");
    let primeira = livro.split('.').next().unwrap_or("");
    let t = Trecho {
        texto: primeira,
        pagina: 1,
    };
    println!("p. {}: {}", t.pagina, t.texto);
}
```

```text
p. 1: Tudo era vasto
```

`Trecho<'a>` se lê: “um trecho que não pode viver mais que o texto de onde veio”. Tente jogar o livro fora antes:

```rust src/main.rs
struct Trecho<'a> {
    texto: &'a str,
}

fn main() {
    let livro = String::from("Tudo era vasto.");
    let t = Trecho { texto: &livro };
    drop(livro);
    println!("{}", t.texto);
}
```

```text
error[E0505]: cannot move out of `livro` because it is borrowed
 --> src/main.rs:8:10
  |
6 |     let livro = String::from("Tudo era vasto.");
  |         ----- binding `livro` declared here
7 |     let t = Trecho { texto: &livro };
  |                             ------ borrow of `livro` occurs here
8 |     drop(livro);
  |          ^^^^^ move out of `livro` occurs here
9 |     println!("{}", t.texto);
  |                    ------- borrow later used here
```

## Métodos nessa struct

```rust src/main.rs
struct Trecho<'a> {
    texto: &'a str,
}

impl<'a> Trecho<'a> {
    fn primeira_palavra(&self) -> &'a str {
        self.texto.split(' ').next().unwrap_or("")
    }
}

fn main() {
    let livro = String::from("Tudo era vasto.");
    let palavra = Trecho { texto: &livro }.primeira_palavra();
    println!("{palavra}");
}
```

```text
Tudo
```

O método devolve `&'a str`, e não `&str`: a palavra vem do **livro**, e continua valendo mesmo depois que o `Trecho` some.

## Quando usar referência em struct

> [!sim] Vale a pena
>
> Uma struct **passageira**, que lê um texto grande sem copiar: analisadores, iteradores, vistas de um dado.

> [!nao] Evite
>
> Em cadastros, configurações e tudo o que vai ser guardado por muito tempo. Use `String`. A etiqueta `'a` se espalha por todo tipo que contém a struct, e o custo em clareza é maior que o ganho.

## O 'static

Todo texto entre aspas no código é `&'static str`: ele mora dentro do executável.

```rust src/main.rs
fn nome_do_dia(n: u8) -> &'static str {
    match n {
        1 => "domingo",
        7 => "sábado",
        _ => "dia útil",
    }
}

fn main() {
    println!("{} {}", nome_do_dia(1), nome_do_dia(3));
}
```

```text
domingo dia útil
```

## Quando pedem que o seu tipo seja 'static

Você vai ler essa exigência em [threads](/conceitos/threads-em-rust) e no Tokio. Ela não quer dizer “vive para sempre”. Quer dizer: “este valor **não depende** de empréstimos curtos, então posso ficar com ele o tempo que quiser”. Uma `String` cumpre a exigência, porque é dona do próprio texto, e pode ser jogada fora quando for a hora.

| Tipo | Cumpre `'static`? |
| --- | --- |
| `String`, `Vec<i32>`, `u32` | Sim: não pede nada emprestado |
| `&'static str` | Sim |
| `&nome`, com `nome` local | Não |

> [!atencao] Resista ao conselho apressado
>
> Às vezes, o compilador sugere acrescentar `'static`. Raramente é a melhor saída. Em geral, a pergunta certa é: “quem deveria ser o **dono** deste dado?”. Entregue o valor, com `move` ou `clone`, e o erro some.
