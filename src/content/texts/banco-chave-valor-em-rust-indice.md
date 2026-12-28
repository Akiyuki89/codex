> [!definicao]
>
> O **índice** é um mapa na memória: da chave para o lugar no disco. O **escrivão** é a única thread que escreve. Quem quer gravar deixa o pedido com ele e espera o aviso.

> [!analogia] A foto da formatura
>
> O fotógrafo não tira uma foto de cada aluno que chega. Ele espera juntar, grita “olha o passarinho” e, num **clique só**, todos os que estavam ali saem na foto. Quem chegou durante o clique entra na próxima. O clique é a ida ao disco.

```animacao
foto-da-formatura-rust
```

## O banco

```rust src/banco.rs
use std::collections::HashMap;
use std::fs::{self, File};
use std::io::{self, Error, ErrorKind, Write};
use std::os::unix::fs::FileExt;
use std::path::{Path, PathBuf};
use std::sync::mpsc::{self, Receiver, SyncSender};
use std::sync::{Arc, Mutex, RwLock};
use std::thread::{self, JoinHandle};

use crate::compactar;
use crate::motor::Motor;
use crate::registro::{self, MAIOR_CHAVE, MAIOR_VALOR, Registro};
use crate::segmento::{self, Segmento};

/// Onde está o valor mais novo de uma chave.
#[derive(Clone)]
pub(crate) struct Local {
    pub segmento: Arc<Segmento>,
    pub posicao: u64,
    pub tamanho: u32,
}

#[derive(Default)]
pub(crate) struct Indice {
    pub chaves: HashMap<Box<[u8]>, Local>,
    pub vivos: u64, // bytes dos registros que ainda valem
}

impl Indice {
    /// Aponta a chave para outro lugar, ou a esquece. Diz se ela existia.
    pub fn trocar(&mut self, chave: &[u8], local: Option<Local>) -> bool {
        self.vivos += local.as_ref().map_or(0, |l| u64::from(l.tamanho));
        let antes = match local {
            Some(local) => match self.chaves.get_mut(chave) {
                Some(atual) => Some(std::mem::replace(atual, local)),
                None => self.chaves.insert(chave.into(), local),
            },
            None => self.chaves.remove(chave),
        };
        self.vivos -= antes.as_ref().map_or(0, |l| u64::from(l.tamanho));
        antes.is_some()
    }
}

pub(crate) struct Interno {
    pub pasta: PathBuf,
    pub indice: RwLock<Indice>,
    pub fechados: Mutex<Vec<Arc<Segmento>>>, // do mais velho para o mais novo
}

struct Pedido {
    chave: Vec<u8>,
    valor: Option<Vec<u8>>,
    pronto: SyncSender<io::Result<bool>>,
}

pub struct Banco {
    interno: Arc<Interno>,
    fila: Option<SyncSender<Pedido>>,
    ajudantes: Vec<JoinHandle<()>>,
    _tranca: File, // enquanto existir, nenhum outro processo abre esta pasta
}

impl Banco {
    pub fn abrir(pasta: impl AsRef<Path>, por_segmento: u64) -> io::Result<Self> {
        let pasta = pasta.as_ref().to_path_buf();
        fs::create_dir_all(&pasta)?;
        let tranca = File::create(pasta.join("tranca"))?;
        tranca
            .try_lock()
            .map_err(|_| Error::new(ErrorKind::WouldBlock, "o banco já está aberto"))?;

        let fechados = segmento::abrir_todos(&pasta)?;
        let mut indice = Indice::default();
        for (i, segmento) in fechados.iter().enumerate() {
            let bom = segmento.percorrer(|posicao, bytes, registro| {
                let local = registro.valor.is_some().then(|| Local {
                    segmento: segmento.clone(),
                    posicao,
                    tamanho: bytes.len() as u32,
                });
                indice.trocar(registro.chave, local);
                Ok(())
            })?;
            if bom < segmento.arquivo.metadata()?.len() {
                // Só a última gravação pode ter ficado pela metade.
                let aviso = format!("segmento {} estragado no byte {bom}", segmento.numero);
                if segmento.base || i + 1 < fechados.len() {
                    return Err(Error::new(ErrorKind::InvalidData, aviso));
                }
                eprintln!("{aviso}: cortando o que ficou pela metade");
                segmento.arquivo.set_len(bom)?;
                segmento.arquivo.sync_all()?;
            }
        }

        let numero = fechados.last().map_or(1, |s| s.numero + 1);
        let ativo = Segmento::criar(&pasta, numero, "seg")?;
        let interno = Arc::new(Interno {
            pasta,
            indice: RwLock::new(indice),
            fechados: Mutex::new(fechados),
        });
        let (fila, pedidos) = mpsc::sync_channel(1024);
        let (avisar, avisos) = mpsc::sync_channel(1);
        let (a, b) = (interno.clone(), interno.clone());
        let ajudantes = vec![
            thread::spawn(move || escrivao(&a, ativo, por_segmento, &pedidos, &avisar)),
            thread::spawn(move || compactar::zelador(&b, &avisos)),
        ];
        Ok(Self { interno, fila: Some(fila), ajudantes, _tranca: tranca })
    }

    fn mandar(&self, chave: &[u8], valor: Option<&[u8]>) -> io::Result<bool> {
        if chave.len() > MAIOR_CHAVE || valor.is_some_and(|v| v.len() > MAIOR_VALOR) {
            return Err(Error::new(ErrorKind::InvalidInput, "chave ou valor grande demais"));
        }
        let (pronto, resposta) = mpsc::sync_channel(1);
        let pedido = Pedido { chave: chave.into(), valor: valor.map(Into::into), pronto };
        let parado = || Error::other("o banco parou de gravar");
        self.fila.as_ref().unwrap().send(pedido).map_err(|_| parado())?;
        resposta.recv().map_err(|_| parado())?
    }

    /// Bytes que ainda valem e bytes ocupados no disco.
    pub fn ocupacao(&self) -> io::Result<(u64, u64)> {
        let mut disco = 0;
        for item in fs::read_dir(&self.interno.pasta)? {
            disco += item?.metadata()?.len();
        }
        Ok((self.interno.indice.read().unwrap().vivos, disco))
    }
}

impl Motor for Banco {
    fn obter(&self, chave: &[u8]) -> io::Result<Option<Vec<u8>>> {
        let local = self.interno.indice.read().unwrap().chaves.get(chave).cloned();
        let Some(local) = local else { return Ok(None) };
        let mut bytes = vec![0; local.tamanho as usize];
        local.segmento.arquivo.read_exact_at(&mut bytes, local.posicao)?;
        let Some(Registro { valor: Some(valor), .. }) = registro::ler(&bytes) else {
            return Err(Error::new(ErrorKind::InvalidData, "registro estragado no disco"));
        };
        let inicio = bytes.len() - valor.len();
        Ok(Some(bytes.split_off(inicio)))
    }

    fn gravar(&self, chave: &[u8], valor: &[u8]) -> io::Result<()> {
        self.mandar(chave, Some(valor)).map(|_| ())
    }

    fn apagar(&self, chave: &[u8]) -> io::Result<bool> {
        self.mandar(chave, None)
    }
}

impl Drop for Banco {
    fn drop(&mut self) {
        drop(self.fila.take()); // sem fila, o escrivão termina, e o zelador vai atrás
        for ajudante in self.ajudantes.drain(..) {
            let _ = ajudante.join();
        }
    }
}

/// A única thread que grava. Junta os pedidos que esperavam numa ida só ao disco.
fn escrivao(
    interno: &Interno,
    mut ativo: Arc<Segmento>,
    por_segmento: u64,
    pedidos: &Receiver<Pedido>,
    avisar: &SyncSender<()>,
) {
    let (mut fim, mut bytes) = (0, Vec::new());
    while let Ok(primeiro) = pedidos.recv() {
        let turma: Vec<Pedido> =
            std::iter::once(primeiro).chain(pedidos.try_iter().take(1023)).collect();
        bytes.clear();
        let tamanhos: Vec<usize> = turma
            .iter()
            .map(|p| {
                let registro = Registro { chave: &p.chave, valor: p.valor.as_deref() };
                registro::escrever(&mut bytes, &registro)
            })
            .collect();

        let gravou = (&ativo.arquivo).write_all(&bytes).and_then(|()| ativo.arquivo.sync_data());
        if let Err(erro) = gravou {
            // Não dá para saber o que chegou ao disco. Parar é a única resposta honesta.
            eprintln!("o banco parou de gravar: {erro}");
            return;
        }

        let mut indice = interno.indice.write().unwrap();
        let mut respostas = Vec::with_capacity(turma.len());
        for (pedido, tamanho) in turma.iter().zip(tamanhos) {
            let local = pedido.valor.is_some().then(|| Local {
                segmento: ativo.clone(),
                posicao: fim,
                tamanho: tamanho as u32,
            });
            respostas.push(indice.trocar(&pedido.chave, local));
            fim += tamanho as u64;
        }
        drop(indice);
        for (pedido, existia) in turma.into_iter().zip(respostas) {
            let _ = pedido.pronto.send(Ok(existia));
        }

        if fim >= por_segmento {
            match Segmento::criar(&interno.pasta, ativo.numero + 1, "seg") {
                Ok(novo) => {
                    interno.fechados.lock().unwrap().push(std::mem::replace(&mut ativo, novo));
                    fim = 0;
                    let _ = avisar.try_send(()); // se o zelador já foi avisado, basta
                }
                Err(erro) => return eprintln!("o banco parou de gravar: {erro}"),
            }
        }
    }
}
```

É o maior arquivo do projeto. Leia em quatro pedaços.

## 1. Abrir

`Banco::abrir` visita os segmentos do mais velho para o mais novo. Cada registro **troca** o lugar da chave no índice, e no fim sobra o mais recente.

Se a visita parou antes do fim do arquivo, há duas histórias possíveis:

| Onde está o estrago | O que aconteceu | O que fazemos |
| --- | --- | --- |
| No último segmento | Queda no meio da última gravação | Cortar ali e seguir |
| Em qualquer outro | Disco com defeito ou arquivo mexido | Recusar e dizer onde |

O arquivo `tranca` impede que dois processos abram a mesma pasta. Dois escrivães no mesmo arquivo destruiriam tudo. Quando o processo morre, o sistema solta a tranca sozinho.

## 2. Gravar

`mandar` põe o pedido na fila e dorme até a resposta. A fila é um `sync_channel(1024)`: se encher, quem chega **espera**, e a memória não cresce sem limite.

O `escrivao` pega o primeiro pedido e, com `try_iter`, todos os que já estavam lá. Um `write_all`, um `sync_data`, e depois os avisos. Com um cliente, cada gravação tem a sua ida ao disco. Com sessenta e quatro, uma ida serve a dezenas.

A ordem das três ações é o que segura a promessa:

**Nunca troque esta ordem**

```fluxo
Gravar e esperar o disco
Atualizar o índice
Avisar quem pediu
```

Se o índice viesse antes do disco, alguém poderia **ler** um valor que ainda pode sumir.

## 3. Ler

`obter` segura a trava só enquanto copia o `Local`: três campos. Depois solta e vai ao disco. Uma leitura lenta não atrapalha ninguém.

E se a limpeza apagar o arquivo nesse intervalo? O `Local` carrega um `Arc<Segmento>`. Enquanto alguém o tiver na mão, **o arquivo continua aberto**, e o Linux só devolve o espaço quando o último soltar. O compilador garante que ninguém usa um arquivo fechado.

## 4. Fechar

`Drop` solta a ponta da fila. O escrivão percebe que ninguém mais vai mandar, termina e solta o canal do zelador, que termina também. Não há sinal nem variável de “pare”: a saída é consequência de **quem é dono do quê**.

> [!nao] Guardar os valores no índice
>
> Com os valores na memória, a leitura não iria ao disco. E o banco caberia só enquanto coubesse na memória. Guardando o endereço, 500 mil chaves ocuparam 61 MB, com 105 MB de dados no disco. Com valores de 10 KB, o índice teria **o mesmo tamanho**.

> [!atencao] Quando o disco diz não
>
> Se `sync_data` falha, não dá para saber o que chegou ao disco. Tentar de novo pode responder “tudo certo” sobre dados que o sistema já jogou fora. O escrivão termina, as gravações passam a dar erro, e as leituras continuam. Reabrir o banco relê o que existe de fato.
