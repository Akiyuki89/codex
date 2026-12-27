> [!definicao]
>
> **Encerramento gracioso** (*graceful shutdown*) é desligar um servidor **sem cortar ninguém no meio**: ele para de aceitar pedidos novos, termina os que estão em andamento e só então sai.

> [!analogia] O fim do expediente no restaurante
>
> Às onze, o dono vira a **placa da porta** para “fechado”. Quem está comendo **termina** o prato. Ninguém novo entra. Quando a última mesa sai, apagam-se as luzes. Expulsar os clientes com o garfo na boca seria o `kill -9`.

```animacao
placa-de-fechado-rust
```

## A receita


```rust src/main.rs
use axum::{Router, routing::get};
use std::time::Duration;
use tokio::signal;

async fn sinal_de_parada() {
    let ctrl_c = async { signal::ctrl_c().await.expect("escutar Ctrl+C") };

    #[cfg(unix)]
    let sigterm = async {
        signal::unix::signal(signal::unix::SignalKind::terminate())
            .expect("escutar SIGTERM")
            .recv()
            .await;
    };
    #[cfg(not(unix))]
    let sigterm = std::future::pending::<()>(); // não existe no Windows

    tokio::select! {
        () = ctrl_c => {}
        () = sigterm => {}
    }
    println!("porta fechada; terminando as mesas");
}

async fn jantar() -> &'static str {
    println!("servindo o jantar");
    tokio::time::sleep(Duration::from_secs(1)).await;
    println!("jantar terminado");
    "estava ótimo\n"
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let app = Router::new().route("/jantar", get(jantar));
    let porta = tokio::net::TcpListener::bind("127.0.0.1:3000").await?;
    axum::serve(porta, app)
        .with_graceful_shutdown(sinal_de_parada())
        .await?;
    println!("luzes apagadas");
    Ok(())
}
```

## Ver funcionando

Um cliente começa a jantar. Meio segundo depois, chega o aviso de parada. Aqui, `$PID` é o número do processo do servidor:


```bash
curl -s localhost:3000/jantar &
sleep 0.5
kill -TERM $PID
sleep 0.2
curl -s localhost:3000/jantar || echo "quem chegou depois: porta fechada"
wait
sleep 0.2
```

```text
quem chegou depois: porta fechada
estava ótimo
```

O primeiro recebeu a resposta inteira. O segundo nem entrou. No terminal do servidor:


```text
servindo o jantar
porta fechada; terminando as mesas
jantar terminado
luzes apagadas
```

## Por que dois sinais

- **Ctrl+C** (SIGINT) — você, no terminal.
- **SIGTERM** — o Docker, o Kubernetes e o systemd. É o que chega **em produção**.

Tratar só o Ctrl+C dá a impressão de que funciona na sua máquina, e corta clientes no servidor.

## Depois da porta fechada

O código **depois** do `serve(…).await?` é o lugar para arrumar o resto: avisar as [tarefas de fundo](/conceitos/cancelamento-no-tokio) com um `CancellationToken`, esperar por elas e fechar o pool do banco.

**A ordem certa para sair**

```fluxo
Chega o SIGTERM
O servidor para de aceitar pedidos
Os pedidos em andamento terminam
As tarefas de fundo recebem o sinal e se arrumam
O banco é fechado
O processo termina
```

## Um limite para a despedida

`with_graceful_shutdown` espera **o tempo que for**. Um cliente lento prende o processo até o sistema perder a paciência: o Docker espera 10 segundos, e o Kubernetes, 30, por padrão. Uma `TimeoutLayer` nas rotas, com prazo menor que esse, resolve a maior parte.

> [!nao] Contêiner que não ouve
>
> Se o `Dockerfile` usa `CMD ./app` sem colchetes, quem recebe o SIGTERM é o *shell*, e não o seu programa. Escreva `CMD ["/app"]`.

> [!atencao] No Kubernetes, há um atraso
>
> O aviso ao programa e a retirada do endereço da lista acontecem **ao mesmo tempo**, e pedidos ainda chegam por um instante. O artigo [encerramento do pod](/conceitos/encerramento-do-pod) mostra a pausa que resolve.
