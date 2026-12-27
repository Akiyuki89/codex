> [!definicao]
>
> Rust tem dois tipos de texto. **`String`** é um texto **seu**, guardado na memória, que pode crescer. **`&str`** (lê-se “ref str”) é uma **vista** de um texto que já está em algum lugar.

> [!analogia] O caderno e o dedo na página
>
> `String` é o seu **caderno**: você escreve mais, risca, arranca a folha. `&str` é o **dedo** apontando um trecho: “leia daqui até aqui”. O dedo não pesa nada, e não existe sem um caderno embaixo.

```animacao
caderno-e-dedo-rust
```

## Os dois lado a lado

```rust
let fixo = "Dom Casmurro"; // &str: já vem dentro do programa
let mut meu = String::from("Dom"); // String: cópia sua
meu.push_str(" Casmurro");
meu.push('!');

println!("{fixo}");
println!("{meu} ({} bytes)", meu.len());
```

```text
Dom Casmurro
Dom Casmurro! (13 bytes)
```

| | `String` | `&str` |
| --- | --- | --- |
| Dono do texto | Sim | Não, só aponta |
| Cresce | Sim | Não |
| Custo para criar | Reserva memória | Nenhum: endereço e tamanho |
| Aparece em | Texto montado, lido, guardado | Texto entre aspas, trechos, parâmetros |

## Ir de um para o outro

```rust
let vista: &str = "olá";
let dono: String = vista.to_string(); // copia o texto
let outra_vista: &str = &dono; // só aponta
println!("{dono} {outra_vista}");
```

```text
olá olá
```

`to_string()`, `to_owned()` e `String::from()` dão o mesmo resultado. Escolha um e siga.

## O erro clássico

```rust src/main.rs
fn main() {
    let nome: String = "Ana";
    println!("{nome}");
}
```

```text
error[E0308]: mismatched types
 --> src/main.rs:2:24
  |
2 |     let nome: String = "Ana";
  |               ------   ^^^^^ expected `String`, found `&str`
  |               |
  |               expected due to this
  |
help: try using a conversion method
  |
2 |     let nome: String = "Ana".to_string();
  |                             ++++++++++++
```

“Esperava `String`, encontrei `&str`”. A caixa pede um caderno, e você entregou um dedo. O `help` mostra a saída: `.to_string()`.

## Juntar textos

Use `format!`. Funciona como o `println!`, só que devolve uma `String`:

```rust
let nome = "Ana";
let livros = 3;
let aviso = format!("{nome} tem {livros} livros.");
println!("{aviso}");

let partes = ["ação", "drama", "poesia"];
println!("{}", partes.join(", "));
```

```text
Ana tem 3 livros.
ação, drama, poesia
```

## Qual usar

> [!sim] Função que só lê
>
> Peça `&str`. Ela aceita os dois: o texto entre aspas e a `String` emprestada com `&`.

```rust src/main.rs
fn cumprimentar(nome: &str) {
    println!("Olá, {nome}!");
}

fn main() {
    let dona = String::from("Bia");
    cumprimentar("Ana");
    cumprimentar(&dona);
}
```

```text
Olá, Ana!
Olá, Bia!
```

> [!sim] Dado que você guarda
>
> Um cadastro precisa ser **dono** do nome. Use `String` nos campos de [struct](/conceitos/structs-em-rust) e como resultado de funções que montam texto.

> [!atencao] Tamanho em bytes, não em letras
>
> `"ação".len()` é **6**, e não 4, porque `ç` e `ã` ocupam dois bytes cada. Pelo mesmo motivo, `texto[0]` não compila. O artigo de [texto e UTF-8](/conceitos/texto-e-utf-8-em-rust) mostra como contar letras.
