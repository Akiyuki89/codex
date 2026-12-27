> [!definicao]
>
> Um **worker** é um programa que fica **pegando trabalho de uma fila**: enviar e-mail, gerar miniatura, avisar outro sistema. Vamos fazer um que trabalha em paralelo, aguenta falhas e sabe a hora de parar.

> [!analogia] A cozinha do restaurante lotado
>
> Os pedidos entram num trilho com **espaço limitado**. Três cozinheiros, cada um com um prato por vez. Queimou? Faz de novo, com calma. Passou do tempo? Descarta e avisa. E, na hora de fechar, **ninguém começa prato novo**, mas o que está no fogo é servido.

## O plano

**O caminho de um trabalho**

```fluxo
Entra na fila, se houver espaço
Um worker livre pega
Tenta, com prazo
Falhou? Espera um pouco e tenta de novo
Deu certo, ou acabaram as tentativas: anota o resultado
```

```toml Cargo.toml
[package]
name = "oficina"
version = "0.1.0"
edition = "2024"

[dependencies]
tokio = { version = "1", features = ["full"] }
tokio-util = { version = "0.7", features = ["rt"] }

[dev-dependencies]
tokio = { version = "1", features = ["test-util"] }
```

## 1. Tentar de novo, com calma

```rust src/tentar.rs
use std::time::Duration;
use tokio::time::{sleep, timeout};

#[derive(Debug, Clone, Copy)]
pub struct Regra {
    pub tentativas: u32,
    pub prazo: Duration,
    pub espera: Duration,
}

/// Repete `acao` até dar certo ou acabarem as tentativas.
pub async fn tentar<T, F>(regra: Regra, acao: impl Fn(u32) -> F) -> Result<T, String>
where
    F: Future<Output = Result<T, String>>,
{
    let mut espera = regra.espera;
    let mut numero = 1;
    loop {
        let erro = match timeout(regra.prazo, acao(numero)).await {
            Ok(Ok(valor)) => return Ok(valor),
            Ok(Err(erro)) => erro,
            Err(_) => "passou do prazo".to_string(),
        };
        if numero == regra.tentativas {
            return Err(format!("desisti após {numero} tentativas: {erro}"));
        }
        sleep(espera).await;
        espera *= 2; // 100 ms, 200 ms, 400 ms…
        numero += 1;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tokio::time::Instant;

    const REGRA: Regra = Regra {
        tentativas: 3,
        prazo: Duration::from_secs(1),
        espera: Duration::from_millis(100),
    };

    #[tokio::test(start_paused = true)]
    async fn acerta_na_terceira_e_espera_o_dobro() {
        let inicio = Instant::now();
        let r = tentar(REGRA, |n| async move {
            if n < 3 { Err("caiu".into()) } else { Ok(n) }
        })
        .await;
        assert_eq!(r, Ok(3));
        assert_eq!(inicio.elapsed(), Duration::from_millis(300)); // 100 + 200
    }

    #[tokio::test(start_paused = true)]
    async fn o_prazo_conta_como_falha() {
        let r: Result<(), _> = tentar(REGRA, |_| std::future::pending()).await;
        assert_eq!(r, Err("desisti após 3 tentativas: passou do prazo".into()));
    }
}
```

`acao` é uma função que, a cada chamada, devolve um **futuro novo**. É preciso um por tentativa, porque um futuro só serve uma vez.

O `start_paused = true` é um presente do Tokio: nos testes, o **relógio é de mentira**. As esperas passam na hora, e a conta de 300 ms bate certinho.

Dobrar a espera dá tempo para o outro lado se recuperar. Repetir sem parar só ajuda a derrubá-lo.

## 2. O trabalho

Aqui entraria o envio de verdade. Para a demonstração, o aviso 2 falha uma vez e o 4 falha sempre:

```rust src/trabalho.rs
use std::time::Duration;
use tokio::time::sleep;

pub async fn enviar(id: u32, tentativa: u32) -> Result<String, String> {
    sleep(Duration::from_millis(200)).await;
    match (id, tentativa) {
        (2, 1) => Err("a rede piscou".into()),
        (4, _) => Err("endereço não existe".into()),
        _ => Ok(format!("enviado na tentativa {tentativa}")),
    }
}
```

## 3. A equipe

```rust src/equipe.rs
use crate::{
    tentar::{Regra, tentar},
    trabalho::enviar,
};
use std::sync::Arc;
use tokio::sync::{Mutex, mpsc};
use tokio_util::sync::CancellationToken;

pub type Resultado = (u32, Result<String, String>);

/// Liga `quantos` workers e devolve o canal por onde saem os resultados.
pub fn ligar(
    quantos: usize,
    regra: Regra,
    fila: mpsc::Receiver<u32>,
    parar: CancellationToken,
) -> mpsc::Receiver<Resultado> {
    let (avisar, resultados) = mpsc::channel(100);
    let fila = Arc::new(Mutex::new(fila));

    for _ in 0..quantos {
        let (fila, avisar, parar) = (fila.clone(), avisar.clone(), parar.clone());
        tokio::spawn(async move {
            loop {
                let proximo = tokio::select! {
                    biased; // o aviso de parada vem primeiro
                    () = parar.cancelled() => None,
                    trabalho = async { fila.lock().await.recv().await } => trabalho,
                };
                let Some(id) = proximo else { break };

                // fora do select: o que começou não é interrompido
                let resultado = tentar(regra, |n| enviar(id, n)).await;
                if avisar.send((id, resultado)).await.is_err() {
                    break;
                }
            }
        });
    }
    resultados
}
```

- **A fila é uma só**, dividida com [`Arc` e `Mutex`](/conceitos/arc-e-mutex-em-rust). Aqui é o `Mutex` do **Tokio**, porque a espera acontece com ele na mão.
- **O fim é natural.** Quando o último worker sai, o último `avisar` some, e o canal de resultados se fecha sozinho.

## 4. A main

```rust src/main.rs
mod equipe;
mod tentar;
mod trabalho;

use std::time::Duration;
use tokio::{
    signal::unix::{SignalKind, signal},
    sync::mpsc,
};
use tokio_util::sync::CancellationToken;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let total: u32 = std::env::args()
        .nth(1)
        .and_then(|n| n.parse().ok())
        .unwrap_or(6);
    let regra = tentar::Regra {
        tentativas: 3,
        prazo: Duration::from_secs(2),
        espera: Duration::from_millis(100),
    };

    let parar = CancellationToken::new();
    let mut sinal = signal(SignalKind::terminate())?;
    let aviso = parar.clone();
    tokio::spawn(async move {
        sinal.recv().await;
        println!("-- fechando: termino o que está no fogo");
        aviso.cancel();
    });

    let (entrar, fila) = mpsc::channel(10); // no máximo 10 esperando
    tokio::spawn(async move {
        for id in 1..=total {
            if entrar.send(id).await.is_err() {
                break; // a cozinha fechou
            }
        }
    });

    let mut resultados = equipe::ligar(3, regra, fila, parar);
    let (mut certos, mut falhas) = (0, 0);
    while let Some((id, resultado)) = resultados.recv().await {
        match resultado {
            Ok(texto) => {
                certos += 1;
                println!("aviso {id}: {texto}");
            }
            Err(erro) => {
                falhas += 1;
                println!("aviso {id}: {erro}");
            }
        }
    }
    println!("{certos} certos, {falhas} com falha, de {total}");
    Ok(())
}
```

```bash
cargo run -q
```

```text
aviso 3: enviado na tentativa 1
aviso 1: enviado na tentativa 1
aviso 5: enviado na tentativa 1
aviso 2: enviado na tentativa 2
aviso 6: enviado na tentativa 1
aviso 4: desisti após 3 tentativas: endereço não existe
5 certos, 1 com falha, de 6
```

O aviso 4 não travou a fila: os outros passaram na frente enquanto ele esperava.

## 5. Parar no meio

Agora com 100 avisos, e um pedido de parada depois de meio segundo:

```bash
/target/debug/oficina 100 &
sleep 0.5
kill -TERM $!
wait $!
```

```text
aviso 3: enviado na tentativa 1
aviso 1: enviado na tentativa 1
aviso 5: enviado na tentativa 1
-- fechando: termino o que está no fogo
aviso 2: enviado na tentativa 2
aviso 6: enviado na tentativa 1
aviso 4: desisti após 3 tentativas: endereço não existe
5 certos, 1 com falha, de 100
```

Os que estavam no fogo terminaram, e o resto não começou. Num sistema de verdade, eles continuariam guardados na fila, para a próxima vez que o programa subir.

```bash
cargo test -q 2>/dev/null | grep result
```

```text
test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

## Do exemplo para a produção

| No exemplo | Em produção |
| --- | --- |
| Fila na memória | Uma que sobrevive à queda: PostgreSQL, Redis, SQS, RabbitMQ |
| `println!` | [`tracing`](/conceitos/tracing-em-rust), com o número do trabalho em cada linha |
| Falhou de vez: imprime | Vai para uma fila à parte, para alguém olhar |
| Espera sempre igual | Um pouco de sorteio, para nem todos voltarem juntos |

> [!nao] Achar que cada trabalho roda uma vez só
>
> Se o programa cair **depois** de enviar e **antes** de anotar, o aviso vai de novo. Faça o trabalho [aguentar repetição](/conceitos/consumidor-idempotente): guarde o número dele e ignore o repetido.

> [!atencao] Quantos workers
>
> Se o trabalho **espera** a rede, dezenas por processador funcionam bem. Se ele **calcula**, passe do número de processadores e só haverá disputa. Nesse caso, use `spawn_blocking` ou `rayon`. E comece pequeno: o serviço do outro lado também tem limite.
