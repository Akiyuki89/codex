> [!definicao]
>
> `if let` executa um bloco **se** o valor combinar com um molde. `let else` faz o contrário: abre o valor e, se não combinar, **sai**. São versões curtas do [match](/conceitos/match-em-rust).

> [!analogia] O porteiro da festa
>
> O `match` é a recepcionista que tem um destino para **cada** tipo de pessoa. O `let else` é o **porteiro**: “tem convite? Entra. Não tem? Tchau.” Depois da porta, ninguém mais pergunta por convite.

```animacao
porteiro-da-festa-rust
```

## if let: só um caso interessa

```rust
let apelido: Option<&str> = Some("Aninha");

if let Some(nome) = apelido {
    println!("Pode chamar de {nome}");
} else {
    println!("Sem apelido");
}
```

```text
Pode chamar de Aninha
```

Lê-se: “**se** `apelido` tiver a forma `Some(nome)`, faça isto”. O `else` é opcional. Com três ou mais casos, volte para o `match`.

## let else: ou abre, ou sai

```rust src/main.rs
fn saudar(linha: &str) -> String {
    let Some((nome, cidade)) = linha.split_once(';') else {
        return format!("linha ruim: {linha}");
    };
    // daqui para baixo, nome e cidade existem
    format!("{nome} mora em {cidade}")
}

fn main() {
    println!("{}", saudar("Ana;Recife"));
    println!("{}", saudar("sem ponto e virgula"));
}
```

```text
Ana mora em Recife
linha ruim: sem ponto e virgula
```

O bloco do `else` precisa **ir embora**: `return`, `break`, `continue` ou `panic!`. A vantagem aparece com várias conferências seguidas: o caminho feliz fica reto, encostado na margem, sem escadinha de chaves.

## Juntar condições

Na [edição 2024](/conceitos/edicoes-do-rust), um `if` aceita vários `let` e condições comuns, ligados por `&&`:

```rust src/main.rs
fn meia_entrada(nome: Option<&str>, idade: &str) -> bool {
    if let Some(nome) = nome
        && let Ok(idade) = idade.parse::<u32>()
        && idade >= 60
    {
        println!("{nome} paga meia");
        return true;
    }
    false
}

fn main() {
    println!("{}", meia_entrada(Some("Dona Rita"), "71"));
    println!("{}", meia_entrada(Some("Caio"), "vinte"));
}
```

```text
Dona Rita paga meia
true
false
```

O nome disso é *let chains*. Antes, seriam três `if` aninhados.

## while let: enquanto houver

```rust
let mut pilha = vec!["prato 1", "prato 2", "prato 3"];
while let Some(prato) = pilha.pop() {
    println!("lavando {prato}");
}
```

```text
lavando prato 3
lavando prato 2
lavando prato 1
```

`pop` devolve `Some` com o último item, e `None` quando acaba. Aí o laço para.

## matches!: sim ou não

```rust src/main.rs
enum Situacao {
    Disponivel,
    Emprestado { dias: u32 },
}

fn main() {
    let livros = [Situacao::Disponivel, Situacao::Emprestado { dias: 12 }];
    for livro in &livros {
        let livre = matches!(livro, Situacao::Disponivel);
        let atrasado = matches!(livro, Situacao::Emprestado { dias } if *dias > 7);
        println!("livre: {livre}, atrasado: {atrasado}");
    }
}
```

```text
livre: true, atrasado: false
livre: false, atrasado: true
```

## Qual usar

| Situação | Use |
| --- | --- |
| Vários casos | `match` |
| Um caso, e o resto não importa | `if let` |
| Preciso do valor para continuar | `let else` |
| Só a pergunta | `matches!` |
| Falhou? Repasse a falha | [`?`](/conceitos/operador-interrogacao-em-rust) |

> [!atencao] O let comum também usa moldes
>
> `let (a, b) = par;` já era desestruturação. A diferença é que ali o molde **sempre** combina. Quando pode não combinar, o Rust pede o `else`, e a mensagem de erro sugere exatamente isso.
