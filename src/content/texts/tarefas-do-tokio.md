> [!definicao]
>
> Uma **tarefa** (*task*) é uma future entregue ao [Tokio](/conceitos/tokio) para andar **por conta própria**. É parecida com uma thread, e muito mais leve: dá para ter dezenas de milhares.

> [!analogia] Os recados na portaria
>
> Você deixa cinco recados na portaria: “busque a encomenda”, “ligue para o síndico”… Cada um é cuidado **sem você ao lado**. Você pega um **comprovante** de cada, e volta com ele quando quiser saber o resultado.

```animacao
recados-na-portaria-rust
```

## Soltar e buscar

```rust src/main.rs
use std::time::Duration;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let comprovante = tokio::spawn(async {
        sleep(Duration::from_millis(20)).await;
        "encomenda na mão"
    });
    println!("sigo a vida");
    println!("{}", comprovante.await.unwrap());
}
```

```text
sigo a vida
encomenda na mão
```

O comprovante é um `JoinHandle`. O `.await` nele devolve `Result`: é `Err` se a tarefa teve panic ou foi cancelada.

A tarefa anda mesmo sem o `.await` no comprovante. E, se a `main` acabar, as tarefas são cortadas.

## Um grupo: JoinSet

```rust src/main.rs
use std::time::Duration;
use tokio::{task::JoinSet, time::sleep};

async fn baixar(id: u64) -> u64 {
    sleep(Duration::from_millis(100 - id * 20)).await;
    id
}

#[tokio::main]
async fn main() {
    let mut grupo = JoinSet::new();
    for id in 1..=4 {
        grupo.spawn(baixar(id));
    }
    while let Some(resultado) = grupo.join_next().await {
        print!("{} ", resultado.unwrap());
    }
    println!("acabou");
}
```

```text
4 3 2 1 acabou
```

Os resultados saem na ordem em que **terminam**. Se o `JoinSet` for descartado, ele **cancela** o que ainda estava andando. É mais seguro que uma lista de comprovantes soltos.

## Limitar quantas por vez

Mil downloads ao mesmo tempo derrubam o servidor do outro lado. Um **semáforo** distribui senhas:

```rust src/main.rs
use std::sync::Arc;
use std::time::Duration;
use tokio::{sync::Semaphore, task::JoinSet, time::sleep};

#[tokio::main]
async fn main() {
    let senhas = Arc::new(Semaphore::new(2));
    let mut grupo = JoinSet::new();
    for id in 0..6 {
        let senhas = Arc::clone(&senhas);
        grupo.spawn(async move {
            let _senha = senhas.acquire().await.expect("semáforo aberto");
            let livres = senhas.available_permits();
            sleep(Duration::from_millis(5)).await;
            (id, livres)
        });
    }
    let todos = grupo.join_all().await;
    println!(
        "{} tarefas, nunca mais de 2 juntas: {}",
        todos.len(),
        todos.iter().all(|t| t.1 < 2)
    );
}
```

```text
6 tarefas, nunca mais de 2 juntas: true
```

## Trabalho pesado: spawn_blocking

Um cálculo longo ou uma biblioteca que **bloqueia** não pode ficar no caminho das outras tarefas. O Tokio tem um grupo de threads só para isso:

```rust src/main.rs
#[tokio::main]
async fn main() {
    let soma = tokio::task::spawn_blocking(|| (1..=5_000_000_u64).sum::<u64>());
    println!("{}", soma.await.unwrap());
}
```

```text
12500002500000
```

Um número para guardar: se um trecho passa muito de **100 microssegundos** sem um `.await`, já é candidato a sair do caminho.

## O erro do Send

Uma tarefa pode mudar de thread **em cada `.await`**. Então tudo o que ela segura naquele momento precisa ser [Send](/conceitos/send-e-sync):

```rust src/main.rs
use std::sync::Mutex;

static SALDO: Mutex<i32> = Mutex::new(10);

async fn gravar(_: i32) {}

#[tokio::main]
async fn main() {
    tokio::spawn(async {
        let saldo = SALDO.lock().unwrap();
        gravar(*saldo).await; // segurando a trava
    });
}
```

```text
error: future cannot be sent between threads safely
   --> src/main.rs:9:5
    |
  9 | /     tokio::spawn(async {
 10 | |         let saldo = SALDO.lock().unwrap();
 11 | |         gravar(*saldo).await; // segurando a trava
 12 | |     });
    | |______^ future created by async block is not `Send`
    |
    = help: within `{async block@src/main.rs:9:18: 9:23}`, the trait `Send` is not implemented for `std::sync::MutexGuard<'_, i32>`
note: future is not `Send` as this value is used across an await
   --> src/main.rs:11:24
    |
 10 |         let saldo = SALDO.lock().unwrap();
    |             ----- has type `std::sync::MutexGuard<'_, i32>` which is not `Send`
 11 |         gravar(*saldo).await; // segurando a trava
    |                        ^^^^^ await occurs here, with `saldo` maybe used later
```

O laudo aponta a guarda e o `.await`. Conserto: copie o valor num bloco, solte a trava, e só então espere.

> [!sim] Uma tarefa por unidade de trabalho
>
> Uma por conexão, por mensagem, por arquivo. Para duas coisas que terminam juntas na mesma função, `tokio::join!` basta, e não exige `Send` nem `'static`.

> [!atencao] Panic silencioso
>
> Se ninguém olha o comprovante, um panic na tarefa só aparece na saída de erros, e o servidor segue como se nada tivesse acontecido. Em tarefas importantes, guarde o comprovante e trate o `Err`.
