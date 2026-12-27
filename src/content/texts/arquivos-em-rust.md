> [!definicao]
>
> O módulo **`std::fs`** lê e grava arquivos. **`std::path`** cuida dos caminhos, e **`std::io`**, da leitura aos poucos. Tudo o que mexe com disco devolve [`Result`](/conceitos/result-em-rust).

> [!analogia] A mudança de apartamento
>
> Uma sacola, você leva **de uma vez**. A casa toda, não: vai **caixa por caixa**, enchendo o carrinho antes de cada viagem. O `read_to_string` é a sacola. O `BufReader` é o carrinho.

```animacao
mudanca-de-apartamento-rust
```

## De uma vez

```rust src/main.rs
use std::fs;

fn main() -> std::io::Result<()> {
    fs::write("lista.txt", "pão\nleite\ncafé\n")?;

    let texto = fs::read_to_string("lista.txt")?;
    println!("{} linhas", texto.lines().count());

    fs::remove_file("lista.txt")?;
    println!("existe? {}", fs::exists("lista.txt")?);
    Ok(())
}
```

```text
3 linhas
existe? false
```

`write` **apaga** o que havia antes. Para bytes, como uma imagem, use `fs::read`, que devolve `Vec<u8>`.

## Linha por linha

Um registro de 10 GB não cabe na memória. Leia um pedaço por vez:

```rust src/main.rs
use std::fs::File;
use std::io::{BufRead, BufReader, BufWriter, Write};

fn main() -> std::io::Result<()> {
    let mut saida = BufWriter::new(File::create("acessos.log")?);
    for n in 1..=1000 {
        writeln!(
            saida,
            "{} /pagina/{n}",
            if n % 100 == 0 { "ERRO" } else { "OK" }
        )?;
    }
    saida.flush()?; // esvazia o carrinho e confere se deu certo

    let entrada = BufReader::new(File::open("acessos.log")?);
    let mut erros = 0;
    for linha in entrada.lines() {
        if linha?.starts_with("ERRO") {
            erros += 1;
        }
    }
    println!("{erros} erros");
    std::fs::remove_file("acessos.log")
}
```

```text
10 erros
```

- **`BufWriter`** junta várias escritas pequenas em uma viagem grande ao disco.
- **`linha?`** — cada linha pode falhar por conta própria.
- Não há `close`: o arquivo se fecha no [drop](/conceitos/drop-em-rust).

## Acrescentar no fim

```rust src/main.rs
use std::fs::OpenOptions;
use std::io::Write;

fn main() -> std::io::Result<()> {
    for frase in ["primeira", "segunda"] {
        let mut diario = OpenOptions::new()
            .create(true)
            .append(true)
            .open("diario.txt")?;
        writeln!(diario, "{frase}")?;
    }
    print!("{}", std::fs::read_to_string("diario.txt")?);
    std::fs::remove_file("diario.txt")
}
```

```text
primeira
segunda
```

## Caminhos

Não junte pastas com `format!("{a}/{b}")`. Use `Path`, que conhece o separador de cada sistema:

```rust
use std::path::{Path, PathBuf};

let mut caminho = PathBuf::from("fotos");
caminho.push("2026");
caminho.push("praia.jpg");

println!("{}", caminho.display());
println!("{:?} {:?}", caminho.file_name(), caminho.extension());
println!("{}", caminho.with_extension("png").display());
println!("{}", Path::new("fotos").join("rio").display());
```

```text
fotos/2026/praia.jpg
Some("praia.jpg") Some("jpg")
fotos/2026/praia.png
fotos/rio
```

`Path` está para `PathBuf` como `&str` está para `String`: uma vista e um dono. O `display()` é necessário porque um caminho pode ter bytes que não são texto válido.

## Pastas

```rust src/main.rs
use std::fs;

fn main() -> std::io::Result<()> {
    fs::create_dir_all("notas/2026")?;
    fs::write("notas/a.txt", "um")?;
    fs::write("notas/b.txt", "dois!")?;

    let mut itens: Vec<_> = fs::read_dir("notas")?.collect::<Result<_, _>>()?;
    itens.sort_by_key(|i| i.path());
    for item in itens {
        let dados = item.metadata()?;
        println!(
            "{} pasta={} {} bytes",
            item.path().display(),
            dados.is_dir(),
            if dados.is_dir() { 0 } else { dados.len() }
        );
    }
    fs::remove_dir_all("notas")
}
```

```text
notas/2026 pasta=true 0 bytes
notas/a.txt pasta=false 2 bytes
notas/b.txt pasta=false 5 bytes
```

`read_dir` não garante ordem, e não entra nas subpastas. Para isso, há a crate `walkdir`.

## Gravar sem perigo

Se a energia cair no meio de um `write`, sobra um arquivo pela metade. O truque: grave num nome temporário, **na mesma pasta**, e depois renomeie. A troca de nome é um passo só.

```rust src/main.rs
use std::fs;

fn salvar(caminho: &str, texto: &str) -> std::io::Result<()> {
    let provisorio = format!("{caminho}.tmp");
    fs::write(&provisorio, texto)?;
    fs::rename(&provisorio, caminho)
}

fn main() -> std::io::Result<()> {
    salvar("config.txt", "cor = roxo")?;
    println!("{}", fs::read_to_string("config.txt")?);
    fs::remove_file("config.txt")
}
```

```text
cor = roxo
```

> [!nao] Confiar em caminho que veio de fora
>
> Se a pessoa manda o nome `../../etc/passwd`, `pasta.join(nome)` obedece. Fique só com `file_name()`, ou confira se o caminho resolvido (`canonicalize`) ainda começa pela sua pasta.

> [!atencao] Diga qual arquivo
>
> “No such file or directory” não traz o nome. Some o caminho ao erro, com o `with_context` da [anyhow](/conceitos/anyhow) ou no seu [erro próprio](/conceitos/erros-proprios-em-rust).
