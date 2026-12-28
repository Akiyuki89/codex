> [!definicao]
>
> **clap** é a crate mais usada para ler **argumentos de terminal**. Você declara uma [struct](/conceitos/structs-em-rust) com o que o programa aceita, e ela lê, converte, valida e escreve a tela de ajuda.

> [!analogia] O formulário do atendimento
>
> Um atendente que pergunta tudo de memória esquece algo. Um **formulário** tem campos marcados: este é obrigatório, este é número, este tem três opções. Quem preenche errado recebe de volta, com a **linha marcada**. Você desenha o formulário, e o clap atende o balcão.

```animacao
formulario-do-atendimento-rust
```

## O formulário


```rust src/main.rs
use clap::Parser;

/// Repete um texto na tela
#[derive(Parser)]
#[command(version)]
struct Args {
    /// O texto a repetir
    texto: String,

    /// Quantas vezes
    #[arg(short, long, default_value_t = 1)]
    vezes: u8,

    /// Escreve em maiúsculas
    #[arg(long)]
    gritar: bool,
}

fn main() {
    let args = Args::parse();
    let texto = if args.gritar {
        args.texto.to_uppercase()
    } else {
        args.texto
    };
    for _ in 0..args.vezes {
        println!("{texto}");
    }
}
```

Tudo antes do `--` é do Cargo, e tudo depois é do seu programa:

```bash
cargo run -q -- "bom dia" -v 2 --gritar
```

```text
BOM DIA
BOM DIA
```

Instale com `cargo add clap --features derive`.

## O que cada campo vira

| Na struct | No terminal |
| --- | --- |
| `texto: String` | Obrigatório, pela posição |
| `#[arg(short, long)] vezes: u8` | `-v 2` ou `--vezes 2` |
| `gritar: bool` com `long` | `--gritar`, sem valor |
| `Option<String>` | Pode faltar |
| `Vec<String>` | Pode repetir |

## A ajuda, de graça

```bash
cargo run -q -- --help
```

```text
Repete um texto na tela

Usage: repetir [OPTIONS] <TEXTO>

Arguments:
  <TEXTO>  O texto a repetir

Options:
  -v, --vezes <VEZES>  Quantas vezes [default: 1]
      --gritar         Escreve em maiúsculas
  -h, --help           Print help
  -V, --version        Print version
```

Os comentários com `///` viraram as explicações.

## A validação, de graça

O campo `vezes` é `u8`. Então só aceita de 0 a 255:

```bash
cargo run -q -- oi --vezes muitas
```

```text
error: invalid value 'muitas' for '--vezes <VEZES>': invalid digit found in string

For more information, try '--help'.
```

O programa nem começou. Para limitar mais, use `value_parser = clap::value_parser!(u8).range(1..=10)`.

## Subcomandos

Ferramentas como `git add` e `git commit` têm **ações**. Cada ação é uma variante de um [enum](/conceitos/enums-em-rust):


```rust src/main.rs
use clap::{Parser, Subcommand, ValueEnum};

#[derive(Parser)]
struct Cli {
    #[command(subcommand)]
    acao: Acao,
}

#[derive(Subcommand)]
enum Acao {
    /// Cria uma tarefa
    Nova {
        titulo: String,
        #[arg(long, value_enum, default_value_t = Urgencia::Normal)]
        urgencia: Urgencia,
    },
    /// Mostra as tarefas
    Lista,
}

#[derive(Clone, Copy, Debug, ValueEnum)]
enum Urgencia {
    Baixa,
    Normal,
    Alta,
}

fn main() {
    match Cli::parse().acao {
        Acao::Nova { titulo, urgencia } => println!("criada: {titulo} ({urgencia:?})"),
        Acao::Lista => println!("nenhuma tarefa"),
    }
}
```

```bash
cargo run -q -- nova "regar as plantas" --urgencia alta
cargo run -q -- lista
```

```text
criada: regar as plantas (Alta)
nenhuma tarefa
```

O `match` garante que toda ação tem tratamento. E um erro de digitação ganha uma sugestão:

```bash
cargo run -q -- nova "ler" --urgencia ata
```

```text
error: invalid value 'ata' for '--urgencia <URGENCIA>'
  [possible values: baixa, normal, alta]

  tip: a similar value exists: 'alta'

For more information, try '--help'.
```

## Boas maneiras no terminal

> [!sim] Resultado numa saída, aviso na outra
>
> O resultado vai para a saída normal (`println!`). Avisos e progresso vão para a de erros (`eprintln!`). Assim, `sua-ferramenta > arquivo.txt` grava só o que interessa.

> [!sim] Código de saída
>
> Devolva `Err` da `main` quando falhar. Quem chama por um script precisa saber.

> [!atencao] Teste a definição
>
> `Cli::command().debug_assert()`, dentro de um [teste](/conceitos/testes-unitarios-em-rust), com `use clap::CommandFactory`, encontra conflitos, como duas opções com a mesma letra, antes de alguém rodar.
