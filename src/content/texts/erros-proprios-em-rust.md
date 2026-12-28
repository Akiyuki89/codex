> [!definicao]
>
> Um **erro próprio** é um tipo seu, quase sempre um enum, com **uma variante para cada falha** possível. Quem chama consegue decidir o que fazer olhando para a variante, e não procurando palavras num texto.

> [!analogia] O painel do carro
>
> O carro não acende uma luz só dizendo “problema”. Há a luz do óleo, a da bateria, a da porta aberta. Cada uma pede uma atitude: parar já, passar na oficina ou só fechar a porta. O enum de erros é o painel.

```animacao
painel-do-carro-rust
```

## As luzes do painel

```rust src/main.rs
#[derive(Debug, PartialEq)]
enum ErroDeSaque {
    SaldoInsuficiente { falta: u32 },
    ContaBloqueada,
}

fn sacar(saldo: u32, bloqueada: bool, valor: u32) -> Result<u32, ErroDeSaque> {
    if bloqueada {
        return Err(ErroDeSaque::ContaBloqueada);
    }
    if valor > saldo {
        return Err(ErroDeSaque::SaldoInsuficiente {
            falta: valor - saldo,
        });
    }
    Ok(saldo - valor)
}

fn main() {
    match sacar(100, false, 130) {
        Ok(resto) => println!("restam {resto}"),
        Err(ErroDeSaque::SaldoInsuficiente { falta }) => println!("faltam {falta}"),
        Err(ErroDeSaque::ContaBloqueada) => println!("ligue para o banco"),
    }
}
```

```text
faltam 30
```

O erro leva **dados**: não só “faltou”, mas **quanto**.

## Um erro completo

Para conviver com o resto do ecossistema, o tipo precisa de três coisas:

| Peça | Para quê |
| --- | --- |
| `Debug` | Mostrar com `{:?}` |
| `Display` | A mensagem para pessoas |
| `std::error::Error` | Dizer “eu sou um erro” e apontar a causa |

```rust src/main.rs
use std::error::Error;
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum ErroDeConfig {
    Vazia,
    PortaInvalida(ParseIntError),
}

impl fmt::Display for ErroDeConfig {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::Vazia => write!(f, "a configuração está vazia"),
            Self::PortaInvalida(_) => write!(f, "a porta não é um número válido"),
        }
    }
}

impl Error for ErroDeConfig {
    fn source(&self) -> Option<&(dyn Error + 'static)> {
        match self {
            Self::Vazia => None,
            Self::PortaInvalida(causa) => Some(causa),
        }
    }
}

impl From<ParseIntError> for ErroDeConfig {
    fn from(causa: ParseIntError) -> Self {
        Self::PortaInvalida(causa)
    }
}

fn ler_porta(texto: &str) -> Result<u16, ErroDeConfig> {
    if texto.is_empty() {
        return Err(ErroDeConfig::Vazia);
    }
    Ok(texto.parse::<u16>()?) // o ? usa o From
}

fn main() {
    println!("{:?}", ler_porta("8080").ok());
    for texto in ["", "80a0"] {
        if let Err(erro) = ler_porta(texto) {
            println!("Erro: {erro}");
            if let Some(causa) = erro.source() {
                println!("  causa: {causa}");
            }
        }
    }
}
```

```text
Some(8080)
Erro: a configuração está vazia
Erro: a porta não é um número válido
  causa: invalid digit found in string
```

- **`From`** é o que faz o [`?`](/conceitos/operador-interrogacao-em-rust) funcionar: ele vê um `ParseIntError`, procura a conversão e a usa.
- **`source`** guarda a **causa**. Sem ela, a pista mais importante some.

É bastante código repetido. A crate [thiserror](/conceitos/thiserror) escreve tudo isso por você, e o resultado é o mesmo.

## Quantas variantes criar

> [!sim] Uma por decisão
>
> Crie uma variante quando quem chama faria algo **diferente**: tentar de novo, pedir login, mostrar o campo errado.

> [!nao] Uma por linha de código
>
> Vinte variantes que recebem sempre o mesmo tratamento são ruído. Junte.

## Mensagens que se encaixam

A mensagem do `Display` costuma ser curta, **sem maiúscula no começo e sem ponto no fim**, porque será juntada a outras: “não consegui iniciar: a porta não é um número válido”.

> [!atencao] Deixe a porta aberta
>
> Se o seu erro faz parte de uma biblioteca pública, marque o enum com `#[non_exhaustive]`. Quem usa fica obrigado a ter um caso `_`, e você pode criar variantes novas sem quebrar o código dos outros.
