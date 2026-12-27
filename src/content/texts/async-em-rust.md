> [!definicao]
>
> Uma função **`async`** pode **pausar** no meio, enquanto espera a rede ou o disco, e deixar a thread fazer outra coisa. Ela devolve uma **future**: um trabalho **descrito**, que só anda quando alguém o conduz.

> [!analogia] O garçom de várias mesas
>
> Um garçom por mesa, parado enquanto o cliente lê o cardápio, seria caro: são as threads. Um **bom garçom** anota a mesa 1, vai à 2, serve a 3 e volta quando a 1 o chama. Uma pessoa, muitas mesas. O `.await` é o momento em que ele diz “já volto”.

```animacao
garcom-de-varias-mesas-rust
```

## Uma função que espera

```rust src/main.rs
use std::time::Duration;
use tokio::time::sleep;

async fn preparar(prato: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await; // espera sem segurar a thread
    format!("{prato} pronto")
}

#[tokio::main]
async fn main() {
    let sopa = preparar("sopa", 20).await;
    println!("{sopa}");
}
```

```text
sopa pronto
```

- **`async fn`** — pode pausar.
- **`.await`** — “espere isto terminar, e use a thread para outra coisa enquanto isso”.
- **`#[tokio::main]`** — liga o **executor**, quem conduz as futures. Aqui é o [Tokio](/conceitos/tokio).

## Preguiçosa como um iterador

```rust src/main.rs
async fn avisar(texto: &str) {
    println!("{texto}");
}

#[tokio::main]
async fn main() {
    let recado = avisar("cheguei"); // nada acontece ainda
    println!("a future existe, e está parada");
    recado.await; // agora anda
}
```

```text
a future existe, e está parada
cheguei
```

Em JavaScript, chamar a função já começa o trabalho. Em Rust, **não**. Se você esquecer o `.await`, o compilador avisa que a future não foi usada.

## Uma depois da outra, ou juntas

Dois `.await` seguidos esperam **em fila**. Para esperar **ao mesmo tempo**, use `join!`:

```rust src/main.rs
use std::time::{Duration, Instant};
use tokio::time::sleep;

async fn preparar(prato: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    prato.to_string()
}

#[tokio::main]
async fn main() {
    let t = Instant::now();
    preparar("sopa", 100).await;
    preparar("peixe", 100).await;
    println!("em fila: uns {} ms", t.elapsed().as_millis() / 50 * 50);

    let t = Instant::now();
    let (a, b) = tokio::join!(preparar("sopa", 100), preparar("peixe", 100));
    println!(
        "juntas ({a} e {b}): uns {} ms",
        t.elapsed().as_millis() / 50 * 50
    );
}
```

```text
em fila: uns 200 ms
juntas (sopa e peixe): uns 100 ms
```

## Quando usar

| Trabalho | Escolha |
| --- | --- |
| Servidor com milhares de conexões | async |
| Muitas chamadas de rede ao mesmo tempo | async |
| Programa que lê um arquivo e termina | Código comum |
| Cálculo pesado | [Threads](/conceitos/threads-em-rust) |

> [!nao] async por moda
>
> Ele traz um executor, erros mais longos e bibliotecas próprias. Uma ferramenta de terminal que faz uma chamada por vez não ganha nada com isso.

## Por dentro, sem susto

O compilador transforma a função num **enum de etapas**: “antes da espera”, “esperando a sopa”, “terminada”. O executor pergunta à future: “já deu?” (o método `poll`). Se não, ela fica de lado até algo **acordá-la**. Você quase nunca escreve isso à mão.

## async em traits e closures

Uma trait pode ter `async fn`, e existem closures `async || { … }`. Uma limitação continua: trait com `async fn` não vira `dyn` diretamente. Para isso, há a crate `async-trait`.

> [!atencao] Esperar não é trabalhar
>
> async ajuda quando o tempo se perde **esperando**. Uma conta de dois segundos dentro de uma função async segura a thread por dois segundos, e as outras mesas ficam sem garçom. Mande a conta para [spawn_blocking](/conceitos/tarefas-do-tokio).
