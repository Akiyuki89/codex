> [!definicao]
>
> Um **canal** liga threads por **mensagens**. Uma ponta **envia** (`Sender`), a outra **recebe** (`Receiver`). O da biblioteca padrão se chama `mpsc`: *multiple producer, single consumer*, muitos enviam e um recebe.

> [!analogia] O tubo de comandas da cozinha
>
> O garçom põe a comanda no **tubo**, e ela cai na cozinha. Vários garçons usam o mesmo tubo. O cozinheiro pega **uma por vez**. Depois de soltar o papel, o garçom não consegue mais rabiscá-lo.

```animacao
tubo-de-comandas-rust
```

## Enviar e receber

```rust
use std::sync::mpsc;
use std::thread;

let (envia, recebe) = mpsc::channel();

thread::spawn(move || {
    for prato in ["sopa", "peixe", "pudim"] {
        envia.send(prato).unwrap();
    }
}); // envia some aqui, e o canal fecha

for prato in recebe {
    println!("preparando {prato}");
}
println!("cozinha fechada");
```

```text
preparando sopa
preparando peixe
preparando pudim
cozinha fechada
```

O `for` sobre o recebedor **espera** a próxima mensagem. Ele termina sozinho quando não existe mais ninguém que possa enviar.

## Vários garçons

Clone a ponta de envio, uma para cada thread:

```rust
use std::sync::mpsc;
use std::thread;

let (envia, recebe) = mpsc::channel();
for garcom in 1..=3 {
    let envia = envia.clone();
    thread::spawn(move || envia.send(garcom * 100).unwrap());
}
drop(envia); // solte a original, senão o canal nunca fecha

let mut valores: Vec<i32> = recebe.iter().collect();
valores.sort();
println!("{valores:?}");
```

```text
[100, 200, 300]
```

A ordem de chegada muda a cada execução; daí o `sort`. E o `drop(envia)` é o detalhe que mais se esquece: sem ele, o programa **espera para sempre**.

## A mensagem muda de dono

```rust src/main.rs
use std::sync::mpsc;

fn main() {
    let (envia, recebe) = mpsc::channel();
    let comanda = String::from("mesa 4: sopa");
    envia.send(comanda).unwrap();
    println!("mudei: {comanda}");
    println!("{}", recebe.recv().unwrap());
}
```

```text
error[E0382]: borrow of moved value: `comanda`
 --> src/main.rs:7:23
  |
5 |     let comanda = String::from("mesa 4: sopa");
  |         ------- move occurs because `comanda` has type `String`, which does not implement the `Copy` trait
6 |     envia.send(comanda).unwrap();
  |                ------- value moved here
7 |     println!("mudei: {comanda}");
  |                       ^^^^^^^ value borrowed here after move
```

É a posse trabalhando a seu favor. Duas threads **não conseguem** mexer no mesmo dado, porque ele está sempre com uma só.

## Um tubo com limite

O `channel` aceita mensagens sem parar. Se a cozinha for mais lenta, a pilha cresce até acabar a memória. O **`sync_channel(n)`** tem `n` vagas; quando enche, o garçom **espera**:

```rust
use std::sync::mpsc;
use std::thread;

let (envia, recebe) = mpsc::sync_channel(2);
let garcom = thread::spawn(move || {
    for n in 1..=5 {
        envia.send(n).unwrap(); // espera se houver 2 na fila
    }
    "todos entregues"
});
let total: i32 = recebe.iter().sum();
println!("{total}, {}", garcom.join().unwrap());
```

```text
15, todos entregues
```

Esse freio natural se chama [*backpressure*](/conceitos/backpressure).

## Receber sem ficar preso

| Método | Se não há mensagem |
| --- | --- |
| `recv()` | Espera |
| `try_recv()` | Volta na hora, com `Err` |
| `recv_timeout(tempo)` | Espera até o limite |

> [!sim] Canal ou dado compartilhado?
>
> Se o trabalho **passa adiante** (um produz, outro consome), use canal. Se várias threads consultam e alteram **o mesmo** dado, use [Arc e Mutex](/conceitos/arc-e-mutex-em-rust).

> [!atencao] Vários recebendo
>
> O `mpsc` só tem um recebedor. Para vários trabalhadores puxando da mesma fila, a crate `crossbeam` traz canais em que as duas pontas se clonam. Em código async, use os [canais do Tokio](/conceitos/canais-do-tokio).
