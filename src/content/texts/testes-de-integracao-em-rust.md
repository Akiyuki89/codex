> [!definicao]
>
> Um **teste de integração** usa a sua crate **de fora**, só pelo que é público, como faria outra pessoa. Ele mora na pasta **`tests`**, ao lado de `src`.

> [!analogia] O cliente misterioso
>
> A loja confere o caixa, o estoque e a limpeza por dentro. E contrata alguém para **entrar pela porta da frente**, comprar algo e contar como foi. Ele não vê o estoque. Vê o que o cliente vê.

```animacao
cliente-misterioso-rust
```

## A pasta tests

```arvore
agenda
├── Cargo.toml
├── src
│   ├── lib.rs       # a lógica, pública
│   └── main.rs      # o programa, curtinho
└── tests
    ├── comum
    │   └── mod.rs   # ajudantes
    ├── agenda.rs    # testa a biblioteca
    └── terminal.rs  # testa o programa
```


```rust src/lib.rs
#[derive(Default)]
pub struct Agenda {
    contatos: Vec<(String, String)>,
}

impl Agenda {
    pub fn guardar(&mut self, nome: &str, fone: &str) -> Result<(), String> {
        if self.buscar(nome).is_some() {
            return Err(format!("{nome} já existe"));
        }
        self.contatos.push((nome.to_string(), fone.to_string()));
        Ok(())
    }

    pub fn buscar(&self, nome: &str) -> Option<&str> {
        self.contatos
            .iter()
            .find(|(n, _)| n == nome)
            .map(|(_, f)| f.as_str())
    }
}
```

```rust src/main.rs
use std::process::ExitCode;

fn main() -> ExitCode {
    let mut agenda = agenda::Agenda::default();
    agenda.guardar("Ana", "9999-1111").expect("agenda vazia");

    let Some(nome) = std::env::args().nth(1) else {
        eprintln!("uso: agenda NOME");
        return ExitCode::from(2);
    };
    match agenda.buscar(&nome) {
        Some(fone) => {
            println!("{fone}");
            ExitCode::SUCCESS
        }
        None => {
            eprintln!("{nome} não está na agenda");
            ExitCode::FAILURE
        }
    }
}
```

```rust tests/comum/mod.rs
use agenda::Agenda;

pub fn agenda_com_ana() -> Agenda {
    let mut a = Agenda::default();
    a.guardar("Ana", "9999-1111").unwrap();
    a
}
```

```rust tests/agenda.rs
mod comum;

#[test]
fn acha_quem_foi_guardado() {
    let agenda = comum::agenda_com_ana();
    assert_eq!(agenda.buscar("Ana"), Some("9999-1111"));
    assert_eq!(agenda.buscar("Zé"), None);
}

#[test]
fn nao_aceita_nome_repetido() {
    let mut agenda = comum::agenda_com_ana();
    assert!(agenda.guardar("Ana", "0000-0000").is_err());
}
```

Não há `#[cfg(test)]` nem `use super::*`. O arquivo é um programa à parte, e `agenda.contatos` ali não compila: é privado.

## Testar o programa de verdade

O Cargo informa onde está o executável, e a biblioteca padrão o roda:

```rust tests/terminal.rs
use std::process::{Command, Output};

fn rodar(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_agenda"))
        .args(args)
        .output()
        .unwrap()
}

#[test]
fn mostra_o_telefone() {
    let saida = rodar(&["Ana"]);
    assert!(saida.status.success());
    assert_eq!(String::from_utf8_lossy(&saida.stdout), "9999-1111\n");
}

#[test]
fn falha_com_codigo_1_se_nao_achar() {
    let saida = rodar(&["Zé"]);
    assert_eq!(saida.status.code(), Some(1));
    assert!(
        saida.stdout.is_empty(),
        "o erro não vai para a saída normal"
    );
}
```

```bash
cargo test -q --test agenda --test terminal
```

```text
running 2 tests
..
test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s


running 2 tests
..
test result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s
```

A crate `assert_cmd` deixa esse estilo mais curto. E a `insta` compara saídas grandes com um arquivo guardado.

## Dois detalhes que confundem

- **Só biblioteca pode ser testada assim.** Se tudo está em `main.rs`, a pasta `tests` não alcança as funções. Mova a lógica para `lib.rs`.
- **Ajudantes em `tests/comum/mod.rs`**, e não em `tests/comum.rs`. O segundo seria tratado como mais um arquivo de testes, com “0 tests” na saída.

## cargo nextest

É outro executor de testes, instalado à parte. Roda cada teste num **processo próprio** e mostra um resumo mais claro. Em projetos grandes, costuma terminar antes.

```bash
cargo nextest run 2>&1 | grep -E 'PASS|Summary'
```

```text
        PASS [   0.006s] (1/4) agenda::agenda acha_quem_foi_guardado
        PASS [   0.006s] (2/4) agenda::agenda nao_aceita_nome_repetido
        PASS [   0.007s] (3/4) agenda::terminal falha_com_codigo_1_se_nao_achar
        PASS [   0.008s] (4/4) agenda::terminal mostra_o_telefone
     Summary [   0.010s] 4 tests run: 4 passed, 0 skipped
```

Ele não roda os [testes de documentação](/conceitos/testes-de-documentacao-em-rust). Para esses, `cargo test --doc`.

> [!sim] Quantos de cada
>
> Muitos unitários para as regras, e alguns de integração para os caminhos principais. Se um teste de integração falha e nenhum unitário acusa, falta um unitário.

> [!atencao] Banco e serviços
>
> Para testar com um PostgreSQL de verdade, a crate `testcontainers` sobe um [contêiner](/conceitos/testcontainers) para o teste e o apaga no fim. É mais fiel que um banco de mentira.
