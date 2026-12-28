> [!definicao]
>
> Um **segmento** é um arquivo que só recebe registros no fim. Nada é corrigido no meio. O valor novo de uma chave vai para o fim, e o antigo vira lixo no lugar onde estava.

> [!analogia] O colar de contas
>
> Para o colar não se desfazer, o artesão dá **um nó depois de cada conta**. Se o fio arrebenta enquanto ele enfia a décima, as nove primeiras continuam presas. Só cai a que estava sem nó. A conferência de cada registro é o nó.

```animacao
colar-de-contas-rust
```

## Por que não corrigir no lugar

Trocar `azul` por `verde-água` no meio do arquivo tem dois problemas. O valor novo é maior e empurra o resto. E, se a energia cair no meio da troca, some o valor novo **e o antigo**.

Escrevendo no fim, o antigo fica intacto até o novo estar inteiro. E o disco trabalha em sequência, que é onde ele é mais rápido.

## O código

```rust src/segmento.rs
//! Arquivos que só crescem. `N.seg` recebe gravações, e `N.base` resume tudo até o número N.

use std::fs::{self, File, OpenOptions};
use std::io::{self, BufReader, Read};
use std::os::unix::fs::FileExt;
use std::path::{Path, PathBuf};
use std::sync::Arc;

use crate::registro::{self, CABECALHO, Registro};

pub struct Segmento {
    pub numero: u64,
    pub base: bool,
    pub arquivo: File,
}

pub fn caminho(pasta: &Path, numero: u64, tipo: &str) -> PathBuf {
    pasta.join(format!("{numero:012}.{tipo}"))
}

impl Segmento {
    pub fn criar(pasta: &Path, numero: u64, tipo: &str) -> io::Result<Arc<Self>> {
        let caminho = caminho(pasta, numero, tipo);
        let arquivo = OpenOptions::new().read(true).append(true).create_new(true).open(caminho)?;
        File::open(pasta)?.sync_all()?; // o nome do arquivo mora na pasta
        Ok(Arc::new(Self { numero, base: tipo != "seg", arquivo }))
    }

    /// Visita cada registro inteiro e devolve até onde o arquivo está bom.
    pub fn percorrer(
        &self,
        mut visitar: impl FnMut(u64, &[u8], Registro) -> io::Result<()>,
    ) -> io::Result<u64> {
        let mut leitor = BufReader::with_capacity(1 << 20, DoComeco(&self.arquivo, 0));
        let (mut posicao, mut bytes) = (0, Vec::new());
        loop {
            bytes.resize(CABECALHO, 0);
            if !encher(&mut leitor, &mut bytes)? {
                return Ok(posicao);
            }
            let Some(corpo) = registro::tamanho_do_corpo(bytes.first_chunk().unwrap()) else {
                return Ok(posicao);
            };
            bytes.resize(CABECALHO + corpo, 0);
            if !encher(&mut leitor, &mut bytes[CABECALHO..])? {
                return Ok(posicao);
            }
            let Some(registro) = registro::ler(&bytes) else { return Ok(posicao) };
            visitar(posicao, &bytes, registro)?;
            posicao += bytes.len() as u64;
        }
    }
}

/// Lê em sequência sem mexer na posição do arquivo, que outras threads também usam.
struct DoComeco<'a>(&'a File, u64);

impl Read for DoComeco<'_> {
    fn read(&mut self, destino: &mut [u8]) -> io::Result<usize> {
        let lidos = self.0.read_at(destino, self.1)?;
        self.1 += lidos as u64;
        Ok(lidos)
    }
}

/// `false` se o arquivo acabou antes.
fn encher(leitor: &mut impl Read, destino: &mut [u8]) -> io::Result<bool> {
    match leitor.read_exact(destino) {
        Ok(()) => Ok(true),
        Err(e) if e.kind() == io::ErrorKind::UnexpectedEof => Ok(false),
        Err(e) => Err(e),
    }
}

/// Apaga o que não vale mais e devolve o resto, em ordem: a base e os segmentos depois dela.
pub fn arrumar(pasta: &Path) -> io::Result<Vec<(u64, &'static str)>> {
    let mut achados = Vec::new();
    for item in fs::read_dir(pasta)? {
        let nome = item?.file_name().into_string().unwrap_or_default();
        let Some((numero, tipo)) = nome.split_once('.') else { continue };
        let tipo = ["base", "seg", "tmp"].into_iter().find(|t| *t == tipo);
        if let (Ok(numero), Some(tipo)) = (numero.parse::<u64>(), tipo) {
            achados.push((numero, tipo));
        }
    }
    achados.sort();
    let base = achados.iter().filter(|a| a.1 == "base").map(|a| a.0).max();
    let (velhos, bons): (Vec<_>, Vec<_>) = achados.into_iter().partition(|&(numero, tipo)| {
        // A base N já contém tudo o que havia até o N. Um .tmp é uma limpeza interrompida.
        tipo == "tmp" || base.is_some_and(|b| numero < b || (numero == b && tipo == "seg"))
    });
    for (numero, tipo) in velhos {
        fs::remove_file(caminho(pasta, numero, tipo))?;
    }
    Ok(bons)
}

pub fn abrir_todos(pasta: &Path) -> io::Result<Vec<Arc<Segmento>>> {
    let abrir = |(numero, tipo)| {
        let arquivo =
            OpenOptions::new().read(true).append(true).open(caminho(pasta, numero, tipo))?;
        Ok(Arc::new(Segmento { numero, base: tipo == "base", arquivo }))
    };
    arrumar(pasta)?.into_iter().map(abrir).collect()
}
```

## A visita

`percorrer` lê registro por registro e chama a função que você entregou. Ela serve a **dois** momentos: abrir o banco e limpar o lixo.

**O que ela faz a cada volta**

```fluxo
Ler doze bytes de cabeçalho
Conferir se os tamanhos fazem sentido
Ler a chave e o valor
Refazer a conta de conferência
Bateu: entregar o registro e seguir
Não bateu ou acabou: devolver a última posição boa
```

O buffer `bytes` é o mesmo em todas as voltas. O registro entregue **aponta para dentro dele**, e o compilador não deixa a função guardar essa referência para depois. Tente trocar por um `Vec<Registro>` e veja o erro: é o empréstimo trabalhando a seu favor.

## Ler sem brigar pelo lugar

Um arquivo aberto tem uma posição, como a agulha de uma vitrola. Com `seek` e `read`, duas threads puxam a mesma agulha, e uma lê o pedaço da outra.

O `read_at` recebe a posição **junto com o pedido** e não mexe na agulha. Oito threads leem o mesmo arquivo, sem trava. É dele que sai boa parte do desempenho deste projeto.

A pequena `DoComeco` usa `read_at` para ler em sequência, e assim `percorrer` também não atrapalha ninguém.

## A faxina

| Nome | O que é | Ao abrir |
| --- | --- | --- |
| `000000000007.seg` | Gravações normais | Fica |
| `000000000007.tmp` | Uma limpeza que foi interrompida | Apaga |
| `000000000007.base` | Resumo de tudo até o 7 | Fica, e apaga os anteriores |

`arrumar` aplica essa tabela e devolve o que sobrou, em ordem. Nenhum outro arquivo guarda uma lista do que vale. A lista **é o nome dos arquivos**, então não há como ela discordar deles. O [artigo da compactação](/conceitos/banco-chave-valor-em-rust-compactacao) mostra por que isso protege contra quedas.

> [!nao] Esquecer de sincronizar a pasta
>
> `criar` chama `sync_all` **na pasta** depois de criar o arquivo. O conteúdo mora no arquivo, e o nome mora na pasta. Sem essa linha, uma queda pode deixar os dados no disco sem nome nenhum que leve a eles.

> [!atencao] Só para sistemas Unix
>
> O `read_at` vem de `std::os::unix`. No Windows existe o `seek_read`, que é parecido mas **mexe** na posição do arquivo. Para rodar lá, `DoComeco` e a leitura do banco precisariam de uma versão própria.
