> [!definicao]
>
> Aqui interessa mais **quem espera quem** do que a velocidade de uma operação sozinha. Um banco rápido para um cliente pode ser péssimo para sessenta e quatro.

> [!analogia] O caixa único do mercado
>
> O mercado tem um caixa aberto. Na sua frente, um carrinho cheio até o teto. Você só quer **perguntar o preço** de um chiclete, e espera vinte minutos. O caixa não é lento. O problema é perguntar e pagar dependerem **da mesma fila**. Com uma maquininha de preço na parede, você nem entraria nela.

```animacao
caixa-unico-do-mercado-rust
```

## A versão ingênua e a medição

```rust src/bin/medir.rs
//! Compara o banco com a primeira versão que todo mundo escreve.

use std::collections::HashMap;
use std::fs::{File, OpenOptions};
use std::io::{self, Read, Seek, SeekFrom, Write};
use std::path::Path;
use std::sync::Mutex;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering::Relaxed};
use std::time::{Duration, Instant};
use std::{env, fs, thread};

use gaveteiro::banco::Banco;
use gaveteiro::motor::Motor;
use gaveteiro::registro::{self, Registro};

/// Uma trava para tudo e uma ida ao disco por gravação.
struct Ingenuo(Mutex<Guardado>);

struct Guardado {
    arquivo: File,
    indice: HashMap<Vec<u8>, (u64, usize)>, // onde começa e quanto ocupa
}

impl Ingenuo {
    fn abrir(caminho: &Path) -> io::Result<Self> {
        let arquivo = OpenOptions::new().read(true).append(true).create(true).open(caminho)?;
        Ok(Self(Mutex::new(Guardado { arquivo, indice: HashMap::new() })))
    }
}

impl Motor for Ingenuo {
    fn obter(&self, chave: &[u8]) -> io::Result<Option<Vec<u8>>> {
        let Guardado { arquivo, indice } = &mut *self.0.lock().unwrap();
        let Some(&(posicao, tamanho)) = indice.get(chave) else { return Ok(None) };
        let mut bytes = vec![0; tamanho];
        arquivo.seek(SeekFrom::Start(posicao))?;
        arquivo.read_exact(&mut bytes)?;
        Ok(registro::ler(&bytes).and_then(|r| r.valor.map(Into::into)))
    }

    fn gravar(&self, chave: &[u8], valor: &[u8]) -> io::Result<()> {
        let Guardado { arquivo, indice } = &mut *self.0.lock().unwrap();
        let mut bytes = Vec::new();
        registro::escrever(&mut bytes, &Registro { chave, valor: Some(valor) });
        let posicao = arquivo.seek(SeekFrom::End(0))?;
        arquivo.write_all(&bytes)?;
        arquivo.sync_data()?;
        indice.insert(chave.into(), (posicao, bytes.len()));
        Ok(())
    }

    fn apagar(&self, _: &[u8]) -> io::Result<bool> {
        unimplemented!("a medição não apaga")
    }
}

const CHAVES: u64 = 10_000;

/// Sorteio barato e repetível (xorshift).
fn sortear(estado: &mut u64) -> [u8; 8] {
    *estado ^= *estado << 13;
    *estado ^= *estado >> 7;
    *estado ^= *estado << 17;
    (*estado % CHAVES).to_le_bytes()
}

/// Grava as chaves de 0 até `quantas` com 64 threads.
fn preencher(motor: &dyn Motor, quantas: u64) {
    thread::scope(|s| {
        for n in 0..64 {
            s.spawn(move || {
                for chave in (n..quantas).step_by(64) {
                    motor.gravar(&chave.to_le_bytes(), &[7; 200]).unwrap();
                }
            });
        }
    });
}

/// `escritores` e `leitores` trabalham juntos. Devolve gravações/s, leituras/s e a leitura
/// que mais esperou, em milissegundos.
fn rodada(motor: &dyn Motor, escritores: u64, leitores: u64, tempo: Duration) -> (f64, f64, f64) {
    let (fim, gravadas, lidas) = (AtomicBool::new(false), AtomicU64::new(0), AtomicU64::new(0));
    let pior = AtomicU64::new(0);
    thread::scope(|s| {
        for n in 0..escritores {
            let (fim, gravadas) = (&fim, &gravadas);
            s.spawn(move || {
                let mut sorte = n + 1;
                while !fim.load(Relaxed) {
                    motor.gravar(&sortear(&mut sorte), &[7; 200]).unwrap();
                    gravadas.fetch_add(1, Relaxed);
                }
            });
        }
        for n in 0..leitores {
            let (fim, lidas, pior) = (&fim, &lidas, &pior);
            s.spawn(move || {
                let (mut sorte, mut total) = (n + 1_000, 0);
                while !fim.load(Relaxed) {
                    let antes = Instant::now();
                    motor.obter(&sortear(&mut sorte)).unwrap();
                    pior.fetch_max(antes.elapsed().as_micros() as u64, Relaxed);
                    total += 1;
                }
                lidas.fetch_add(total, Relaxed);
            });
        }
        thread::sleep(tempo);
        fim.store(true, Relaxed);
    });
    let s = tempo.as_secs_f64();
    let pior = pior.into_inner() as f64 / 1000.0;
    (gravadas.into_inner() as f64 / s, lidas.into_inner() as f64 / s, pior)
}

fn main() -> io::Result<()> {
    let pasta = env::args().nth(1).expect("uso: medir <pasta num disco de verdade>");
    let pasta = Path::new(&pasta).join("medida");
    let _ = fs::remove_dir_all(&pasta);
    fs::create_dir_all(&pasta)?;
    let ingenuo = Ingenuo::abrir(&pasta.join("ingenuo.log"))?;
    let banco = Banco::abrir(pasta.join("banco"), 8 << 20)?;
    let motores: [(&str, &dyn Motor); 2] = [("ingênuo", &ingenuo), ("gaveteiro", &banco)];
    for (_, motor) in motores {
        preencher(motor, CHAVES);
    }

    println!(
        "{:10} {:>10} {:>9} {:>12} {:>12} {:>10}",
        "", "escritores", "leitores", "gravações/s", "leituras/s", "pior ms"
    );
    for (escritores, leitores) in [(1, 0), (64, 0), (0, 8), (64, 8)] {
        for (nome, motor) in motores {
            let (g, l, pior) = rodada(motor, escritores, leitores, Duration::from_secs(4));
            println!("{nome:10} {escritores:>10} {leitores:>9} {g:>12.0} {l:>12.0} {pior:>10.1}");
        }
    }

    let (vivos, disco) = banco.ocupacao()?;
    println!(
        "disco: ingênuo {} MB, gaveteiro {} MB, com {} MB que valem",
        fs::metadata(pasta.join("ingenuo.log"))?.len() >> 20,
        disco >> 20,
        vivos >> 20
    );

    let antes = Instant::now();
    preencher(&banco, 500_000);
    println!("gravar 500 mil chaves: {:.1} s", antes.elapsed().as_secs_f64());
    drop(banco);
    let antes = Instant::now();
    drop(Banco::abrir(pasta.join("banco"), 8 << 20)?);
    println!("reabrir: {:.2} s", antes.elapsed().as_secs_f64());
    Ok(())
}
```

A `Ingenuo` usa o mesmo formato, também tem índice na memória e só confirma depois do `sync_data`. A diferença está em **uma linha**: um `Mutex` em volta de tudo. Repare que `seek` e `read` obrigam a isso, pois dividem a posição do arquivo.

```bash
cargo run --release --bin medir -- .
```

Sem `--release`, o Rust não otimiza, e a medição não quer dizer nada. Rode também num disco de verdade: na `/tmp` de muitos sistemas, o `sync` é de graça.

## O resultado

Rust 1.101, num computador de 16 processadores lógicos com outros programas usando o disco. Primeira de duas rodadas:

```text
           escritores  leitores  gravações/s   leituras/s    pior ms
ingênuo             1         0         2058            0        0.0
gaveteiro           1         0         2080            0        0.0
ingênuo            64         0         1591            0        0.0
gaveteiro          64         0        52235            0        0.0
ingênuo             0         8            0       646062        6.9
gaveteiro           0         8            0      9822372        3.1
ingênuo            64         8         2291           52     2264.4
gaveteiro          64         8        30569      9080106        6.2
disco: ingênuo 7 MB, gaveteiro 3 MB, com 2 MB que valem
gravar 500 mil chaves: 11.6 s
reabrir: 0.16 s
```

Na segunda, com 64 escritores: 1.866 contra 45.350 gravações por segundo. A pior leitura foi de 4.007 contra 22 milésimos.

## Ler os números

**Um escritor: empate.** Cada gravação espera o disco, e não há com quem dividir a viagem. Nenhuma linha de Rust muda isso.

**Sessenta e quatro escritores: de 24 a 33 vezes.** O disco continua fazendo umas duas mil idas por segundo. A diferença é quantas gravações vão em cada uma.

**Oito leitores: de 15 a 18 vezes.** Os valores são pequenos e já estavam na memória do sistema. Sobra o custo de coordenar as threads, e a ingênua as coloca em fila.

**Leitores e escritores juntos** é a linha que importa. A ingênua fez **52 leituras por segundo**, e uma delas esperou mais de dois segundos. O `Mutex` fica fechado durante a ida ao disco, e quem só queria ler entra na mesma fila.

**O disco.** A ingênua guarda todas as versões de cada chave e só cresce. O gaveteiro gravou muito mais, e ocupou menos.

## O que não melhorou

| Limite | Por quê |
| --- | --- |
| Uma gravação sozinha | O disco leva perto de meio milésimo, sempre |
| Memória | Cerca de 120 bytes por chave, usada ou não |
| Abrir o banco | Relê todos os arquivos: 0,16 s com 105 MB, e cresce junto com os dados |

> [!nao] Confiar só na média
>
> A média das leituras da ingênua, na última situação, seria “uns 150 milésimos”. Ninguém sente a média. Uma pessoa sentiu **quatro segundos**. Por isso medimos também a pior espera.

> [!atencao] Leitura do disco de verdade
>
> Com 2 MB de dados, o Linux guarda tudo na memória, e `read_at` nem toca no disco. Num banco maior que a memória, cada leitura custaria perto de um décimo de milésimo num SSD. A vantagem de ler sem trava continua, e os milhões por segundo, não.
