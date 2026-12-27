> [!definicao]
>
> **Tokio** é um *runtime*: o motor que **conduz** as [futures](/conceitos/async-em-rust). Ele decide qual tarefa anda agora, cuida do relógio e conversa com o sistema sobre rede e arquivos.

> [!analogia] A torre de controle
>
> Cada avião sabe voar. Quem diz “você pousa, você **espera**, você decola” é a **torre**. Sem ela, os aviões ficam parados na pista. As futures são os aviões, e o Tokio é a torre.

```animacao
torre-de-controle-tokio-rust
```

## Instalar e ligar

```toml Cargo.toml
[dependencies]
tokio = { version = "1", features = ["full"] }
```

`full` liga tudo, e é cômodo para aprender. Num projeto pronto, escolha: `rt-multi-thread`, `macros`, `net`, `time`, `signal`, `sync`.

```rust src/main.rs
#[tokio::main]
async fn main() {
    println!("a torre está no ar");
}
```

```text
a torre está no ar
```

A anotação só economiza digitação. Ela equivale a isto:

```rust src/main.rs
fn main() {
    let motor = tokio::runtime::Runtime::new().expect("criar o motor");
    motor.block_on(async {
        println!("a torre está no ar");
    });
}
```

```text
a torre está no ar
```

`block_on` é a ponte do mundo comum para o async.

## Dois modelos de motor

| Modelo | Como | Para |
| --- | --- | --- |
| Várias threads (padrão) | Uma por núcleo; tarefas passam de uma para outra | Servidores |
| Uma thread | `#[tokio::main(flavor = "current_thread")]` | Ferramentas pequenas, testes |

## Um servidor de eco

```rust src/main.rs
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::net::{TcpListener, TcpStream};

async fn atender(mut conexao: TcpStream) -> std::io::Result<()> {
    let (leitura, mut escrita) = conexao.split();
    let mut linhas = BufReader::new(leitura).lines();
    while let Some(linha) = linhas.next_line().await? {
        escrita
            .write_all(format!("eco: {linha}\n").as_bytes())
            .await?;
    }
    Ok(())
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let porta = TcpListener::bind("127.0.0.1:0").await?; // 0 = qualquer porta livre
    let endereco = porta.local_addr()?;
    tokio::spawn(async move {
        while let Ok((conexao, _)) = porta.accept().await {
            tokio::spawn(atender(conexao)); // uma tarefa por visita
        }
    });

    // um cliente, para testar
    let mut cliente = TcpStream::connect(endereco).await?;
    cliente.write_all(b"oi\ntudo bem\n").await?;
    let mut respostas = BufReader::new(cliente).lines();
    println!("{:?}", respostas.next_line().await?);
    println!("{:?}", respostas.next_line().await?);
    Ok(())
}
```

```text
Some("eco: oi")
Some("eco: tudo bem")
```

Enquanto uma visita pensa no que escrever, a thread atende outras. O `spawn` é explicado em [tarefas](/conceitos/tarefas-do-tokio).

## O que ele traz

| Da biblioteca padrão | No Tokio |
| --- | --- |
| `std::thread::sleep` | `tokio::time::sleep` |
| `std::net::TcpListener` | `tokio::net::TcpListener` |
| `std::fs::read` | `tokio::fs::read` |
| `std::sync::mpsc` | [`tokio::sync::mpsc`](/conceitos/canais-do-tokio) |

> [!nao] Misturar os mundos
>
> `std::thread::sleep` numa função async **para a thread inteira**, com todas as tarefas que ela conduzia. Use a versão da direita.

## Um erro que confunde

```rust src/main.rs
fn main() {
    let _ = tokio::time::sleep(std::time::Duration::from_secs(1));
}
```

```text
thread 'main' (48340) panicked at src/main.rs:2:13:
there is no reactor running, must be called from the context of a Tokio 1.x runtime
```

“Não há um motor rodando.” Algo do Tokio foi chamado **fora** da torre. Ponha o código dentro de `#[tokio::main]`. Nos testes, use `#[tokio::test]`.

> [!atencao] O executor é escolha sua
>
> A linguagem traz `async`, e o motor vem de uma crate. Isso permite async até em [microcontroladores](/conceitos/no-std), com motores minúsculos como o Embassy. O preço: bibliotecas feitas para o Tokio pedem o Tokio.
