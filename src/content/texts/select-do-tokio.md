> [!definicao]
>
> **`tokio::select!`** espera **várias futures ao mesmo tempo**, na mesma tarefa. A primeira que ficar pronta ganha: o ramo dela roda, e as outras são **largadas**.

> [!analogia] O ponto de ônibus
>
> Três linhas servem para chegar em casa. Você não escolhe uma e espera a tarde toda. Entra na **primeira que passar**, e esquece as outras. O `select!` é o ponto de ônibus.

```animacao
ponto-de-onibus-rust
```

## A primeira que passar

```rust src/main.rs
use std::time::Duration;
use tokio::time::sleep;

async fn onibus(linha: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    linha.to_string()
}

#[tokio::main]
async fn main() {
    tokio::select! {
        linha = onibus("Boa Viagem", 80) => println!("fui de {linha}"),
        linha = onibus("Casa Amarela", 20) => println!("fui de {linha}"),
    }
}
```

```text
fui de Casa Amarela
```

Cada ramo se lê: `molde = future => o que fazer`. O molde pode ser qualquer [padrão](/conceitos/match-em-rust); se não combinar, aquele ramo sai da disputa.

## O laço que atende tudo

O uso mais comum é um `loop` que reage a **várias fontes**: mensagens, relógio, pedido de parada.

```rust src/main.rs
use std::time::Duration;
use tokio::sync::{mpsc, oneshot};
use tokio::time::interval;

#[tokio::main]
async fn main() {
    let (envia, mut recebe) = mpsc::channel(8);
    let (parar, mut pedido_de_parada) = oneshot::channel::<()>();

    tokio::spawn(async move {
        envia.send("pedido 1").await.unwrap();
        envia.send("pedido 2").await.unwrap();
        tokio::time::sleep(Duration::from_millis(50)).await;
        parar.send(()).unwrap();
    });

    let mut relogio = interval(Duration::from_millis(20));
    let mut batidas = 0;
    loop {
        tokio::select! {
            Some(p) = recebe.recv() => println!("{p}"),
            _ = relogio.tick() => batidas += 1,
            _ = &mut pedido_de_parada => break,
        }
    }
    println!("parou; o relógio bateu? {}", batidas > 0);
}
```

```text
pedido 1
pedido 2
parou; o relógio bateu? true
```

O `&mut` no último ramo é importante: a **mesma** future é reaproveitada em cada volta, em vez de ser consumida na primeira.

## Prioridade

Se dois ramos ficam prontos juntos, o `select!` **sorteia**, para nenhum passar fome. Se a ordem importa, escreva `biased;` na primeira linha, e ele olha de cima para baixo:

```rust src/main.rs
#[tokio::main]
async fn main() {
    let mut contagem = [0, 0];
    for _ in 0..100 {
        tokio::select! {
            biased;
            _ = async {} => contagem[0] += 1,
            _ = async {} => contagem[1] += 1,
        }
    }
    println!("{contagem:?}");
}
```

```text
[100, 0]
```

Um bom uso: pôr o pedido de parada em primeiro lugar.

## O que acontece com quem perde

A future que perdeu é **descartada no ponto em que estava**. Se ela já tinha lido metade de uma mensagem, essa metade **some**. As que não perdem nada ao serem largadas são chamadas de *cancel safe*:

| Segura para largar | Cuidado |
| --- | --- |
| `mpsc` `recv()` | `read_exact`, `read_line`, `write_all` |
| `sleep`, `tick` | `Mutex::lock` (perde o lugar na fila) |
| `accept()` | Função sua com vários `.await` |

A documentação de cada função do Tokio tem uma parte chamada *Cancel safety*. Vale olhar. Mais em [cancelamento](/conceitos/cancelamento-no-tokio).

> [!sim] select! para uma tarefa, spawn para várias
>
> Os ramos dividem a **mesma** tarefa: podem usar variáveis locais, sem `Arc`. Se o corpo de um ramo demora, os outros esperam. Trabalho longo vai para um `spawn`.

> [!atencao] join! espera todos, select! espera um
>
> Se você quer todos os resultados, use `join!`. Se quer todos, e parar no primeiro erro, `try_join!`. Muita gente usa `select!` num laço para isso e reinventa os dois.
