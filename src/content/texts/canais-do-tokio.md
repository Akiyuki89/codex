> [!definicao]
>
> Os canais do Tokio ligam **tarefas** por mensagens. São como os [canais da biblioteca padrão](/conceitos/canais-em-rust), com uma diferença: quem espera **cede a vez** em vez de prender a thread.

> [!analogia] Quatro jeitos de dar um recado
>
> A **caixa de correio** recebe cartas de muitos, e uma pessoa as abre (`mpsc`). O **bilhete com resposta** vale uma vez (`oneshot`). O **alto-falante** fala com todos (`broadcast`). O **termômetro da parede** só mostra a temperatura de agora (`watch`).

```animacao
quatro-recados-tokio-rust
```

## mpsc: a fila de trabalho

```rust src/main.rs
use tokio::sync::mpsc;

#[tokio::main]
async fn main() {
    let (envia, mut recebe) = mpsc::channel(8); // cabem 8 na caixa
    for id in 1..=3 {
        let envia = envia.clone();
        tokio::spawn(async move {
            envia.send(id * 10).await.expect("caixa aberta");
        });
    }
    drop(envia);

    let mut soma = 0;
    while let Some(valor) = recebe.recv().await {
        soma += valor;
    }
    println!("{soma}");
}
```

```text
60
```

O limite é obrigatório. Caixa cheia faz quem envia **esperar**, e protege a memória.

## oneshot: uma resposta só

Junto com o `mpsc`, ele forma um padrão muito útil: **uma tarefa é dona do dado**, e as outras pedem por mensagem. Sem trava nenhuma. O nome é **ator**:

```rust src/main.rs
use tokio::sync::{mpsc, oneshot};

enum Pedido {
    Depositar(i64),
    Saldo(oneshot::Sender<i64>),
}

async fn conta(mut caixa: mpsc::Receiver<Pedido>) {
    let mut saldo = 0; // só esta tarefa mexe aqui
    while let Some(pedido) = caixa.recv().await {
        match pedido {
            Pedido::Depositar(valor) => saldo += valor,
            Pedido::Saldo(resposta) => {
                let _ = resposta.send(saldo);
            }
        }
    }
}

#[tokio::main]
async fn main() {
    let (envia, recebe) = mpsc::channel(8);
    tokio::spawn(conta(recebe));

    envia.send(Pedido::Depositar(80)).await.unwrap();
    envia.send(Pedido::Depositar(20)).await.unwrap();

    let (pergunta, resposta) = oneshot::channel();
    envia.send(Pedido::Saldo(pergunta)).await.unwrap();
    println!("saldo: {}", resposta.await.unwrap());
}
```

```text
saldo: 100
```

O bilhete de resposta **vai junto** com a pergunta.

## broadcast: todos ouvem

```rust src/main.rs
use tokio::sync::broadcast;

#[tokio::main]
async fn main() {
    let (fala, mut ana) = broadcast::channel(16);
    let mut bia = fala.subscribe();

    fala.send("a loja vai fechar").unwrap();
    println!("Ana ouviu: {}", ana.recv().await.unwrap());
    println!("Bia ouviu: {}", bia.recv().await.unwrap());
}
```

```text
Ana ouviu: a loja vai fechar
Bia ouviu: a loja vai fechar
```

Quem fica muito para trás **perde** as mensagens antigas, e o `recv` avisa com um erro `Lagged`.

## watch: só o valor de agora

```rust src/main.rs
use tokio::sync::watch;

#[tokio::main]
async fn main() {
    let (ajusta, mut le) = watch::channel(20);
    ajusta.send(25).unwrap();
    ajusta.send(31).unwrap();

    le.changed().await.unwrap();
    println!("agora: {}", *le.borrow_and_update());
}
```

```text
agora: 31
```

O 25 se perdeu, e tudo bem: um termômetro não guarda história. Serve para configuração que muda e para avisar “hora de parar”.

## Escolher

| Pergunta | Canal |
| --- | --- |
| Fila de tarefas? | `mpsc` |
| Uma resposta? | `oneshot` |
| Todos recebem tudo? | `broadcast` |
| Só o último importa? | `watch` |

> [!nao] unbounded_channel sem pensar
>
> Existe a versão sem limite. Com quem envia mais rápido do que quem recebe, a memória cresce até o sistema matar o processo.

> [!atencao] Fila limitada também trava
>
> Se a tarefa A espera espaço na caixa de B, e B espera espaço na caixa de A, as duas ficam paradas para sempre. Prefira desenhos em que as mensagens andam **num sentido só**.
