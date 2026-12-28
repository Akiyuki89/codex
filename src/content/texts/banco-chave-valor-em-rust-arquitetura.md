> [!definicao]
>
> Em Rust, a **porta** é um `trait`: uma lista do que se pode pedir. Quem usa a porta conhece a lista. Quem está atrás dela escolhe como cumprir.

> [!analogia] O volante
>
> Você aprendeu a dirigir num carro e dirige qualquer outro. O volante, o freio e o acelerador são **os mesmos**, e o motor pode ser a gasolina ou elétrico. Se cada carro tivesse um jeito próprio de virar, trocar de carro seria aprender tudo de novo.

```animacao
volante-e-motor-rust
```

## A porta

```rust src/motor.rs
use std::io;

/// O que o servidor precisa de um banco. Quem grava e como é problema de quem implementa.
pub trait Motor: Send + Sync {
    fn obter(&self, chave: &[u8]) -> io::Result<Option<Vec<u8>>>;
    /// Só devolve `Ok` quando o valor sobrevive a uma queda.
    fn gravar(&self, chave: &[u8], valor: &[u8]) -> io::Result<()>;
    /// Diz se a chave existia.
    fn apagar(&self, chave: &[u8]) -> io::Result<bool>;
}
```

`Send + Sync` faz parte do contrato: diz que o motor pode ser usado por **várias threads ao mesmo tempo**. O compilador cobra isso de quem implementa. Em muitas linguagens, essa promessa seria só um comentário.

O comentário de `gravar` guarda a promessa que o compilador não consegue cobrar: `Ok` significa que sobrevive a uma queda. Os testes cobram.

Duas peças cumprem esta porta: o banco do projeto e a versão ingênua da medição. O servidor recebe um `Arc<dyn Motor>` e atende com qualquer uma.

## Quem conhece quem

**Do centro para fora**

```fluxo
registro: só bytes, não conhece ninguém
segmento conhece registro
banco e compactar conhecem segmento
motor: a porta entre o banco e o mundo
servidor conhece a porta, e não o banco
main conhece todos
```

## O centro: o formato

Este é o coração do sistema. Um registro no disco são estes bytes, em sequência:

| Conferência | Tamanho da chave | Tamanho do valor | Chave | Valor |
| --- | --- | --- | --- | --- |
| 4 bytes | 4 bytes | 4 bytes | `cor` | `azul` |

```rust src/registro.rs
//! O formato de um registro. Aqui só há bytes: nenhum arquivo, nenhuma trava.

pub const CABECALHO: usize = 12;
pub const MAIOR_CHAVE: usize = 4 << 10;
pub const MAIOR_VALOR: usize = 16 << 20;
const APAGADA: u32 = u32::MAX;

#[derive(Debug, PartialEq)]
pub struct Registro<'a> {
    pub chave: &'a [u8],
    /// `None` é a lápide: diz que a chave foi apagada.
    pub valor: Option<&'a [u8]>,
}

/// Quantos bytes vêm depois do cabeçalho, ou `None` se ele não faz sentido.
pub fn tamanho_do_corpo(cabecalho: &[u8; CABECALHO]) -> Option<usize> {
    let (chave, valor) = tamanhos(cabecalho);
    (chave <= MAIOR_CHAVE && valor.unwrap_or(0) <= MAIOR_VALOR).then(|| chave + valor.unwrap_or(0))
}

fn tamanhos(cabecalho: &[u8]) -> (usize, Option<usize>) {
    let numero = |i: usize| u32::from_le_bytes(cabecalho[i..i + 4].try_into().unwrap());
    let valor = numero(8);
    (numero(4) as usize, (valor != APAGADA).then_some(valor as usize))
}

/// Acrescenta o registro ao fim de `saida` e devolve quantos bytes ele ocupa.
pub fn escrever(saida: &mut Vec<u8>, registro: &Registro) -> usize {
    let inicio = saida.len();
    let valor = registro.valor.map_or(APAGADA, |v| v.len() as u32);
    saida.extend([0; 4]); // a conferência só é conhecida no fim
    saida.extend((registro.chave.len() as u32).to_le_bytes());
    saida.extend(valor.to_le_bytes());
    saida.extend(registro.chave);
    saida.extend(registro.valor.unwrap_or_default());
    let conferencia = crc32fast::hash(&saida[inicio + 4..]);
    saida[inicio..inicio + 4].copy_from_slice(&conferencia.to_le_bytes());
    saida.len() - inicio
}

/// Lê um registro inteiro. `None` quer dizer que ele está cortado ou estragado.
pub fn ler(bytes: &[u8]) -> Option<Registro<'_>> {
    let cabecalho: &[u8; CABECALHO] = bytes.first_chunk()?;
    let corpo = bytes.get(CABECALHO..CABECALHO + tamanho_do_corpo(cabecalho)?)?;
    let inteiro = &bytes[4..CABECALHO + corpo.len()];
    if crc32fast::hash(inteiro).to_le_bytes() != cabecalho[..4] {
        return None;
    }
    let (chave, valor) = tamanhos(cabecalho);
    Some(Registro { chave: &corpo[..chave], valor: valor.map(|_| &corpo[chave..]) })
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn valor_vazio_nao_e_chave_apagada() {
        for valor in [Some(&b""[..]), None, Some(b"azul")] {
            let mut bytes = Vec::new();
            escrever(&mut bytes, &Registro { chave: b"cor", valor });
            assert_eq!(ler(&bytes), Some(Registro { chave: b"cor", valor }));
        }
    }

    #[test]
    fn qualquer_bit_trocado_e_percebido() {
        let mut bytes = Vec::new();
        escrever(&mut bytes, &Registro { chave: b"cor", valor: Some(b"azul") });
        for bit in 0..bytes.len() * 8 {
            let mut ruim = bytes.clone();
            ruim[bit / 8] ^= 1 << (bit % 8);
            assert_eq!(ler(&ruim), None, "bit {bit}");
        }
    }
}
```

Vale olhar com calma:

- **`Registro<'a>` não copia nada.** Ele aponta para os bytes que já estão na memória. O `'a` diz ao compilador: “este registro não pode viver mais que os bytes de onde saiu”. É o tipo de erro que, em C, vira falha de segurança.
- **`Option<&[u8]>` separa duas coisas parecidas.** `Some("")` é um valor vazio. `None` é a **lápide**, a marca de que a chave foi apagada. Num arquivo que só cresce, apagar é escrever “apagada” no fim.
- **`ler` nunca entra em pânico.** Os bytes podem vir cortados ou estragados. O `?` devolve `None` no primeiro sinal de problema.
- **O tamanho é conferido antes de ser usado.** Um cabeçalho estragado pode dizer que o valor tem 4 GB.

O teste `qualquer_bit_trocado_e_percebido` vira **cada bit** do registro, um por vez, e exige que a leitura recuse todos. É uma prova curta de que a conferência funciona.

## A montagem

```rust src/main.rs
use std::net::TcpListener;
use std::sync::Arc;
use std::{env, io};

use gaveteiro::banco::Banco;
use gaveteiro::servidor;

fn main() -> io::Result<()> {
    let mut opcoes = env::args().skip(1);
    let pasta = opcoes.next().unwrap_or_else(|| "dados".into());
    let endereco = opcoes.next().unwrap_or_else(|| "127.0.0.1:6380".into());
    let banco = Banco::abrir(&pasta, 64 << 20)?;
    let porta = TcpListener::bind(&endereco)?;
    println!("gaveteiro aberto em {}, guardando em {pasta}", porta.local_addr()?);
    // Não há desligamento especial: parar de repente é um caso que o banco já trata.
    servidor::servir(&porta, Arc::new(banco))
}
```

Não há código de desligamento, e isso é de propósito. O banco precisa aguentar uma queda **em qualquer instante**. Se aguenta, desligar pode ser igual a cair. Um caminho a menos para dar errado, e o caminho que sobra é testado o tempo todo. Essa ideia se chama *crash-only*.

> [!nao] Um `trait` para cada arquivo
>
> `TraitSegmento`, `TraitRegistro`, cada um com uma implementação só. O leitor pula de arquivo em arquivo sem chegar a lugar nenhum. Aqui há **uma** porta, no lugar em que existem duas peças de verdade.

> [!atencao] `dyn` custa?
>
> Chamar por `dyn Motor` passa por uma tabela, e custa perto de um nanossegundo. Ler do disco custa centenas. Se a porta fosse chamada bilhões de vezes num laço, valeria usar `impl Motor`, que o compilador resolve antes.
