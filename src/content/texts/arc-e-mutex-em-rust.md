> [!definicao]
>
> **`Arc<T>`** dá **vários donos** a um valor, entre threads. **`Mutex<T>`** protege o valor com uma **trava**: quem quer mexer pega a trava, mexe e devolve. Os outros esperam.

> [!analogia] O banheiro do posto
>
> Há **uma chave**, presa a um pedaço de madeira. Quem está com ela entra. Os outros **esperam** na fila. Saiu, devolveu a chave. O Mutex é a porta com a chave; o Arc é o mapa que cada viajante tem, apontando para o mesmo posto.

```animacao
chave-do-posto-rust
```

## Um contador para quatro threads

```rust
use std::sync::{Arc, Mutex};
use std::thread;

let total = Arc::new(Mutex::new(0));
let mut threads = Vec::new();

for _ in 0..4 {
    let total = Arc::clone(&total);
    threads.push(thread::spawn(move || {
        for _ in 0..1000 {
            *total.lock().unwrap() += 1;
        }
    }));
}
for t in threads {
    t.join().unwrap();
}
println!("{}", *total.lock().unwrap());
```

```text
4000
```

Sempre 4000. Em C, sem a trava, o número poderia sair menor, e diferente a cada vez. Aqui, sem a trava, **não compila**.

- **`Arc::clone`** — mais um dono; não copia o dado.
- **`lock()`** — espera a chave. Devolve uma **guarda**.
- **`*guarda += 1`** — mexe no valor.
- A guarda sai de escopo: a chave volta. É o [Drop](/conceitos/drop-em-rust).

## O dado mora dentro da trava

Em outras linguagens, a trava é um objeto ao lado do dado, e nada impede de esquecê-la. Aqui, o dado está **dentro** do Mutex. O único caminho até ele é o `lock`.

## Segure pouco

```rust
use std::sync::Mutex;

let fila = Mutex::new(vec!["a", "b", "c"]);

let proximo = {
    let mut guarda = fila.lock().unwrap();
    guarda.pop()
}; // a chave volta aqui
println!("processando {proximo:?}, sem segurar ninguém");
println!("restam {}", fila.lock().unwrap().len());
```

```text
processando Some("c"), sem segurar ninguém
restam 2
```

Pegue, copie o que precisa, solte. Trabalho demorado vai **fora** do bloco.

## Travar a si mesmo

O *deadlock* é a espera eterna. O caso mais simples é pedir a chave que já está no seu bolso:

```rust
use std::sync::Mutex;

let nota = Mutex::new(7);
let a = nota.lock().unwrap();
let b = nota.lock().unwrap(); // espera por a, que nunca solta
println!("{a} {b}");
```

Esse trecho compila e **trava**. Rust impede a disputa pelo dado, e não impede a espera eterna. Duas regras evitam quase tudo:

> [!sim] Uma trava por vez
>
> Se precisar de duas, pegue-as **sempre na mesma ordem**, em todo lugar do programa.

## Por que o unwrap no lock

Se uma thread tem um panic **com a chave na mão**, o dado pode ter ficado pela metade. O Mutex fica **envenenado**, e os próximos `lock()` devolvem `Err`. O `unwrap` diz: “se isso acontecer, pare também”. Para seguir assim mesmo, há o `unwrap_or_else(|e| e.into_inner())`.

## Precisa mesmo dos dois?

| Situação | Use |
| --- | --- |
| Só leitura, várias threads | `Arc<T>` |
| Um número ou um sim/não | [Atômico](/conceitos/rwlock-e-atomicos-em-rust) |
| Muitos leem, poucos escrevem | [`RwLock`](/conceitos/rwlock-e-atomicos-em-rust) |
| Várias alteram | `Arc<Mutex<T>>` |
| `thread::scope` | `&Mutex<T>`, sem Arc |

> [!atencao] Cuidado com async
>
> Segurar um `std::sync::Mutex` durante um `.await` trava outras tarefas da mesma thread. Solte antes de esperar. Se não der, use o `tokio::sync::Mutex`, feito para isso e mais lento.
