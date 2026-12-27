> [!definicao]
>
> Um **smart pointer** (ponteiro esperto) aponta para um valor e **cuida** dele. **`Box<T>`** é o mais direto: põe o valor no *heap*, a área grande da memória, é o único dono e o libera no fim.

> [!analogia] O guarda-móveis
>
> O sofá não cabe no bolso. Você o deixa num **guarda-móveis** e anda com a **chave**. A chave é pequena e sempre do mesmo tamanho, seja lá dentro um sofá ou um piano. Quem tem a chave é o dono. A Box é a chave.

```animacao
guarda-moveis-rust
```

## Usar

```rust
let caixa = Box::new(41);
println!("{}", *caixa + 1); // abre com *
println!("chave: {} bytes", size_of::<Box<[u8; 1000]>>());
println!("conteúdo: {} bytes", size_of::<[u8; 1000]>());
```

```text
42
chave: 8 bytes
conteúdo: 1000 bytes
```

Para um número sozinho, isso não traz vantagem. A Box resolve **três** problemas concretos.

## 1. Um tipo que contém a si mesmo

Uma pasta tem pastas dentro. Que tamanho tem uma pasta?

```rust src/main.rs
struct Boneca {
    nome: String,
    dentro: Option<Boneca>,
}

fn main() {
    let b = Boneca {
        nome: "Olga".into(),
        dentro: None,
    };
    println!("{} {}", b.nome, b.dentro.is_none());
}
```

```text
error[E0072]: recursive type `Boneca` has infinite size
 --> src/main.rs:1:1
  |
1 | struct Boneca {
  | ^^^^^^^^^^^^^
2 |     nome: String,
3 |     dentro: Option<Boneca>,
  |                    ------ recursive without indirection
  |
help: insert some indirection (e.g., a `Box`, `Rc`, or `&`) to break the cycle
  |
3 |     dentro: Option<Box<Boneca>>,
  |                    ++++      +
```

“Tipo recursivo com tamanho **infinito**.” A boneca russa teria outra dentro, e outra, sem fim. O `help` sugere: guarde só a **chave** da próxima.

```rust src/main.rs
struct Boneca {
    nome: String,
    dentro: Option<Box<Boneca>>,
}

fn contar(boneca: &Boneca) -> u32 {
    match &boneca.dentro {
        Some(menor) => 1 + contar(menor),
        None => 1,
    }
}

fn main() {
    let pequena = Boneca {
        nome: "Nina".into(),
        dentro: None,
    };
    let grande = Boneca {
        nome: "Olga".into(),
        dentro: Some(Box::new(pequena)),
    };
    println!("{} tem {} bonecas", grande.nome, contar(&grande));
}
```

```text
Olga tem 2 bonecas
```

É a base de árvores, listas ligadas e expressões matemáticas.

## 2. Esquecer o tipo exato

`Box<dyn Trait>` guarda valores de tipos **diferentes** sob a mesma capacidade. Veja em [trait objects](/conceitos/trait-objects).

## 3. Não carregar peso

[Mover](/conceitos/move-em-rust) um valor copia os bytes dele. Mover um array de 1 MB copia 1 MB. Com a Box, vai só a chave, de 8 bytes.

## Por que a caixa parece transparente

```rust src/main.rs
fn gritar(texto: &str) -> String {
    texto.to_uppercase()
}

fn main() {
    let caixa: Box<String> = Box::new(String::from("oi"));
    println!("{}", caixa.len()); // método de String
    println!("{}", gritar(&caixa)); // &Box<String> vira &str
}
```

```text
2
OI
```

Quem faz isso é a trait **`Deref`**: ela diz “se precisar, olhe para o que há dentro”. O compilador a segue quantas vezes for preciso: `&Box<String>` → `&String` → `&str`. É por ela também que uma `&String` serve onde pedem `&str`.

## Outras chaves

| Tipo | Donos | Para quê |
| --- | --- | --- |
| `Box<T>` | Um | Valor grande, recursivo ou `dyn` |
| [`Rc<T>`](/conceitos/rc-e-weak) | Vários, numa thread | Dado compartilhado |
| [`Arc<T>`](/conceitos/arc-e-mutex-em-rust) | Vários, em várias threads | Idem, entre threads |
| [`RefCell<T>`](/conceitos/refcell-em-rust) | Um | Alterar com a regra conferida ao rodar |

> [!nao] Box por hábito
>
> Em Java ou Python, tudo vive no heap. Em Rust, um valor comum na pilha é mais rápido e mais direto. `String` e `Vec` **já** guardam o conteúdo no heap: `Box<Vec<T>>` quase nunca faz sentido.

> [!atencao] Lista ligada não é bom treino
>
> Muita gente estreia em Rust tentando fazer uma lista duplamente ligada, em que cada item tem **dois** donos. É o pior caso para as regras de posse. Use `Vec` ou `VecDeque`, e deixe a lista ligada para quando se sentir em casa.
