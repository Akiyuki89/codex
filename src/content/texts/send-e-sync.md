> [!definicao]
>
> **`Send`** e **`Sync`** são traits sem método nenhum, só **selos**. `Send`: “este valor pode ser **levado** para outra thread”. `Sync`: “este valor pode ser **visto** por várias ao mesmo tempo”.

> [!analogia] A alfândega do aeroporto
>
> A bagagem passa pelo raio X **antes** de embarcar. Roupa passa. Fogos de artifício, não, por mais que o dono jure que vai tomar cuidado. O compilador é a alfândega entre as threads, e os selos dizem o que pode viajar.

```animacao
alfandega-de-threads-rust
```

## Bagagem recusada

```rust src/main.rs
use std::rc::Rc;
use std::thread;

fn main() {
    let livro = Rc::new(String::from("Iracema"));
    let copia = Rc::clone(&livro);
    let t = thread::spawn(move || println!("{copia}"));
    t.join().unwrap();
    println!("{livro}");
}
```

```text
error[E0277]: `Rc<String>` cannot be sent between threads safely
 --> src/main.rs:7:27
  |
7 |     let t = thread::spawn(move || println!("{copia}"));
  |             ------------- -------^^^^^^^^^^^^^^^^^^^^
  |             |             |
  |             |             `Rc<String>` cannot be sent between threads safely
  |             |             within this `{closure@src/main.rs:7:27: 7:34}`
  |             required by a bound introduced by this call
  |
  = help: within `{closure@src/main.rs:7:27: 7:34}`, the trait `Send` is not implemented for `Rc<String>`
note: required because `copia` is used within this closure
```

A conta de donos do [`Rc`](/conceitos/rc-e-weak) não é protegida. Duas threads somando ao mesmo tempo podem errar a conta, e o valor seria liberado cedo ou nunca. O compilador barra na alfândega. Trocar `Rc` por `Arc` resolve.

## O que isso evita

Uma **disputa de dados** (*data race*) acontece quando:

1. duas threads mexem no **mesmo** lugar da memória;
2. **ao mesmo tempo**;
3. e pelo menos uma está **escrevendo**.

O resultado é imprevisível: some um valor, aparece lixo, e só acontece às terças. Em Rust sem `unsafe`, um programa com disputa de dados **não compila**.

## Quem tem os selos

| Tipo | `Send` | `Sync` | Por quê |
| --- | --- | --- | --- |
| `i32`, `String`, `Vec<T>` | Sim | Sim | Sem truques por dentro |
| `Arc<T>`, `Mutex<T>` | Sim | Sim | Feitos para isso, se o `T` ajudar |
| `Cell<T>`, `RefCell<T>` | Sim | **Não** | Mudam por dentro, sem trava |
| `Rc<T>` | **Não** | **Não** | Conta sem proteção |
| Guarda do `Mutex` | **Não** | Sim | Quem trancou precisa destrancar |

A relação entre os dois: `T` é `Sync` quando `&T` é `Send`. Ou seja, dá para mandar uma **referência** para outra thread.

## Você não escreve, você herda

O compilador olha os campos do seu tipo. Se todos têm o selo, ele também tem:

```rust src/main.rs
struct Pedido {
    itens: Vec<String>,
}

fn precisa_ser_send<T: Send>(_: &T) {}

fn main() {
    let p = Pedido {
        itens: vec!["café".into()],
    };
    precisa_ser_send(&p);
    println!("pode viajar com {} item", p.itens.len());
}
```

```text
pode viajar com 1 item
```

Se você pusesse um campo `Rc<String>`, `Pedido` perderia o selo, e a chamada deixaria de compilar. O laudo aponta **qual campo** causou.

## O mesmo erro em código async

Você vai encontrar esta frase um dia: *future cannot be sent between threads safely*. A causa mais comum é segurar algo sem `Send`, como a guarda de um `Mutex`, **durante** um `.await`. O conserto é soltar antes, com um bloco. Há um exemplo em [tarefas do Tokio](/conceitos/tarefas-do-tokio).

> [!nao] unsafe impl Send
>
> É possível dizer “confie em mim” ao compilador. Só faça isso ao embrulhar um ponteiro cru que você **sabe** ser seguro, e escreva o porquê. Para calar um erro, nunca.

> [!atencao] Sem disputa não é sem defeito
>
> Os selos impedem a disputa **de dados**. Não impedem a de **lógica**: conferir o saldo, soltar a trava e só depois sacar deixa outra thread sacar no meio. Confira e altere com a **mesma** trava na mão.
