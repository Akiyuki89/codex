> [!definicao]
>
> Vamos construir o **gastos**, um programa que anota despesas e soma por categoria. Ele junta o que a trilha ensinou: enums, `Result`, [`serde`](/conceitos/serde), [`clap`](/conceitos/clap), [`anyhow`](/conceitos/anyhow) e testes.

> [!analogia] O caderno na gaveta da cozinha
>
> Toda casa tem um: “dia 3, padaria, 12 reais”. Alguém anota, alguém soma no fim do mês. O nosso programa é o caderno, com uma vantagem: **ele faz a soma** e não perde a caneta.

## O plano

```arvore
gastos
├── Cargo.toml
├── src
│   ├── main.rs      # comandos e mensagens
│   ├── lib.rs       # a regra, sem terminal e sem arquivo
│   └── arquivo.rs   # ler e gravar
└── tests
    └── comandos.rs  # roda o programa
```

```toml Cargo.toml
[package]
name = "gastos"
version = "0.1.0"
edition = "2024"

[dependencies]
anyhow = "1"
clap = { version = "4", features = ["derive", "env"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"

[dev-dependencies]
tempfile = "3"
```

## 1. A regra

Dinheiro é guardado em **centavos**, num inteiro. Com `f64`, `0.1 + 0.2` não dá `0.3`.

```rust src/lib.rs
pub mod arquivo;

use serde::{Deserialize, Serialize};
use std::{collections::BTreeMap, fmt, str::FromStr};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(transparent)]
pub struct Dinheiro(pub u64); // em centavos

impl FromStr for Dinheiro {
    type Err = String;

    fn from_str(texto: &str) -> Result<Self, Self::Err> {
        let erro = || format!("não entendi o valor {texto:?}; escreva como 12,50");
        let (reais, centavos) = texto.split_once([',', '.']).unwrap_or((texto, "00"));
        let so_digitos = |t: &str| !t.is_empty() && t.bytes().all(|b| b.is_ascii_digit());
        if !so_digitos(reais) || !so_digitos(centavos) || centavos.len() != 2 {
            return Err(erro());
        }
        let reais: u64 = reais.parse().map_err(|_| erro())?;
        let centavos: u64 = centavos.parse().map_err(|_| erro())?;
        reais
            .checked_mul(100)
            .and_then(|r| r.checked_add(centavos))
            .map(Self)
            .ok_or_else(erro)
    }
}

impl fmt::Display for Dinheiro {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "R$ {},{:02}", self.0 / 100, self.0 % 100)
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Gasto {
    pub categoria: String,
    pub valor: Dinheiro,
}

/// Soma por categoria, em ordem alfabética.
pub fn por_categoria(gastos: &[Gasto]) -> BTreeMap<&str, Dinheiro> {
    let mut somas = BTreeMap::<&str, Dinheiro>::new();
    for g in gastos {
        somas.entry(&g.categoria).or_default().0 += g.valor.0;
    }
    somas
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn le_e_mostra_dinheiro() {
        assert_eq!("12,50".parse(), Ok(Dinheiro(1250)));
        assert_eq!("7".parse(), Ok(Dinheiro(700)));
        assert_eq!(Dinheiro(705).to_string(), "R$ 7,05");
        for ruim in ["", "abc", "1,5", "-3", "1,2,3"] {
            assert!(ruim.parse::<Dinheiro>().is_err(), "{ruim:?} deveria falhar");
        }
    }
}
```

## 2. O arquivo

Se ele não existe, é a primeira vez, e a lista começa vazia. Qualquer outro problema é um erro **com o caminho junto**.

```rust src/arquivo.rs
use crate::Gasto;
use anyhow::{Context, Result};
use std::{fs, io::ErrorKind, path::Path};

pub fn ler(caminho: &Path) -> Result<Vec<Gasto>> {
    let texto = match fs::read_to_string(caminho) {
        Ok(texto) => texto,
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(Vec::new()),
        Err(e) => return Err(e).with_context(|| format!("não li {}", caminho.display())),
    };
    serde_json::from_str(&texto).with_context(|| format!("{} está estragado", caminho.display()))
}

/// Grava ao lado e troca no fim: se faltar luz no meio, o antigo continua inteiro.
pub fn gravar(caminho: &Path, gastos: &[Gasto]) -> Result<()> {
    let novo = caminho.with_extension("novo");
    fs::write(&novo, serde_json::to_string_pretty(gastos)?)
        .with_context(|| format!("não gravei {}", novo.display()))?;
    fs::rename(&novo, caminho).with_context(|| format!("não troquei {}", caminho.display()))
}
```

## 3. Os comandos

```rust src/main.rs
use anyhow::Result;
use clap::{Parser, Subcommand};
use gastos::{Dinheiro, Gasto, arquivo, por_categoria};
use std::path::PathBuf;

/// Anota gastos e soma por categoria
#[derive(Parser)]
#[command(version)]
struct Cli {
    /// Onde guardar
    #[arg(long, env = "GASTOS_ARQUIVO", default_value = "gastos.json")]
    arquivo: PathBuf,
    #[command(subcommand)]
    comando: Comando,
}

#[derive(Subcommand)]
enum Comando {
    /// Anota um gasto: gastos anotar mercado 35,90
    Anotar { categoria: String, valor: Dinheiro },
    /// Mostra a soma de cada categoria
    Somar,
}

fn main() -> Result<()> {
    let cli = Cli::parse();
    let mut gastos = arquivo::ler(&cli.arquivo)?;

    match cli.comando {
        Comando::Anotar { categoria, valor } => {
            println!("anotado: {categoria}, {valor}");
            gastos.push(Gasto {
                categoria: categoria.to_lowercase(),
                valor,
            });
            arquivo::gravar(&cli.arquivo, &gastos)?;
        }
        Comando::Somar if gastos.is_empty() => println!("nenhum gasto ainda"),
        Comando::Somar => {
            for (categoria, total) in por_categoria(&gastos) {
                println!("{categoria:<12} {total:>12}", total = total.to_string());
            }
        }
    }
    Ok(())
}
```

O `clap` usa o nosso `FromStr` para ler o valor. A mensagem de erro que escrevemos na regra aparece no terminal, sem código a mais.

## Usar

```bash
rm -f gastos.json
cargo build -q
gastos() { /target/debug/gastos "$@"; }

gastos anotar mercado 35,90
gastos anotar padaria 12
gastos anotar Mercado 20,05
gastos somar
```

```text
anotado: mercado, R$ 35,90
anotado: padaria, R$ 12,00
anotado: Mercado, R$ 20,05
mercado          R$ 55,95
padaria          R$ 12,00
```

E quando algo dá errado:

```bash
/target/debug/gastos anotar padaria doze
echo '{ "quebrado"' > gastos.json
/target/debug/gastos somar
```

```text
error: invalid value 'doze' for '<VALOR>': não entendi o valor "doze"; escreva como 12,50

For more information, try '--help'.
Error: gastos.json está estragado

Caused by:
    invalid type: map, expected a sequence at line 1 column 0
```

## 4. Testar o programa inteiro

```rust tests/comandos.rs
use std::{path::Path, process::Command};

fn gastos(pasta: &Path, args: &[&str]) -> (bool, String) {
    let saida = Command::new(env!("CARGO_BIN_EXE_gastos"))
        .args(args)
        .env("GASTOS_ARQUIVO", pasta.join("teste.json"))
        .output()
        .unwrap();
    (
        saida.status.success(),
        String::from_utf8(saida.stdout).unwrap(),
    )
}

#[test]
fn anota_e_soma() {
    let pasta = tempfile::tempdir().unwrap(); // some no fim do teste
    assert_eq!(gastos(pasta.path(), &["somar"]).1, "nenhum gasto ainda\n");

    gastos(pasta.path(), &["anotar", "Café", "4,50"]);
    gastos(pasta.path(), &["anotar", "café", "5,50"]);
    let (certo, saida) = gastos(pasta.path(), &["somar"]);
    assert!(certo);
    assert!(
        saida.contains("café") && saida.contains("R$ 10,00"),
        "{saida}"
    );
}

#[test]
fn valor_torto_nao_grava_nada() {
    let pasta = tempfile::tempdir().unwrap();
    assert!(!gastos(pasta.path(), &["anotar", "café", "muito"]).0);
    assert!(!pasta.path().join("teste.json").exists());
}
```

```bash
rm -f gastos.json
cargo test 2>/dev/null | grep -E '^test '
```

```text
test tests::le_e_mostra_dinheiro ... ok
test result: ok. 1 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
test valor_torto_nao_grava_nada ... ok
test anota_e_soma ... ok
test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
test result: ok. 0 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

## Levar para o seu computador

`cargo install --path .` compila em release e deixa o comando `gastos` disponível em qualquer pasta.

## Para continuar

1. Guarde a **data** de cada gasto, com a crate `jiff`.
2. Crie `gastos apagar`, que desfaz o último.
3. Aceite `--mes 2026-12` no `somar`.
4. Exporte para CSV.

> [!atencao] Por que separar em três
>
> A regra foi testada sem arquivo nem terminal. Se amanhã o caderno virar um banco, muda só `arquivo.rs`. Se virar um site, a `main` dá lugar às rotas, e a `lib.rs` continua igual.
