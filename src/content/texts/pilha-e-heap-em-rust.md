> [!definicao]
>
> Um programa usa duas áreas da memória. A **pilha** (*stack*) é arrumada e muito rápida: cada função põe as suas coisas em cima e tira ao terminar. O **heap** é espaçoso: você pede um pedaço de qualquer tamanho e recebe o **endereço**.

> [!analogia] A mesa e o depósito
>
> Na sua **mesa** cabem poucas coisas, todas à mão. No **depósito** cabe tudo, mas é preciso ir até lá. Então, na mesa, fica uma **etiqueta**: “caixa na prateleira 12, com 5 livros”. A `String` é a etiqueta. O texto está no depósito.

```animacao
mesa-e-deposito-rust
```

## A etiqueta

```rust
let numero = 7_u32;
let nome = String::from("biblioteca");

println!("número na pilha:   {} bytes", size_of_val(&numero));
println!("etiqueta na pilha: {} bytes", size_of_val(&nome));
println!("texto no heap:     {} bytes", nome.len());
```

```text
número na pilha:   4 bytes
etiqueta na pilha: 24 bytes
texto no heap:     10 bytes
```

A etiqueta tem três números de 8 bytes: o **endereço**, o **tamanho** e a **capacidade**, que é quanto espaço foi reservado. Ela tem sempre 24 bytes, seja o texto uma palavra ou um livro inteiro.

## Mover só leva a etiqueta

```rust
let a = vec![1, 2, 3];
let antes = a.as_ptr();
let b = a; // o dono mudou
println!("mesmo endereço no heap? {}", antes == b.as_ptr());

let c = b.clone();
println!("e o clone? {}", b.as_ptr() == c.as_ptr());
```

```text
mesmo endereço no heap? true
e o clone? false
```

É por isso que [mover](/conceitos/move-em-rust) é barato e [clonar](/conceitos/copy-e-clone) pode não ser. E é por isso que só pode haver um dono: duas etiquetas para a mesma caixa, e as duas mandariam esvaziar a prateleira.

## O que vai para onde

| Pilha | Heap |
| --- | --- |
| Números, `bool`, `char` | O texto de uma `String` |
| Arrays `[u8; 4]`, tuplas, structs | Os itens de `Vec`, `HashMap` |
| Referências e etiquetas | O que está em `Box`, `Rc`, `Arc` |

Uma struct fica **onde o dono dela estiver**. Num `Vec<Livro>`, os livros estão no heap.

## O Vec que cresce

Quando acaba o espaço, o `Vec` pede uma caixa **maior** e leva tudo para lá:

```rust
let mut lista: Vec<u32> = Vec::new();
let mut mudancas = 0;
for i in 0..1000 {
    let antes = lista.capacity();
    lista.push(i);
    if lista.capacity() != antes {
        mudancas += 1;
        print!("{} ", lista.capacity());
    }
}
println!("\n{mudancas} mudanças de caixa");

let reservada: Vec<u32> = Vec::with_capacity(1000);
println!("com reserva, já cabe {}", reservada.capacity());
```

```text
4 8 16 32 64 128 256 512 1024 
9 mudanças de caixa
com reserva, já cabe 1000
```

O espaço dobra a cada vez, então as mudanças ficam raras. Se você **sabe** o tamanho, `with_capacity` evita todas.

## A pilha tem limite

A função principal costuma ter 8 MB de pilha no Linux, e cada thread nova, 2 MB. Uma recursão sem fim gasta tudo:

```rust
fn descer(degrau: u64) -> u64 {
    if degrau == 0 {
        0
    } else {
        1 + descer(degrau - 1)
    }
}
println!("{}", descer(50_000_000));
```

Sem otimização, esse programa termina assim:

```text
thread 'main' (69141) has overflowed its stack
fatal runtime error: stack overflow, aborting
```

Não é um panic: não dá para tratar. Troque a recursão por um laço, ou guarde o que falta visitar num `Vec`.

> [!sim] Deixe na pilha
>
> É o normal em Rust. Structs e números já ficam lá sem você pedir.

> [!nao] `Box` por hábito
>
> Quem vem de Java ou C# às vezes embrulha tudo em `Box`. Use quando precisa: tipo recursivo, `dyn Trait` ou algo muito grande.

> [!atencao] Não há coletor de lixo
>
> Quem esvazia a prateleira é o **fim do dono**, na chave que fecha o bloco. Não há um funcionário que passa de tempos em tempos parando o programa.
