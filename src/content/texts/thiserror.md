> [!definicao]
>
> **thiserror** é uma crate que gera, com um `derive`, tudo o que um [erro próprio](/conceitos/erros-proprios-em-rust) precisa: a mensagem, a trait `Error` e as conversões.

> [!analogia] O formulário com carbono
>
> Antes, a secretária escrevia o mesmo recado em três vias, à mão. Com **papel-carbono**, escreve uma vez, e as outras saem sozinhas, iguais. Você anota a mensagem ao lado da variante; o thiserror tira as outras vias.

```animacao
formulario-com-carbono-rust
```

## Instalar



```bash
cargo add thiserror
```

## O mesmo erro, menor

```rust src/main.rs
use std::error::Error;
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Debug, Error)]
enum ErroDeConfig {
    #[error("a configuração está vazia")]
    Vazia,

    #[error("a porta não é um número válido")]
    PortaInvalida(#[from] ParseIntError),

    #[error("a porta {porta} é reservada; use {minimo} ou mais")]
    PortaReservada { porta: u16, minimo: u16 },
}

fn ler_porta(texto: &str) -> Result<u16, ErroDeConfig> {
    if texto.is_empty() {
        return Err(ErroDeConfig::Vazia);
    }
    let porta: u16 = texto.parse()?;
    if porta < 1024 {
        return Err(ErroDeConfig::PortaReservada {
            porta,
            minimo: 1024,
        });
    }
    Ok(porta)
}

fn main() {
    for texto in ["8080", "", "80a0", "80"] {
        match ler_porta(texto) {
            Ok(porta) => println!("ok: {porta}"),
            Err(erro) => {
                let causa = erro.source().map(|c| c.to_string());
                println!("erro: {erro} (causa: {causa:?})");
            }
        }
    }
}
```

```bash
cargo run -q
```

```text
ok: 8080
erro: a configuração está vazia (causa: None)
erro: a porta não é um número válido (causa: Some("invalid digit found in string"))
erro: a porta 80 é reservada; use 1024 ou mais (causa: None)
```

Trinta linhas de `impl` viraram três anotações.

## As anotações

| Anotação | Gera |
| --- | --- |
| `#[error("texto {campo}")]` | O `Display`, com os campos dentro |
| `#[from]` | O `From`, e já marca a causa |
| `#[source]` | Só a causa, sem conversão automática |
| `#[error(transparent)]` | Repassa a mensagem do erro de dentro, sem mudar nada |

Campos sem nome entram pela posição: `#[error("código {0}")]`.

## Quando evitar o #[from]

`#[from]` só pode aparecer **uma vez** para cada tipo de origem. Se a função lê dois arquivos, os dois erros viram a mesma variante, e não dá para saber qual falhou. Use `#[source]` e diga o contexto você mesmo:

```rust src/main.rs
use std::fs;
use std::io;
use thiserror::Error;

#[derive(Debug, Error)]
enum ErroDeLeitura {
    #[error("não consegui ler {caminho}")]
    Arquivo {
        caminho: String,
        #[source]
        causa: io::Error,
    },
}

fn ler(caminho: &str) -> Result<String, ErroDeLeitura> {
    fs::read_to_string(caminho).map_err(|causa| ErroDeLeitura::Arquivo {
        caminho: caminho.to_string(),
        causa,
    })
}

fn main() {
    if let Err(erro) = ler("precos.csv") {
        println!("{erro}");
        println!("{erro:?}");
    }
}
```

```bash
cargo run -q
```

```text
não consegui ler precos.csv
Arquivo { caminho: "precos.csv", causa: Os { code: 2, kind: NotFound, message: "No such file or directory" } }
```

## thiserror ou anyhow

| | thiserror | [anyhow](/conceitos/anyhow) |
| --- | --- | --- |
| Pergunta que responde | **Qual** erro foi? | **Como** conto essa história? |
| Quem chama | Toma decisões com `match` | Só mostra ou registra |
| Lugar típico | Biblioteca, regra de negócio | Programa final, `main`, scripts |

Usar as duas no mesmo projeto é comum: thiserror por dentro, anyhow na borda.

> [!atencao] É só um ajudante de compilação
>
> O thiserror não aparece nos seus tipos. Se um dia você tirar a crate e escrever os `impl` à mão, quem usa a sua biblioteca nem percebe.
