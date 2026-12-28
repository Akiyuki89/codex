> [!definicao]
>
> **anyhow** é uma crate com um tipo de erro único, `anyhow::Error`, que **aceita qualquer outro** e permite empilhar **contexto**: o que o programa tentava fazer quando falhou.

> [!analogia] O diário de bordo
>
> “O motor parou” não ajuda. O diário diz: “**Viagem ao Recife** cancelada, porque **o barco não saiu do porto**, porque **o motor parou**”. Cada página acrescenta uma camada, de quem estava perto do problema até quem está no comando.

```animacao
diario-de-bordo-rust
```

## Contar a história

```rust src/main.rs
use anyhow::{Context, Result};
use std::fs;

fn ler_porta(caminho: &str) -> Result<u16> {
    let texto = fs::read_to_string(caminho).with_context(|| format!("ao ler {caminho}"))?;
    let porta = texto
        .trim()
        .parse()
        .context("a porta precisa ser um número")?;
    Ok(porta)
}

fn main() -> Result<()> {
    let porta = ler_porta("porta.txt").context("não consegui iniciar o servidor")?;
    println!("porta {porta}");
    Ok(())
}
```

```text
Error: não consegui iniciar o servidor

Caused by:
    0: ao ler porta.txt
    1: No such file or directory (os error 2)
```

Compare com o que sairia sem contexto: só “No such file or directory”. Qual arquivo? Para quê? Agora está tudo ali, do geral ao detalhe.

- **`Result<u16>`** — atalho para `Result<u16, anyhow::Error>`.
- **`.context("…")`** — uma frase fixa.
- **`.with_context(|| …)`** — uma frase montada, que só é calculada se houver erro.

Também funciona com `Option`: `lista.first().context("a lista está vazia")?`.

## Sair com erro, sem cerimônia

```rust src/main.rs
use anyhow::{Result, bail, ensure};

fn matricular(nome: &str, idade: u32) -> Result<String> {
    ensure!(!nome.is_empty(), "o nome é obrigatório");
    if idade < 16 {
        bail!("{nome} tem {idade} anos; o mínimo é 16");
    }
    Ok(format!("{nome} matriculado"))
}

fn main() {
    for (nome, idade) in [("Ana", 20), ("", 20), ("Leo", 12)] {
        match matricular(nome, idade) {
            Ok(texto) => println!("{texto}"),
            Err(erro) => println!("erro: {erro}"),
        }
    }
}
```

```text
Ana matriculado
erro: o nome é obrigatório
erro: Leo tem 12 anos; o mínimo é 16
```

`bail!` é “devolva este erro já”. `ensure!` é “isto precisa ser verdade, senão devolva este erro”.

## Três jeitos de mostrar

```rust
use anyhow::anyhow;

let erro = anyhow!("disco cheio").context("ao salvar a foto");
println!("{erro}"); // só a última frase
println!("{erro:#}"); // tudo em uma linha
println!("{erro:?}"); // tudo, em pé
```

```text
ao salvar a foto
ao salvar a foto: disco cheio
ao salvar a foto

Caused by:
    disco cheio
```

`{:#}` é o melhor para logs: a história inteira em uma linha.

## Ainda dá para saber qual erro foi

O erro original continua guardado. `downcast_ref` tenta reconhecê-lo:

```rust
use anyhow::Context;
use std::io;

let falha = std::fs::read("x.bin")
    .context("ao abrir o anexo")
    .unwrap_err();
if let Some(e) = falha.downcast_ref::<io::Error>() {
    println!("era de arquivo: {:?}", e.kind());
}
```

```text
era de arquivo: NotFound
```

Se você faz isso toda hora, é sinal de que precisa de um enum com [thiserror](/conceitos/thiserror).

> [!sim] Lugar certo
>
> Na `main`, em ferramentas de terminal, em tarefas agendadas: onde o erro vai ser **lido por gente**.

> [!nao] Lugar errado
>
> Na interface pública de uma biblioteca. Quem usa ficaria sem saber que falhas esperar.

> [!atencao] Contexto diz a tentativa, não o problema
>
> Escreva “ao ler a lista de preços”, e não “erro ao ler a lista de preços”. A palavra *erro* já aparece no começo da mensagem, e repetida em cada camada vira ruído.
