> [!definicao]
>
> As traits de conversão dizem como transformar um tipo em outro. **`From`** é para o que **sempre** dá certo. **`TryFrom`**, para o que **pode falhar**. **`FromStr`**, para quando a origem é um texto.

> [!analogia] A casa de câmbio
>
> Trocar uma nota de 100 por dez de 10 **sempre** funciona: é o `From`. Trocar uma nota rasgada **depende**: o caixa olha e pode recusar, com um motivo. É o `TryFrom`.

```animacao
casa-de-cambio-rust
```

## From e into

```rust src/main.rs
struct Celsius(f64);
struct Fahrenheit(f64);

impl From<Celsius> for Fahrenheit {
    fn from(c: Celsius) -> Self {
        Fahrenheit(c.0 * 1.8 + 32.0)
    }
}

fn main() {
    let a = Fahrenheit::from(Celsius(100.0));
    let b: Fahrenheit = Celsius(30.0).into();
    println!("{} {}", a.0, b.0);
}
```

```text
212 86
```

Você escreveu só o `From`. O **`into()`** é o mesmo caminho visto do outro lado, e o compilador o oferece sozinho. Ele precisa saber o destino, e por isso o tipo está na variável.

Você já usou `From` várias vezes: `String::from("oi")`, `u32::from(5_u8)`. É também o que o [`?`](/conceitos/operador-interrogacao-em-rust) usa para converter erros.

## Parâmetros mais gentis

```rust src/main.rs
struct Leitor {
    nome: String,
}

impl Leitor {
    fn novo(nome: impl Into<String>) -> Self {
        Self { nome: nome.into() }
    }
}

fn main() {
    let ana = Leitor::novo("Ana"); // &str
    let bia = Leitor::novo(String::from("Bia")); // String, sem copiar
    println!("{} {}", ana.nome, bia.nome);
}
```

```text
Ana Bia
```

## TryFrom: pode falhar

```rust src/main.rs
#[derive(Debug)]
struct Nota(u8);

impl TryFrom<i32> for Nota {
    type Error = String;

    fn try_from(valor: i32) -> Result<Self, Self::Error> {
        match u8::try_from(valor) {
            Ok(n) if n <= 10 => Ok(Nota(n)),
            _ => Err(format!("{valor} não é nota de 0 a 10")),
        }
    }
}

fn main() {
    println!("{:?}", Nota::try_from(8));
    println!("{:?}", Nota::try_from(-3));
}
```

```text
Ok(Nota(8))
Err("-3 não é nota de 0 a 10")
```

Depois de criada, uma `Nota` **é** válida. Ninguém precisa conferir de novo. Essa ideia cresce no padrão [newtype](/conceitos/newtype-em-rust).

## FromStr: ensinar o parse

```rust src/main.rs
use std::str::FromStr;

#[derive(Debug)]
struct Horario {
    hora: u8,
    minuto: u8,
}

impl FromStr for Horario {
    type Err = String;

    fn from_str(texto: &str) -> Result<Self, Self::Err> {
        let (h, m) = texto.split_once(':').ok_or("use o formato HH:MM")?;
        let hora = h.parse().map_err(|_| format!("hora ruim: {h}"))?;
        let minuto = m.parse().map_err(|_| format!("minuto ruim: {m}"))?;
        if hora > 23 || minuto > 59 {
            return Err(format!("{texto} não existe no relógio"));
        }
        Ok(Horario { hora, minuto })
    }
}

fn main() {
    println!("{:?}", "14:30".parse::<Horario>());
    println!("{:?}", "25:00".parse::<Horario>());
    println!("{:?}", "1430".parse::<Horario>());
}
```

```text
Ok(Horario { hora: 14, minuto: 30 })
Err("25:00 não existe no relógio")
Err("use o formato HH:MM")
```

## Qual usar

| Situação | Trait |
| --- | --- |
| Nunca falha | `From` |
| Pode falhar | `TryFrom` |
| Vem de um texto | `FromStr` |
| Só quero **olhar** como outro tipo | `AsRef` |

`AsRef` aparece muito em caminhos de arquivo: `fn abrir(p: impl AsRef<Path>)` aceita `&str`, `String` e `PathBuf`.

> [!nao] Conversão que perde informação em From
>
> Se 3,9 vira 3, quem lê `into()` não desconfia. Dê um nome ao gesto: `arredondar()`, `sem_centavos()`.

> [!atencao] Implemente From, nunca Into
>
> Só o `From` traz o outro de brinde. O Clippy avisa quando você faz ao contrário.
