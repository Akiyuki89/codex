> [!definicao]
>
> **`Display`** é a trait que diz como um valor aparece com `{}`. O `Debug`, com `{:?}`, é para quem programa e vem do [derive](/conceitos/derive-em-rust). O `Display` é para **quem usa**, e só você sabe qual é o texto certo.

> [!analogia] O espelho e a foto do crachá
>
> De manhã, no **espelho**, você se vê como está: é o `Debug`, sem retoque. Para o **crachá**, você escolhe a foto: é o `Display`. Ninguém tira essa foto por você.

```animacao
espelho-e-cracha-rust
```

## Escolher a foto

```rust src/main.rs
use std::fmt;

#[derive(Debug)]
struct Dinheiro {
    centavos: i64,
}

impl fmt::Display for Dinheiro {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "R$ {},{:02}", self.centavos / 100, self.centavos % 100)
    }
}

fn main() {
    let preco = Dinheiro { centavos: 1890 };
    println!("{preco:?}");
    println!("{preco}");

    let texto = preco.to_string();
    println!("{} letras", texto.chars().count());
}
```

```text
Dinheiro { centavos: 1890 }
R$ 18,90
8 letras
```

- **`f`** é o papel em que você escreve.
- **`write!`** funciona como o `println!`, só que escreve em `f`.
- Sem `;` no fim: o resultado do `write!` é a resposta da função.

O `to_string()` veio junto, sem você pedir. Não implemente `ToString` na mão.

## Sem Display, sem {}

```rust src/main.rs
struct Dinheiro {
    centavos: i64,
}

fn main() {
    let preco = Dinheiro { centavos: 1890 };
    println!("{preco}");
    println!("{}", preco.centavos);
}
```

```text
error[E0277]: `Dinheiro` doesn't implement `std::fmt::Display`
 --> src/main.rs:7:15
  |
7 |     println!("{preco}");
  |               ^^^^^^^ `Dinheiro` cannot be formatted with the default formatter
  |
help: the trait `std::fmt::Display` is not implemented for `Dinheiro`
 --> src/main.rs:1:1
  |
1 | struct Dinheiro {
  | ^^^^^^^^^^^^^^^
```

## Enums em português

```rust src/main.rs
use std::fmt;

enum Situacao {
    Disponivel,
    Emprestado { ate: String },
}

impl fmt::Display for Situacao {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            Self::Disponivel => f.write_str("disponível"),
            Self::Emprestado { ate } => write!(f, "emprestado até {ate}"),
        }
    }
}

fn main() {
    let livros = [
        Situacao::Disponivel,
        Situacao::Emprestado {
            ate: "sexta".into(),
        },
    ];
    for l in &livros {
        println!("- {l}");
    }
}
```

```text
- disponível
- emprestado até sexta
```

`write_str` serve quando o texto é fixo, sem lacunas.

## Respeitar a largura

Lembra de `{:>10}`, da [formatação](/conceitos/formatacao-com-println)? Ela só funciona no seu tipo se você colaborar. O `f.pad` faz isso:

```rust src/main.rs
use std::fmt;

struct Sigla(&'static str);

impl fmt::Display for Sigla {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        f.pad(self.0)
    }
}

fn main() {
    println!(
        "[{:>6}] [{:<6}] [{:^6}]",
        Sigla("PE"),
        Sigla("SP"),
        Sigla("RJ")
    );
}
```

```text
[    PE] [SP    ] [  RJ  ]
```

## Listas do seu tipo

Você não pode implementar `Display` para `Vec<Dinheiro>`, pela [regra do órfão](/conceitos/traits-em-rust). Junte os textos na hora de mostrar:

```rust
let precos = [18.9, 3.5];
let texto: Vec<String> = precos.iter().map(|p| format!("{p:.2}")).collect();
println!("{}", texto.join(" + "));
```

```text
18.90 + 3.50
```

> [!sim] Uma linha, sem enfeite
>
> O `Display` deve ser curto e servir dentro de uma frase. Tabelas, cores e quebras de linha são trabalho de outra função.

> [!atencao] Não leia o Display de volta
>
> O texto é para gente. Para gravar e reabrir, use [serde](/conceitos/serde). Se alguém mudar “R$ 18,90” para “18,90 reais”, nada deveria quebrar.
