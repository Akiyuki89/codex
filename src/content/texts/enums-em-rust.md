> [!definicao]
>
> Um **enum** é um tipo cujo valor é **uma** entre opções fixas, as **variantes**. Em Rust, cada variante pode levar **dados próprios** junto.

> [!analogia] O cardápio do almoço
>
> “Hoje tem **prato feito** (escolha a carne), **salada** (escolha o tamanho) ou **nada**.” Você leva uma opção só, e cada uma pede uma informação diferente. Ninguém pergunta o ponto da carne de quem pediu salada.

```animacao
cardapio-do-almoco-rust
```

## Opções simples

```rust src/main.rs
#[derive(Debug)]
enum Situacao {
    Disponivel,
    Emprestado,
    Perdido,
}

fn main() {
    let livros = [
        Situacao::Disponivel,
        Situacao::Emprestado,
        Situacao::Perdido,
    ];
    println!("{livros:?}");
}
```

```text
[Disponivel, Emprestado, Perdido]
```

Escreve-se `Tipo::Variante`. Se fosse um texto, alguém escreveria `"emprestdo"`, e o erro só apareceria com o sistema no ar.

## Opções com dados

```rust src/main.rs
enum Pagamento {
    Dinheiro,
    Pix(String),
    Cartao { final_: String, parcelas: u8 },
}

fn descrever(p: &Pagamento) -> String {
    match p {
        Pagamento::Dinheiro => "em dinheiro".to_string(),
        Pagamento::Pix(chave) => format!("Pix de {chave}"),
        Pagamento::Cartao { final_, parcelas } => {
            format!("cartão {final_} em {parcelas}x")
        }
    }
}

fn main() {
    let vendas = [
        Pagamento::Dinheiro,
        Pagamento::Pix("ana@exemplo.com".to_string()),
        Pagamento::Cartao {
            final_: "4321".to_string(),
            parcelas: 3,
        },
    ];
    for v in &vendas {
        println!("{}", descrever(v));
    }
}
```

```text
em dinheiro
Pix de ana@exemplo.com
cartão 4321 em 3x
```

O [match](/conceitos/match-em-rust) olha qual é a variante e **abre o pacote**: `chave` e `parcelas` viram variáveis ali dentro. Só existe `parcelas` quando é cartão. (`final` é palavra reservada; daí o sublinhado.)

## Por que isso é melhor que campos soltos

Compare com uma struct de campos opcionais:

| | Struct com tudo opcional | Enum |
| --- | --- | --- |
| Pix com 3 parcelas | Dá para montar, e não faz sentido | **Não dá** para escrever |
| Sem forma nenhuma | Dá | Não dá |
| Esquecer um caso | Ninguém avisa | O compilador avisa |

Há uma frase famosa para isso: *torne os estados inválidos impossíveis de representar*.

## Métodos em enum

```rust src/main.rs
#[derive(Debug, Clone, Copy)]
enum Sinal {
    Verde,
    Amarelo,
    Vermelho,
}

impl Sinal {
    fn proximo(self) -> Self {
        match self {
            Sinal::Verde => Sinal::Amarelo,
            Sinal::Amarelo => Sinal::Vermelho,
            Sinal::Vermelho => Sinal::Verde,
        }
    }
}

fn main() {
    let mut sinal = Sinal::Verde;
    for _ in 0..4 {
        print!("{sinal:?} ");
        sinal = sinal.proximo();
    }
    println!();
}
```

```text
Verde Amarelo Vermelho Verde 
```

## Os dois enums mais usados

Você vai topar com eles todo dia, e são enums comuns da biblioteca padrão:

- [`Option`](/conceitos/option-em-rust): `Some(valor)` ou `None`.
- [`Result`](/conceitos/result-em-rust): `Ok(valor)` ou `Err(erro)`.

> [!atencao] O tamanho é o da maior variante
>
> Se uma variante guarda 1 KB e as outras nada, **todo** valor do enum ocupa 1 KB. O Clippy avisa. A saída é pôr o conteúdo grande numa [Box](/conceitos/box-em-rust).
