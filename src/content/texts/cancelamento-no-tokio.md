> [!definicao]
>
> **Cancelar** uma future é **parar de conduzi-la** e descartá-la. Ela para no `.await` em que estava, e as suas variáveis passam pelo [drop](/conceitos/drop-em-rust), como em qualquer saída.

> [!analogia] O fim do recreio
>
> Desligar a luz da quadra no meio do jogo **para** todo mundo, com a bola no ar. Tocar o **sinal** é outra coisa: cada um termina o lance, guarda a bola e vai. O primeiro é o `abort`; o segundo, o `CancellationToken`.

```animacao
fim-do-recreio-rust
```

## Prazo: timeout

```rust src/main.rs
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn consultar(ms: u64) -> &'static str {
    sleep(Duration::from_millis(ms)).await;
    "resposta"
}

#[tokio::main]
async fn main() {
    let prazo = Duration::from_millis(50);
    println!("{:?}", timeout(prazo, consultar(5)).await);
    println!("{:?}", timeout(prazo, consultar(500)).await);
}
```

```text
Ok("resposta")
Err(Elapsed(()))
```

Toda chamada de rede merece um prazo. Sem ele, um servidor travado do outro lado prende a sua tarefa **para sempre**.

## Cortar a luz: abort

```rust src/main.rs
use std::time::Duration;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    let tarefa = tokio::spawn(async {
        sleep(Duration::from_secs(60)).await;
    });
    tarefa.abort();
    println!("cancelada? {}", tarefa.await.unwrap_err().is_cancelled());
}
```

```text
cancelada? true
```

Funciona no próximo `.await`. Um cálculo sem nenhum `.await` não tem onde ser cortado.

## Tocar o sinal: CancellationToken

A crate `tokio-util` traz um aviso que pode ser clonado para quantas tarefas você quiser:

```rust src/main.rs
use std::time::Duration;
use tokio::time::sleep;
use tokio_util::{sync::CancellationToken, task::TaskTracker};

async fn trabalhar(id: u32, sinal: CancellationToken) {
    loop {
        tokio::select! {
            _ = sinal.cancelled() => {
                println!("{id}: guardando a bola");
                return;
            }
            _ = sleep(Duration::from_millis(5)) => { /* um lance do jogo */ }
        }
    }
}

#[tokio::main]
async fn main() {
    let sinal = CancellationToken::new();
    let grupo = TaskTracker::new();
    for id in 1..=2 {
        grupo.spawn(trabalhar(id, sinal.clone()));
    }

    sleep(Duration::from_millis(20)).await;
    sinal.cancel(); // toca o sinal
    grupo.close();
    grupo.wait().await; // espera todos saírem da quadra
    println!("quadra vazia");
}
```

```text
2: guardando a bola
1: guardando a bola
quadra vazia
```

- **`cancel()`** — avisa todos os clones ao mesmo tempo.
- **`child_token()`** — cria um sinal **filho**: tocar o do pai para tudo; tocar o do filho, só aquele grupo.
- **`TaskTracker`** — conta quem ainda está em campo.

## Escutar o Ctrl+C

```rust src/main.rs
use tokio::signal;

#[tokio::main]
async fn main() {
    println!("rodando; aperte Ctrl+C");
    signal::ctrl_c().await.expect("escutar o sinal");
    println!("encerrando com calma");
}
```

Em servidores e contêineres, o aviso de parada é o **SIGTERM**, e não o Ctrl+C. A receita completa está em [encerramento gracioso](/conceitos/encerramento-gracioso-em-rust).

## Trabalho que não pode parar no meio

Transferir dinheiro em dois passos, e ser cancelado entre eles, é um desastre. Ponha a parte delicada numa **tarefa própria**: descartar o comprovante **não** cancela a tarefa.

```rust src/main.rs
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn transferir() {
    sleep(Duration::from_millis(30)).await;
    println!("tirou de um e pôs no outro");
}

#[tokio::main]
async fn main() {
    let tarefa = tokio::spawn(transferir());
    let r = timeout(Duration::from_millis(5), tarefa).await;
    println!("desisti de esperar? {}", r.is_err());
    sleep(Duration::from_millis(60)).await;
}
```

```text
desisti de esperar? true
tirou de um e pôs no outro
```

> [!sim] Pense em cada .await como uma saída
>
> Ao escrever uma função async, pergunte: “se ela parar **aqui**, o que fica pela metade?”. Se a resposta incomoda, use uma transação de banco ou uma tarefa própria.

> [!atencao] Um prazo para a despedida
>
> Uma tarefa teimosa pode nunca sair. Ponha um `timeout` também no `grupo.wait()`, menor que o tempo que o sistema dá antes de matar o processo. No Kubernetes, o padrão são 30 segundos.
