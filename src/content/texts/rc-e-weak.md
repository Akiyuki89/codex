> [!definicao]
>
> **`Rc<T>`** (de *reference counted*, contagem de referências) permite que um valor tenha **vários donos** na mesma thread. Ele conta quantos há. Quando o último vai embora, o valor é liberado. **`Weak<T>`** aponta para o mesmo valor **sem** contar.

> [!analogia] A luz da sala de estudos
>
> Entrou o primeiro, acendeu. Enquanto houver **alguém** na sala, a luz fica. Quem apaga é o **último** a sair. E a placa na porta que diz “sala 3” conhece o endereço, sem manter a luz acesa: ela é o `Weak`.

```animacao
sala-de-estudos-rust
```

## Somar donos

```rust
use std::rc::Rc;

let livro = Rc::new(String::from("Capitães da Areia"));
println!("donos: {}", Rc::strong_count(&livro));

let ana = Rc::clone(&livro);
{
    let _bia = Rc::clone(&livro);
    println!("donos: {}", Rc::strong_count(&livro));
} // a Bia saiu
println!("donos: {}", Rc::strong_count(&livro));
println!("{ana}, no mesmo endereço? {}", Rc::ptr_eq(&ana, &livro));
```

```text
donos: 1
donos: 3
donos: 2
Capitães da Areia, no mesmo endereço? true
```

`Rc::clone` só soma 1 numa conta. O texto **não** é copiado. Por costume, escreve-se `Rc::clone(&x)`, e não `x.clone()`, para quem lê ver que é barato.

## Só leitura

Vários donos, então ninguém pode mudar sozinho:

```rust src/main.rs
use std::rc::Rc;

fn main() {
    let livro = Rc::new(String::from("Capitães"));
    let _ana = Rc::clone(&livro);
    livro.push_str(" da Areia");
}
```

```text
error[E0596]: cannot borrow data in an `Rc` as mutable
 --> src/main.rs:6:5
  |
6 |     livro.push_str(" da Areia");
  |     ^^^^^ cannot borrow as mutable
```

Para alterar, junte com [RefCell](/conceitos/refcell-em-rust), que confere os empréstimos enquanto o programa roda.

## O ciclo que nunca acaba

Se A é dono de B, e B é dono de A, nenhuma das contas chega a zero. Os dois ficam na memória para sempre. É um **vazamento**, e Rust não o impede.

O caso típico é a árvore: o pai conhece os filhos, e cada filho quer conhecer o pai. A saída é decidir quem é dono **de verdade**:

```rust src/main.rs
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Pessoa {
    nome: String,
    mae: RefCell<Weak<Pessoa>>,
    filhos: RefCell<Vec<Rc<Pessoa>>>,
}

fn nova(nome: &str) -> Rc<Pessoa> {
    Rc::new(Pessoa {
        nome: nome.to_string(),
        mae: RefCell::new(Weak::new()),
        filhos: RefCell::new(Vec::new()),
    })
}

fn main() {
    let leo = nova("Leo");
    {
        let rita = nova("Rita");
        rita.filhos.borrow_mut().push(Rc::clone(&leo));
        *leo.mae.borrow_mut() = Rc::downgrade(&rita);

        let mae = leo.mae.borrow().upgrade();
        println!("{:?}", mae.map(|m| m.nome.clone()));
        println!("filhos: {}", rita.filhos.borrow().len());
    } // a Rita sai de cena
    println!("{}", leo.mae.borrow().upgrade().is_none());
}
```

```text
Some("Rita")
filhos: 1
true
```

- **`Rc::downgrade`** faz um `Weak`: “sei onde ela está”.
- **`upgrade`** tenta usar. Devolve `Option`, porque o valor pode já ter ido.

Regra prática: **de cima para baixo, `Rc`; de baixo para cima, `Weak`.**

## Preciso mesmo disso?

> [!sim] Bons motivos
>
> Grafos, árvores com volta para o pai, interfaces gráficas, um dado imutável grande usado por muitos objetos.

> [!nao] Motivo fraco
>
> “O borrow checker reclamou.” Antes, veja se um dono claro e alguns empréstimos resolvem. Outra saída limpa: guardar tudo num `Vec` e trocar **índices** em vez de referências.

> [!atencao] Rc não atravessa threads
>
> A conta do `Rc` não é protegida contra duas somas ao mesmo tempo. O compilador nem deixa mandar um para outra thread. Lá, use o [Arc](/conceitos/arc-e-mutex-em-rust), que conta com segurança e custa um pouco mais.
