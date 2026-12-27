> [!definicao]
>
> `&mut` cria uma **referência mutável**: um empréstimo com direito de **alterar** o valor. Em troca, ela é **exclusiva**. Enquanto existir, ninguém mais pode ler nem escrever.

> [!analogia] A sala de ensaio
>
> Para **ouvir** a música, cabe uma plateia. Para **mudar** a partitura, o maestro tranca a sala, porque ninguém quer tocar uma página que está sendo reescrita. Terminou, ele abre a porta, e todos leem a versão nova.

```animacao
sala-de-ensaio-rust
```

## Alterar de dentro da função

```rust src/main.rs
fn anotar(caderno: &mut Vec<String>, linha: &str) {
    caderno.push(linha.to_string());
}

fn main() {
    let mut caderno = Vec::new();
    anotar(&mut caderno, "comprar pão");
    anotar(&mut caderno, "devolver o livro");
    println!("{caderno:?}");
}
```

```text
["comprar pão", "devolver o livro"]
```

O `mut` aparece **três** vezes, e cada uma diz algo:

- `let mut caderno` — este valor pode mudar.
- `caderno: &mut Vec<String>` — esta função altera o que recebe.
- `&mut caderno`, na chamada — aqui eu **autorizo** a alteração.

Quem lê a chamada já sabe que a lista pode voltar diferente. Sem surpresa.

## Um por vez

```rust src/main.rs
fn main() {
    let mut nota = 7;
    let ana = &mut nota;
    let bia = &mut nota;
    *ana += 1;
    *bia += 1;
    println!("{nota}");
}
```

```text
error[E0499]: cannot borrow `nota` as mutable more than once at a time
 --> src/main.rs:4:15
  |
3 |     let ana = &mut nota;
  |               --------- first mutable borrow occurs here
4 |     let bia = &mut nota;
  |               ^^^^^^^^^ second mutable borrow occurs here
5 |     *ana += 1;
  |     --------- first borrow later used here
```

Duas pessoas com lápis na mesma folha. O compilador mostra os dois empréstimos e o ponto em que o primeiro **ainda** seria usado.

## Um depois do outro, pode

```rust
let mut nota = 7;
let ana = &mut nota;
*ana += 1; // último uso de ana
let bia = &mut nota;
*bia += 1;
println!("{nota}");
```

```text
9
```

O empréstimo acaba no **último uso**, e não na chave `}`. Por isso a ordem das linhas importa.

## Por que tanta rigidez

Uma lista guarda os itens lado a lado. Quando enche, ela se **muda** para um lugar maior. Quem estivesse apontando para o endereço antigo leria lixo. Com exclusividade, isso não tem como acontecer. E, com várias tarefas ao mesmo tempo, a mesma regra impede a [disputa por um dado](/conceitos/send-e-sync).

## Trocar um valor de lugar

Você não pode **tirar** um valor de dentro de um `&mut` e deixar o buraco. Pode trocar por outro:

```rust
let mut fila = vec!["Ana", "Bia"];
let atendidos = std::mem::take(&mut fila); // deixa uma lista vazia no lugar
println!("{atendidos:?} {fila:?}");
```

```text
["Ana", "Bia"] []
```

Existem ainda `mem::replace`, que põe um valor à sua escolha, e `mem::swap`, que troca dois de lugar.

> [!atencao] Referência mutável não é variável mutável
>
> Em `let r = &mut x;`, o que muda é o **x**. O nome `r` continua preso a ele. Para poder apontar `r` para outro lugar, seria `let mut r = …`. São duas permissões separadas.
