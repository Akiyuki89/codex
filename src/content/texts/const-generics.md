> [!definicao]
>
> **Const generics** são [generics](/conceitos/generics-em-rust) em que o que fica em aberto é um **número**, e não um tipo. O tamanho do array vira parte do tipo, e o compilador confere.

> [!analogia] A caixa de ovos
>
> Existe a caixa de 6 e a de 12. O desenho é o **mesmo**, só muda a quantidade. E a tampa da caixa de 6 não fecha na de 12: você percebe na hora, sem quebrar nenhum ovo.

```animacao
caixa-de-ovos-rust
```

## Array de qualquer tamanho

`[i32; 3]` e `[i32; 5]` são tipos **diferentes**. Sem const generics, seria uma função para cada:

```rust
fn soma<const N: usize>(numeros: [i32; N]) -> i32 {
    println!("recebi {N} números");
    numeros.iter().sum()
}

println!("{}", soma([1, 2, 3]));
println!("{}", soma([10; 5]));
```

```text
recebi 3 números
6
recebi 5 números
50
```

Você não informa o `N`. O compilador vê o array e deduz.

## O tamanho protege

Uma matriz com linhas e colunas no tipo:

```rust
#[derive(Debug, PartialEq)]
struct Matriz<const L: usize, const C: usize>([[i32; C]; L]);

impl<const L: usize, const C: usize> Matriz<L, C> {
    fn deitar(&self) -> Matriz<C, L> {
        let mut nova = [[0; L]; C];
        for (l, linha) in self.0.iter().enumerate() {
            for (c, valor) in linha.iter().enumerate() {
                nova[c][l] = *valor;
            }
        }
        Matriz(nova)
    }
}

let m = Matriz([[1, 2, 3], [4, 5, 6]]);
println!("{:?}", m.deitar());
```

```text
Matriz([[1, 4], [2, 5], [3, 6]])
```

Entrou uma de 2 por 3, saiu uma de 3 por 2, e isso está **escrito no tipo**. Se você tentar juntar o que não combina:

```rust
struct Matriz<const L: usize, const C: usize>([[i32; C]; L]);

fn somar<const L: usize, const C: usize>(a: &Matriz<L, C>, b: &Matriz<L, C>) -> i32 {
    a.0[0][0] + b.0[0][0]
}

fn main() {
    let a = Matriz([[1, 2, 3]]);
    let b = Matriz([[1], [2]]);
    somar(&a, &b);
}
```

```text
error[E0308]: mismatched types
  --> src/main.rs:10:15
   |
10 |     somar(&a, &b);
   |     -----     ^^ expected `1`, found `2`
   |     |
   |     arguments to this function are incorrect
   |
   = note: expected reference `&Matriz<1, 3>`
              found reference `&Matriz<2, 1>`
note: function defined here
  --> src/main.rs:3:4
   |
 3 | fn somar<const L: usize, const C: usize>(a: &Matriz<L, C>, b: &Matriz<L, C>) -> i32 {
   |    ^^^^^                                                   ----------------
```

Em outras linguagens, esse erro costuma aparecer com o programa no ar.

## Partir uma lista em pedaços fixos

A biblioteca padrão usa muito a ideia. Aqui, cada pedaço sai como array, e não como fatia de tamanho incerto:

```rust
let bytes = [192, 168, 0, 1, 10, 0, 0, 7];
let (enderecos, sobra) = bytes.as_chunks::<4>();

for [a, b, c, d] in enderecos {
    println!("{a}.{b}.{c}.{d}");
}
println!("sobraram {}", sobra.len());
```

```text
192.168.0.1
10.0.0.7
sobraram 0
```

O `::<4>` informa o número na chamada, porque ali não há de onde deduzir.

## Conferir um valor na compilação

```rust
struct Fila<const N: usize>;

impl<const N: usize> Fila<N> {
    const CONFERE: () = assert!(N > 0, "a fila precisa de ao menos um lugar");

    fn nova() -> Self {
        let () = Self::CONFERE;
        Fila
    }
}

fn main() {
    let _ = Fila::<0>::nova();
}
```

```text
error[E0080]: evaluation panicked: a fila precisa de ao menos um lugar
 --> src/main.rs:4:25
  |
3 | impl<const N: usize> Fila<N> {
4 |     const CONFERE: () = assert!(N > 0, "a fila precisa de ao menos um lugar");
  |                         ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^ evaluation of `Fila::<0>::CONFERE` failed here

note: erroneous constant encountered
 --> src/main.rs:7:18
  |
7 |         let () = Self::CONFERE;
  |                  ^^^^^^^^^^^^^

note: the above error was encountered while instantiating `fn Fila::<0>::nova`
  --> src/main.rs:13:13
   |
13 |     let _ = Fila::<0>::nova();
   |             ^^^^^^^^^^^^^^^^^
```

## Até onde vai

Funciona com inteiros, `bool` e `char`. Ainda não dá para usar `&str`, nem fazer conta no tipo, como `[u8; N + 1]`. Isso está em teste no canal *nightly*.

> [!sim] Boa hora
>
> Tamanho fixo e conhecido: matrizes pequenas, chaves de criptografia, memória reservada em aparelhos sem [sistema](/conceitos/no-std).

> [!nao] Má hora
>
> Quando o tamanho vem do usuário ou de um arquivo. Aí é `Vec`, ou uma fatia `&[T]`.

> [!atencao] Quase sempre, basta a fatia
>
> `fn soma(numeros: &[i32])` aceita qualquer tamanho, inclusive `Vec`. Use const generics quando o tamanho **precisa** estar no tipo, e não só para aceitar arrays.
