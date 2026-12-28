> [!definicao]
>
> Um tipo **`Copy`** se copia sozinho quando você o passa adiante, e a variável antiga continua valendo. Um tipo **`Clone`** também sabe se copiar, só que **quando você pede**, com `.clone()`.

> [!analogia] O recado e o quadro
>
> Passar um **recado** falado não faz você esquecê-lo: agora duas pessoas sabem. Isso é `Copy`. Já um **quadro** pintado, ou você entrega, ou encomenda uma réplica, com tempo e tinta. A réplica é o `.clone()`: possível, e nunca por acidente.

```animacao
recado-e-quadro-rust
```

## Os que se copiam sozinhos

```rust
let a = 5;
let b = a; // copia
println!("{a} e {b}");
```

```text
5 e 5
```

Nenhum erro de [move](/conceitos/move-em-rust). Um número é tão pequeno que copiá-lo custa o mesmo que movê-lo.

| São `Copy` | Não são |
| --- | --- |
| `i32`, `u8`, `f64`… | `String` |
| `bool`, `char` | `Vec<T>`, `HashMap` |
| `&T` (referência de leitura) | `&mut T` (referência que altera) |
| Tuplas e arrays só de `Copy` | `Box<T>`, arquivos, conexões |

A regra por trás: quem é **dono** de algo que precisa ser devolvido não pode ser `Copy`.

## Os que você pede

```rust
let original = vec![1, 2, 3];
let mut replica = original.clone();
replica.push(4);

println!("{original:?}");
println!("{replica:?}");
```

```text
[1, 2, 3]
[1, 2, 3, 4]
```

São duas listas separadas. Mexer numa não muda a outra.

## Nos seus tipos

O [derive](/conceitos/derive-em-rust) escreve o código por você:

```rust src/main.rs
#[derive(Clone, Copy, Debug)]
struct Ponto {
    x: i32,
    y: i32,
}

#[derive(Clone, Debug)]
struct Leitor {
    nome: String,
}

fn main() {
    let p = Ponto { x: 1, y: 2 };
    let q = p; // copiou
    println!("{} {} {q:?}", p.x, p.y);

    let ana = Leitor {
        nome: "Ana".to_string(),
    };
    let copia = ana.clone(); // pediu
    println!("{} {copia:?}", ana.nome);
}
```

```text
1 2 Ponto { x: 1, y: 2 }
Ana Leitor { nome: "Ana" }
```

Se você puser `Copy` em `Leitor`, o compilador recusa: o campo `nome` não é `Copy`.

## clone é pecado?

Não. Ele é **visível**, e essa é a graça. Para quem está aprendendo, um `.clone()` que destrava o caminho é aceitável.

> [!sim] Use quando
>
> Você precisa mesmo de duas cópias independentes, o dado é pequeno, ou é a configuração lida uma vez na partida do programa.

> [!nao] Evite quando
>
> Está dentro de um laço quente, ou só serve para calar o compilador. Antes, tente [emprestar](/conceitos/emprestimos-em-rust).

> [!atencao] Nem todo clone copia os dados
>
> `Rc` e `Arc` são contadores de donos. Clonar um deles só soma 1 na conta, e o conteúdo fica onde está. Você os encontra em [Rc e Weak](/conceitos/rc-e-weak).
