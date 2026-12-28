> [!definicao]
>
> Um **protocolo** é a língua combinada entre cliente e servidor. Usamos uma parte do RESP, a língua do Redis: assim dezenas de clientes prontos já sabem conversar com o nosso banco.

> [!analogia] O intérprete da reunião
>
> O chefe só fala português, e o visitante só fala japonês. O **intérprete** não decide nada: ouve, traduz, devolve. Se o visitante disser algo sem sentido, o intérprete pede para repetir ou encerra. Ele não inventa uma tradução para agradar.

```animacao
interprete-da-reuniao-rust
```

## A língua

O pedido `GET cor` viaja assim, com o tamanho antes de cada parte:

```text
*2          duas partes
$3          a primeira tem 3 bytes
GET
$3
cor
```

```rust src/resp.rs
//! O protocolo do Redis (RESP), na parte que usamos. Assim o `redis-cli` conversa conosco.

use std::io::{self, BufRead, Error, ErrorKind, Read, Write};

use crate::registro::MAIOR_VALOR;

pub enum Resposta {
    Certo(&'static str),
    Valor(Vec<u8>),
    Nada,
    Numero(u64),
    Erro(String),
}

fn torto(motivo: &str) -> Error {
    Error::new(ErrorKind::InvalidData, motivo)
}

/// Lê `*2\r\n$3\r\nGET\r\n$3\r\ncor\r\n`. `None` quer dizer que o cliente foi embora.
pub fn ler_comando(entrada: &mut impl BufRead) -> io::Result<Option<Vec<Vec<u8>>>> {
    let Some(partes) = ler_numero(entrada, b'*', 8)? else { return Ok(None) };
    let mut comando = Vec::with_capacity(partes);
    for _ in 0..partes {
        let tamanho = ler_numero(entrada, b'$', MAIOR_VALOR)?.ok_or(ErrorKind::UnexpectedEof)?;
        let mut parte = vec![0; tamanho + 2];
        entrada.read_exact(&mut parte)?;
        if !parte.ends_with(b"\r\n") {
            return Err(torto("faltou o fim da linha"));
        }
        parte.truncate(tamanho);
        comando.push(parte);
    }
    Ok(Some(comando))
}

/// O limite vem antes de reservar memória: o número foi escrito por um estranho.
fn ler_numero(entrada: &mut impl BufRead, sinal: u8, maximo: usize) -> io::Result<Option<usize>> {
    let mut linha = Vec::new();
    if entrada.take(32).read_until(b'\n', &mut linha)? == 0 {
        return Ok(None);
    }
    let numero = linha
        .strip_prefix(&[sinal])
        .and_then(|l| l.strip_suffix(b"\r\n"))
        .and_then(|l| str::from_utf8(l).ok()?.parse().ok());
    match numero {
        Some(n) if n <= maximo => Ok(Some(n)),
        _ => Err(torto("pedido fora do protocolo")),
    }
}

pub fn responder(saida: &mut impl Write, resposta: &Resposta) -> io::Result<()> {
    match resposta {
        Resposta::Certo(texto) => write!(saida, "+{texto}\r\n"),
        Resposta::Nada => saida.write_all(b"$-1\r\n"),
        Resposta::Numero(n) => write!(saida, ":{n}\r\n"),
        Resposta::Erro(texto) => write!(saida, "-ERR {texto}\r\n"),
        Resposta::Valor(valor) => {
            write!(saida, "${}\r\n", valor.len())?;
            saida.write_all(valor)?;
            saida.write_all(b"\r\n")
        }
    }
}
```

Dizer o tamanho antes permite valores com qualquer byte dentro, até quebras de linha. E abre uma porta: o número foi escrito **por um estranho**. Se alguém mandar `$99999999999`, um `vec![0; tamanho]` descuidado pediria 90 GB. O `maximo` vem antes da reserva, e o `take(32)` impede que uma “linha” sem fim encha a memória.

## O servidor

```rust src/servidor.rs
use std::io::{self, BufReader, BufWriter, Write};
use std::net::{TcpListener, TcpStream};
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::thread;
use std::time::Duration;

use crate::motor::Motor;
use crate::resp::{self, Resposta};

const MAXIMO_DE_CLIENTES: usize = 512;
const PARADO: Duration = Duration::from_secs(300);

/// Devolve a vaga quando a conversa acaba, mesmo que ela acabe em pânico.
struct Vaga(Arc<AtomicUsize>);

impl Drop for Vaga {
    fn drop(&mut self) {
        self.0.fetch_sub(1, Ordering::Relaxed);
    }
}

pub fn servir(porta: &TcpListener, motor: Arc<dyn Motor>) -> io::Result<()> {
    let clientes = Arc::new(AtomicUsize::new(0));
    loop {
        let (mut conexao, _) = porta.accept()?;
        let vaga = Vaga(clientes.clone());
        if clientes.fetch_add(1, Ordering::Relaxed) >= MAXIMO_DE_CLIENTES {
            let _ = conexao.write_all(b"-ERR clientes demais, tente daqui a pouco\r\n");
            continue; // a vaga é devolvida aqui
        }
        let motor = motor.clone();
        thread::Builder::new().stack_size(256 << 10).spawn(move || {
            let _vaga = vaga;
            if let Err(erro) = conversar(conexao, &*motor) {
                eprintln!("conversa interrompida: {erro}");
            }
        })?;
    }
}

fn conversar(conexao: TcpStream, motor: &dyn Motor) -> io::Result<()> {
    conexao.set_nodelay(true)?;
    conexao.set_read_timeout(Some(PARADO))?;
    conexao.set_write_timeout(Some(PARADO))?;
    let mut entrada = BufReader::new(conexao.try_clone()?);
    let mut saida = BufWriter::new(conexao);
    while let Some(comando) = resp::ler_comando(&mut entrada)? {
        resp::responder(&mut saida, &executar(motor, &comando))?;
        if entrada.buffer().is_empty() {
            saida.flush()?; // vários pedidos juntos recebem as respostas juntas
        }
    }
    Ok(())
}

pub fn executar(motor: &dyn Motor, comando: &[Vec<u8>]) -> Resposta {
    let partes: Vec<&[u8]> = comando.iter().map(Vec::as_slice).collect();
    let nome = partes.first().map(|n| n.to_ascii_uppercase()).unwrap_or_default();
    let feito = match (nome.as_slice(), &partes[partes.len().min(1)..]) {
        (b"PING", []) => Ok(Resposta::Certo("PONG")),
        (b"GET", [chave]) => motor.obter(chave).map(|v| v.map_or(Resposta::Nada, Resposta::Valor)),
        (b"SET", [chave, valor]) => motor.gravar(chave, valor).map(|()| Resposta::Certo("OK")),
        (b"DEL", [chave]) => motor.apagar(chave).map(|existia| Resposta::Numero(existia.into())),
        _ => Ok(Resposta::Erro("comando desconhecido ou incompleto".into())),
    };
    feito.unwrap_or_else(|erro| Resposta::Erro(erro.to_string()))
}
```

`executar` recebe a porta `Motor`. Ela não sabe se há disco, e poderia ser testada com um motor de mentira.

## A vaga que se devolve sozinha

Contar clientes parece fácil: soma um na entrada, subtrai na saída. O difícil é não esquecer **nenhuma saída**. A conversa pode acabar bem, com erro ou em pânico.

`Vaga` resolve com [Drop](/conceitos/drop-em-rust): quando ela deixa de existir, por qualquer motivo, a conta diminui. Repare no `let _vaga = vaga`. Com `let _ = vaga`, sem nome, a vaga seria devolvida **ali mesmo**, na primeira linha da conversa.

## Respostas em pacote

Um cliente pode mandar cem pedidos sem esperar resposta. Isso se chama *pipelining*. Se cada resposta fosse uma ida à rede, seriam cem pacotes. O servidor só chama `flush` quando não há mais pedido esperando no buffer.

Medimos com o `redis-benchmark`, 50 clientes e valores de 200 bytes:

| Jeito de pedir | Leituras por segundo |
| --- | --- |
| Um pedido por vez | 74 mil |
| Dezesseis por vez (`-P 16`) | 1,05 milhão |

O banco é o mesmo nas duas linhas. A primeira mede a **viagem**, e não o banco.

## Uma thread por cliente?

| | Thread por cliente | Assíncrono, com Tokio |
| --- | --- | --- |
| Centenas de clientes | Vai bem | Vai bem |
| Dezenas de milhares | Memória e trocas demais | É para isso que existe |
| Código | Comum, de cima para baixo | `async` em toda parte |
| Disco | Pode esperar sem medo | Precisa ir para outra thread |

Com teto de 512 clientes e um trabalho que passa pelo disco, a thread ganha pela simplicidade. A pilha de 256 KB, no lugar dos 2 MB de costume, mantém a conta baixa.

> [!nao] `unwrap` no que veio da rede
>
> Num programa seu, um `unwrap` que falha mostra um defeito. Num servidor, ele deixa um estranho **escolher quando** a sua thread morre. Todo erro de conversa aqui vira `io::Result` e encerra só aquela conversa.

> [!atencao] Não abra para a internet
>
> Não há senha nem criptografia. Deixe em `127.0.0.1` ou numa rede fechada. Já houve muito banco sem senha apagado por robôs que varrem a internet procurando a porta aberta.
