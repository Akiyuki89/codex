> [!definicao]
>
> Testar um banco é tentar **perder um dado**. Cada teste aqui procura um jeito de fazer isso e falha se conseguir.

> [!analogia] A corda do alpinista
>
> O fabricante não testa só o meio da corda. Ela pode romper em **qualquer ponto**, então a máquina puxa de metro em metro. Depois vem o teste estranho: puxões sorteados, em ordem sorteada, até achar a sequência que ninguém imaginou.

```animacao
corda-do-alpinista-rust
```

## Cortar em todos os lugares

```rust tests/queda.rs
use std::collections::HashMap;
use std::fs;
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;

use gaveteiro::banco::Banco;
use gaveteiro::motor::Motor;
use proptest::prelude::*;

const GRANDE: u64 = 64 << 20;

/// Corta o arquivo em todos os lugares possíveis. Em cada corte, o banco tem de
/// abrir com um começo da história: nunca com meio valor, nunca com um buraco.
#[test]
fn a_queda_em_qualquer_byte_deixa_um_comeco_da_historia() {
    let pasta = tempfile::tempdir().unwrap();
    let banco = Banco::abrir(&pasta, GRANDE).unwrap();
    for n in 0..5 {
        banco.gravar(b"contador", format!("valor-{n}").as_bytes()).unwrap();
    }
    assert!(banco.apagar(b"contador").unwrap());
    drop(banco);
    let inteiro = fs::read(pasta.path().join("000000000001.seg")).unwrap();

    let mut vistos = Vec::new();
    for corte in 0..=inteiro.len() {
        let outra = tempfile::tempdir().unwrap();
        fs::write(outra.path().join("000000000001.seg"), &inteiro[..corte]).unwrap();
        let valor = Banco::abrir(&outra, GRANDE).unwrap().obter(b"contador").unwrap();
        let texto = valor.map(|v| String::from_utf8(v).unwrap());
        if vistos.last() != Some(&texto) {
            vistos.push(texto);
        }
    }
    let mut esperado = vec![None];
    esperado.extend((0..5).map(|n| Some(format!("valor-{n}"))));
    esperado.push(None);
    assert_eq!(vistos, esperado);
}

#[test]
fn estrago_no_meio_nao_passa_despercebido() {
    let pasta = tempfile::tempdir().unwrap();
    for _ in 0..2 {
        Banco::abrir(&pasta, GRANDE).unwrap().gravar(b"cor", b"azul").unwrap();
    }
    let primeiro = pasta.path().join("000000000001.seg");
    let mut bytes = fs::read(&primeiro).unwrap();
    bytes[13] ^= 1;
    fs::write(&primeiro, bytes).unwrap();
    let erro = Banco::abrir(&pasta, GRANDE).err().unwrap();
    assert!(erro.to_string().contains("estragado"), "{erro}");
}

#[test]
fn a_mesma_pasta_nao_abre_duas_vezes() {
    let pasta = tempfile::tempdir().unwrap();
    let _aberto = Banco::abrir(&pasta, GRANDE).unwrap();
    assert!(Banco::abrir(&pasta, GRANDE).is_err());
}

#[test]
fn a_limpeza_acontece_com_leitores_e_nao_muda_nenhuma_resposta() {
    let pasta = tempfile::tempdir().unwrap();
    let banco = Banco::abrir(&pasta, 32 << 10).unwrap();
    banco.gravar(b"parada", b"nunca muda").unwrap();
    let acabou = AtomicBool::new(false);
    thread::scope(|s| {
        s.spawn(|| {
            while !acabou.load(Ordering::Relaxed) {
                assert_eq!(banco.obter(b"parada").unwrap().unwrap(), b"nunca muda");
            }
        });
        s.spawn(|| {
            for n in 0..4000_u32 {
                banco.gravar(&[(n % 50) as u8], &[n as u8; 200]).unwrap();
            }
            acabou.store(true, Ordering::Relaxed);
        });
    });
    let conferir = |banco: &Banco| {
        for n in 3950..4000_u32 {
            assert_eq!(banco.obter(&[(n % 50) as u8]).unwrap().unwrap(), [n as u8; 200]);
        }
    };
    conferir(&banco);
    drop(banco);
    let banco = Banco::abrir(&pasta, 32 << 10).unwrap();
    conferir(&banco);
    let (vivos, disco) = banco.ocupacao().unwrap();
    assert!(vivos < 12 << 10 && disco < 200 << 10, "vivos {vivos}, disco {disco}");
}

#[derive(Debug, Clone)]
enum Passo {
    Gravar(u8, Vec<u8>),
    Apagar(u8),
    Reabrir,
}

fn passo() -> impl Strategy<Value = Passo> {
    prop_oneof![
        8 => (0..6_u8, prop::collection::vec(any::<u8>(), 0..80)).prop_map(|(c, v)| Passo::Gravar(c, v)),
        3 => (0..6_u8).prop_map(Passo::Apagar),
        1 => Just(Passo::Reabrir),
    ]
}

proptest! {
    #![proptest_config(ProptestConfig::with_cases(64))]

    /// Qualquer sequência de passos dá o mesmo resultado que um HashMap.
    #[test]
    fn o_banco_se_comporta_como_um_mapa(passos in prop::collection::vec(passo(), 1..120)) {
        let pasta = tempfile::tempdir().unwrap();
        let (mut banco, mut mapa) = (Banco::abrir(&pasta, 512).unwrap(), HashMap::new());
        for p in passos {
            match p {
                Passo::Gravar(c, v) => {
                    banco.gravar(&[c], &v).unwrap();
                    mapa.insert(c, v);
                }
                Passo::Apagar(c) => prop_assert_eq!(banco.apagar(&[c]).unwrap(), mapa.remove(&c).is_some()),
                Passo::Reabrir => {
                    drop(banco);
                    banco = Banco::abrir(&pasta, 512).unwrap();
                }
            }
            for c in 0..6 {
                prop_assert_eq!(banco.obter(&[c]).unwrap(), mapa.get(&c).cloned());
            }
        }
    }
}
```

O primeiro teste é o mais valioso. Ele grava cinco valores e uma remoção, e abre o banco com o arquivo cortado em **cada byte possível**. A lista `vistos` tem de ser exatamente: nada, `valor-0`, `valor-1`… até a chave apagada. Um meio valor, um buraco ou uma ordem trocada aparecem na hora.

## O modelo

O último teste não diz **qual** é a resposta certa. Ele diz **quem sabe**: um `HashMap`. O `proptest` sorteia até 120 passos entre gravar, apagar e reabrir, e os dois têm de concordar em todos.

Os segmentos têm só 512 bytes de propósito. Assim os arquivos fecham o tempo todo, e a limpeza roda no meio da sequência. Quando algo falha, o `proptest` encolhe a sequência até sobrar o mínimo que mostra o defeito.

## Matar com gente dentro

```rust tests/rede.rs
use std::io::{BufRead, BufReader, Read, Write};
use std::net::TcpStream;
use std::path::Path;
use std::process::{Child, Command, Stdio};
use std::thread;
use std::time::Duration;

fn ligar(pasta: &Path) -> (Child, String) {
    let mut filho = Command::new(env!("CARGO_BIN_EXE_gaveteiro"))
        .args([pasta.to_str().unwrap(), "127.0.0.1:0"])
        .stdout(Stdio::piped())
        .spawn()
        .unwrap();
    let mut linha = String::new();
    BufReader::new(filho.stdout.take().unwrap()).read_line(&mut linha).unwrap();
    let endereco = linha.split([' ', ',']).nth(3).unwrap().to_string();
    (filho, endereco)
}

/// Manda um comando e devolve a primeira linha da resposta. Com o servidor morto, dá erro.
fn pedir(conexao: &mut BufReader<TcpStream>, partes: &[&str]) -> std::io::Result<String> {
    let mut pedido = format!("*{}\r\n", partes.len());
    for p in partes {
        pedido += &format!("${}\r\n{p}\r\n", p.len());
    }
    conexao.get_mut().write_all(pedido.as_bytes())?;
    let mut linha = String::new();
    match conexao.read_line(&mut linha)? {
        0 => Err(std::io::ErrorKind::UnexpectedEof.into()),
        _ => Ok(linha.trim_end().to_string()),
    }
}

#[test]
fn matar_o_processo_nao_perde_nada_do_que_foi_confirmado() {
    let pasta = tempfile::tempdir().unwrap();
    let (mut servidor, endereco) = ligar(pasta.path());
    let clientes: Vec<_> = (0..16)
        .map(|quem| {
            let mut conexao = BufReader::new(TcpStream::connect(&endereco).unwrap());
            thread::spawn(move || {
                let mut confirmadas = 0;
                while let Ok(r) =
                    pedir(&mut conexao, &["SET", &format!("{quem}:{confirmadas}"), "ok"])
                {
                    assert_eq!(r, "+OK");
                    confirmadas += 1;
                }
                confirmadas
            })
        })
        .collect();
    thread::sleep(Duration::from_millis(500));
    servidor.kill().unwrap(); // SIGKILL, com os dezesseis no meio do envio
    servidor.wait().unwrap();
    let contas: Vec<i32> = clientes.into_iter().map(|c| c.join().unwrap()).collect();

    let (mut servidor, endereco) = ligar(pasta.path());
    let mut conexao = BufReader::new(TcpStream::connect(&endereco).unwrap());
    for (quem, confirmadas) in contas.iter().enumerate() {
        for n in 0..*confirmadas {
            let resposta = pedir(&mut conexao, &["DEL", &format!("{quem}:{n}")]).unwrap();
            assert_eq!(resposta, ":1", "sumiu {quem}:{n}");
        }
    }
    println!("{} confirmadas, todas de volta", contas.iter().sum::<i32>());
    servidor.kill().unwrap();
    servidor.wait().unwrap();
}

#[test]
fn pedido_torto_derruba_so_a_propria_conversa() {
    let pasta = tempfile::tempdir().unwrap();
    let (mut servidor, endereco) = ligar(pasta.path());
    let mut boa = BufReader::new(TcpStream::connect(&endereco).unwrap());
    for torto in ["*1\r\n$99999999999\r\n", "GET /  HTTP/1.1\r\n\r\n", "*-5\r\n"] {
        let mut ruim = TcpStream::connect(&endereco).unwrap();
        ruim.write_all(torto.as_bytes()).unwrap();
        // O servidor encerra a conversa: com fim normal ou com a conexão reiniciada.
        assert!(matches!(ruim.read(&mut [0; 16]), Ok(0) | Err(_)));
        assert_eq!(pedir(&mut boa, &["PING"]).unwrap(), "+PONG");
    }
    servidor.kill().unwrap();
    servidor.wait().unwrap();
}
```

O `Child::kill` manda `SIGKILL`: o programa não tem chance de se despedir. Depois, cada chave confirmada é pedida de volta ao banco reaberto.

```bash
cargo test
```

```text
test registro::testes::qualquer_bit_trocado_e_percebido ... ok
test registro::testes::valor_vazio_nao_e_chave_apagada ... ok
test a_mesma_pasta_nao_abre_duas_vezes ... ok
test estrago_no_meio_nao_passa_despercebido ... ok
test a_queda_em_qualquer_byte_deixa_um_comeco_da_historia ... ok
test a_limpeza_acontece_com_leitores_e_nao_muda_nenhuma_resposta ... ok
test o_banco_se_comporta_como_um_mapa ... ok
test pedido_torto_derruba_so_a_propria_conversa ... ok
test matar_o_processo_nao_perde_nada_do_que_foi_confirmado ... ok
```

## A entrega

```bash
cargo clippy --all-targets -- -D warnings
cargo build --release
./target/release/gaveteiro /var/lib/gaveteiro 127.0.0.1:6380
```

Sai um arquivo de 0,8 MB. Para levá-lo num contêiner enxuto, siga [Docker mínimo para Rust](/conceitos/docker-minimo-para-rust), com a pasta de dados num **volume**. Não montamos essa imagem aqui.

## Antes de guardar algo importante

- [ ] Pasta de dados em disco local. Pasta de rede pode não cumprir o `sync`
- [ ] Cópia de segurança feita **e restaurada** ao menos uma vez
- [ ] Alerta para “o banco parou de gravar” na saída de erros
- [ ] Alerta de espaço: a limpeza precisa de lugar para a cópia
- [ ] Memória calculada pelo número de chaves
- [ ] Porta fechada para fora da máquina

## Para ir além

1. **Abrir depressa.** Grave, ao lado de cada base, um arquivo só com as chaves e os lugares. Meça a abertura com um milhão de chaves.
2. **Prazo de validade.** Aceite `SET chave valor EX 60` e faça a limpeza jogar fora o que venceu.
3. **Uma cópia em outra máquina.** Um segundo servidor pede o fim do diário e aplica os mesmos registros.

> [!atencao] O que ficou de fora
>
> Não há transação com várias chaves, busca por faixa (“de `a` até `f`”) nem cópia em outra máquina. A falta de energia de verdade também não foi testada: matar o processo prova o programa, e o que segura a energia é o `sync_data`, junto com um disco honesto.
