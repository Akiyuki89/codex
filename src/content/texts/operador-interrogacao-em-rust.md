> [!definicao]
>
> O **`?`** vai depois de algo que pode falhar. Se for `Ok`, ele **tira o valor** de dentro. Se for `Err`, ele **sai da função na hora**, devolvendo o erro.

> [!analogia] A corrida de revezamento
>
> Cada corredor recebe o bastão do anterior. Se alguém **tropeça**, a corrida termina ali: ninguém corre a próxima volta sem bastão. O juiz recebe o motivo. O `?` é a passagem do bastão, com essa regra embutida.

```animacao
corrida-de-revezamento-rust
```

## Antes e depois

Sem o `?`, cada passo pede um `match`:

```rust src/main.rs
use std::num::ParseIntError;

fn somar(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let a = match a.parse::<i32>() {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    let b = match b.parse::<i32>() {
        Ok(n) => n,
        Err(e) => return Err(e),
    };
    Ok(a + b)
}

fn main() {
    println!("{:?}", somar("2", "3"));
}
```

```text
Ok(5)
```

Com ele:

```rust src/main.rs
use std::num::ParseIntError;

fn somar(a: &str, b: &str) -> Result<i32, ParseIntError> {
    Ok(a.parse::<i32>()? + b.parse::<i32>()?)
}

fn main() {
    println!("{:?}", somar("2", "3"));
    println!("{:?}", somar("2", "três"));
}
```

```text
Ok(5)
Err(ParseIntError { kind: InvalidDigit })
```

O comportamento é o mesmo, e o próprio [Clippy](/conceitos/clippy-e-rustfmt) sugere essa troca. O caminho feliz fica visível, e cada `?` marca um ponto em que a função pode sair.

## Só onde faz sentido

```rust src/main.rs
fn main() {
    let n = "42".parse::<i32>()?;
    println!("{n}");
}
```

```text
error[E0277]: the `?` operator can only be used in a function that returns `Result` or `Option` (or another type that implements `FromResidual`)
 --> src/main.rs:2:32
  |
1 | fn main() {
  | --------- this function should return `Result` or `Option` to accept `?`
2 |     let n = "42".parse::<i32>()?;
  |                                ^ cannot use the `?` operator in a function that returns `()`
  |
help: consider adding return type
```

“O `?` só pode ser usado numa função que devolve `Result` ou `Option`.” Faz sentido: ele precisa **devolver** o erro para alguém. A `main` acima não devolve nada. Pode passar a devolver:

```rust src/main.rs
use std::num::ParseIntError;

fn main() -> Result<(), ParseIntError> {
    let n = "42".parse::<i32>()?;
    println!("{n}");
    let m = "quarenta".parse::<i32>()?;
    println!("{m}");
    Ok(())
}
```

```text
42
Error: ParseIntError { kind: InvalidDigit }
```

Quando a `main` devolve `Err`, o programa mostra o erro e termina com código 1, que o sistema entende como falha. O `Ok(())` do final diz “tudo certo, nada a entregar”.

## Erros de tipos diferentes

Ler um arquivo falha com um tipo de erro. Converter um número falha com outro. A função só pode declarar **um**. O `?` converte sozinho, desde que exista um caminho:

```rust src/main.rs
use std::error::Error;

fn ler_idade(caminho: &str) -> Result<u32, Box<dyn Error>> {
    let texto = std::fs::read_to_string(caminho)?; // erro de arquivo
    let idade = texto.trim().parse()?; // erro de número
    Ok(idade)
}

fn main() {
    std::fs::write("idade.txt", "quarenta").expect("gravar o exemplo");
    println!("{:?}", ler_idade("idade.txt"));
    println!("{:?}", ler_idade("nada.txt"));
}
```

```text
Err(ParseIntError { kind: InvalidDigit })
Err(Os { code: 2, kind: NotFound, message: "No such file or directory" })
```

`Box<dyn Error>` quer dizer “uma caixa com **qualquer** erro”. É prático em programas pequenos. Para mais, veja [erros próprios](/conceitos/erros-proprios-em-rust) e a crate [anyhow](/conceitos/anyhow).

## Com Option também

```rust src/main.rs
fn dominio(email: &str) -> Option<&str> {
    let (_, depois) = email.split_once('@')?;
    depois.split('.').next()
}

fn main() {
    println!("{:?} {:?}", dominio("ana@loja.com"), dominio("sem arroba"));
}
```

```text
Some("loja") None
```

Não dá para misturar: numa função que devolve `Result`, um `Option` precisa antes virar erro, com `.ok_or("faltou a arroba")?`.

> [!sim] Suba o erro até quem pode decidir
>
> A função que lê o arquivo não sabe se o certo é tentar de novo, avisar a pessoa ou parar. Quem a chamou sabe. O `?` leva o erro até lá.

> [!atencao] Um erro sem endereço
>
> O `?` repassa o erro **sem contar onde** aconteceu. “Arquivo não encontrado” não diz qual. Acrescente o contexto com `map_err` ou com o `context` da crate [anyhow](/conceitos/anyhow).
