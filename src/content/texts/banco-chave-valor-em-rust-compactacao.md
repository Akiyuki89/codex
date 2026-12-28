> [!definicao]
>
> **Compactar** é copiar para um arquivo novo só os registros que ainda valem e depois apagar os velhos. É o preço de nunca corrigir no lugar.

> [!analogia] Passar o caderno a limpo
>
> O caderno de receitas está cheio de versões riscadas. Você pega um caderno novo e copia **só a última versão** de cada receita. Enquanto copia, o velho continua na cozinha, em uso. Só quando o novo está completo é que você troca a capa e joga o velho fora.

```animacao
caderno-a-limpo-rust
```

## O zelador

```rust src/compactar.rs
use std::fs::{self, File};
use std::io::{self, Write};
use std::sync::Arc;
use std::sync::mpsc::Receiver;

use crate::banco::{Interno, Local};
use crate::segmento::{self, Segmento};

const BLOCO: usize = 1 << 20;

/// Espera um segmento fechar e limpa se mais da metade do disco for lixo.
pub(crate) fn zelador(interno: &Interno, avisos: &Receiver<()>) {
    while avisos.recv().is_ok() {
        let ocupados: u64 = {
            let fechados = interno.fechados.lock().unwrap();
            fechados.iter().filter_map(|s| s.arquivo.metadata().ok()).map(|m| m.len()).sum()
        };
        if ocupados < 2 * interno.indice.read().unwrap().vivos {
            continue;
        }
        if let Err(erro) = compactar(interno) {
            // O índice pode apontar para o arquivo novo. Reabrir o banco resolve tudo.
            return eprintln!("a limpeza parou até o próximo início: {erro}");
        }
    }
}

fn compactar(interno: &Interno) -> io::Result<()> {
    let velhos = interno.fechados.lock().unwrap().clone();
    let ultimo = velhos.last().expect("o aviso só vem com segmento fechado").numero;
    let novo = Segmento::criar(&interno.pasta, ultimo, "tmp")?;

    let (mut fim, mut bloco, mut mudancas) = (0, Vec::with_capacity(2 * BLOCO), Vec::new());
    for velho in &velhos {
        let lido = velho.percorrer(|posicao, bytes, registro| {
            let vale = {
                let indice = interno.indice.read().unwrap();
                indice.chaves.get(registro.chave).is_some_and(|l| l.aponta(velho, posicao))
            };
            if vale {
                mudancas.push((registro.chave.to_vec(), velho.clone(), posicao, bloco.len()));
                bloco.extend_from_slice(bytes);
            }
            if bloco.len() >= BLOCO {
                fim = despejar(interno, &novo, fim, &mut bloco, &mut mudancas)?;
            }
            Ok(())
        })?;
        if lido < velho.arquivo.metadata()?.len() {
            // Seguir em frente apagaria o arquivo com tudo o que vem depois do estrago.
            return Err(io::Error::other(format!("segmento {} estragado", velho.numero)));
        }
    }
    despejar(interno, &novo, fim, &mut bloco, &mut mudancas)?;

    // A troca de nome é o instante em que a base passa a valer.
    novo.arquivo.sync_all()?;
    let nome = |tipo| segmento::caminho(&interno.pasta, ultimo, tipo);
    fs::rename(nome("tmp"), nome("base"))?;
    File::open(&interno.pasta)?.sync_all()?;
    interno.fechados.lock().unwrap().splice(..velhos.len(), [novo]);
    segmento::arrumar(&interno.pasta)?; // quem ainda lê um arquivo velho termina de ler
    Ok(())
}

type Mudanca = (Vec<u8>, Arc<Segmento>, u64, usize);

/// Grava o bloco e só depois aponta as chaves para ele.
fn despejar(
    interno: &Interno,
    novo: &Arc<Segmento>,
    fim: u64,
    bloco: &mut Vec<u8>,
    mudancas: &mut Vec<Mudanca>,
) -> io::Result<u64> {
    (&novo.arquivo).write_all(bloco)?;
    let mut indice = interno.indice.write().unwrap();
    for (chave, velho, posicao, no_bloco) in mudancas.drain(..) {
        // Se alguém gravou por cima enquanto copiávamos, o valor novo fica.
        if let Some(local) = indice.chaves.get_mut(&chave[..])
            && local.aponta(&velho, posicao)
        {
            *local = Local { segmento: novo.clone(), posicao: fim + no_bloco as u64, ..*local };
        }
    }
    let gravados = bloco.len() as u64;
    bloco.clear();
    Ok(fim + gravados)
}

impl Local {
    fn aponta(&self, segmento: &Arc<Segmento>, posicao: u64) -> bool {
        Arc::ptr_eq(&self.segmento, segmento) && self.posicao == posicao
    }
}
```

Quando um segmento fecha, o escrivão avisa. O zelador compara o tamanho dos arquivos com o que ainda vale e só trabalha se **mais da metade for lixo**. Limpar cedo demais gastaria disco copiando dados bons.

## O que ainda vale

A pergunta para cada registro velho é curta: o índice aponta **para este lugar aqui**?

| No arquivo | O índice aponta para | Então |
| --- | --- | --- |
| `cor = azul`, byte 0 | Outro arquivo | Lixo: há um valor mais novo |
| `cor = verde`, byte 900 | Byte 900 deste arquivo | Copia |
| `cor` apagada | Nada | Lixo, e a lápide também |

A lápide pode sumir porque a base resume **todos** os arquivos anteriores. Não sobra nenhum arquivo velho em que a chave ainda pareça viva. Se a limpeza juntasse só alguns arquivos do meio, jogar a lápide fora faria a chave **ressuscitar** na abertura seguinte.

## Mudar de endereço com gente em casa

**Um bloco de cada vez**

```fluxo
Copiar cerca de 1 MB de registros bons
Gravar o bloco no arquivo novo
Fechar a trava do índice
Para cada chave copiada, ver se ela ainda está no lugar velho
Se está, apontar para o novo
Soltar a trava
```

A segunda conferência é indispensável. Entre a cópia e a troca, um cliente pode ter gravado `cor = roxo`. Sem conferir de novo, a limpeza apontaria `cor` de volta para `verde`, e a gravação confirmada sumiria.

## O instante da troca

Até aqui, o arquivo se chama `.tmp`. O `rename` para `.base` é **atômico**: numa queda, o nome é o antigo ou o novo, nunca algo no meio.

| A queda veio | O que há no disco | Ao abrir |
| --- | --- | --- |
| Antes do `rename` | Todos os velhos e um `.tmp` | Apaga o `.tmp`, e nada mudou |
| Depois do `rename` | A base e alguns velhos | Apaga os velhos, e a base vale |

Não existe um terceiro caso. Todo o resto do código pode ser interrompido em qualquer linha.

> [!nao] Apagar o velho e depois copiar
>
> Parece bobo escrito assim, mas é o que faz um `File::create` no arquivo que você está lendo: ele **esvazia** o arquivo antes da primeira linha nova. Escreva ao lado, sincronize e só então troque o nome.

> [!atencao] A limpeza que falha para de vez
>
> Se o disco encher no meio, o índice já pode apontar para o `.tmp`. Isso funciona enquanto o processo viver, porque o arquivo está aberto. Uma segunda tentativa, porém, julgaria que os originais são lixo. Por isso o zelador desiste até o próximo início, quando tudo é relido dos arquivos velhos.
