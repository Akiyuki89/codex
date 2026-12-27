> [!definicao]
>
> Uma **anotação de lifetime** é uma etiqueta, como `'a`, posta em referências. Ela diz ao compilador: “a referência que **sai** desta função veio **destas** que entraram”.

> [!analogia] O recibo do guarda-volumes
>
> Duas malas entram, com etiquetas. Na saída, o atendente entrega **uma** delas. Para saber até quando aquela mala pode ficar com você, é preciso saber de **quem** ela era. O `'a` é a cor da etiqueta: entrou azul, saiu azul.

```animacao
recibo-do-guarda-volumes-rust
```

## Onde o compilador se perde

```rust src/main.rs
fn maior(a: &str, b: &str) -> &str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    println!("{}", maior("Iracema", "Senhora do Destino"));
}
```

```text
error[E0106]: missing lifetime specifier
 --> src/main.rs:1:31
  |
1 | fn maior(a: &str, b: &str) -> &str {
  |             ----     ----     ^ expected named lifetime parameter
  |
  = help: this function's return type contains a borrowed value, but the signature does not say whether it is borrowed from `a` or `b`
help: consider introducing a named lifetime parameter
  |
1 | fn maior<'a>(a: &'a str, b: &'a str) -> &'a str {
  |         ++++     ++          ++          ++
```

A mensagem explica: “o tipo devolvido tem um valor emprestado, mas a assinatura não diz se veio de `a` ou de `b`”. E o `help` escreve a solução.

## Ler a solução

```rust src/main.rs
fn maior<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let titulo = String::from("Iracema");
    let resposta = maior(&titulo, "Senhora do Destino");
    println!("{resposta}");
}
```

```text
Senhora do Destino
```

- **`<'a>`** — “vou usar uma etiqueta chamada `a`”.
- **`a: &'a str, b: &'a str`** — os dois entram com ela.
- **`-> &'a str`** — o que sai pode ser qualquer um dos dois; então só vale enquanto **os dois** valerem.

O nome é livre. `'a` é só o costume, como `x` na matemática.

## A etiqueta protege quem chama

```rust src/main.rs
fn maior<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}

fn main() {
    let fora = String::from("Iracema");
    let resposta;
    {
        let dentro = String::from("Senhora");
        resposta = maior(&fora, &dentro);
    }
    println!("{resposta}");
}
```

```text
error[E0597]: `dentro` does not live long enough
  --> src/main.rs:10:33
   |
 9 |         let dentro = String::from("Senhora");
   |             ------ binding `dentro` declared here
10 |         resposta = maior(&fora, &dentro);
   |                                 ^^^^^^^ borrowed value does not live long enough
11 |     }
   |     - `dentro` dropped here while still borrowed
12 |     println!("{resposta}");
   |                -------- borrow later used here
```

O compilador nem olhou o corpo da função. Pela **assinatura**, a resposta pode ser `dentro`, que já acabou. Então não pode.

## Etiquete só quem pode sair

```rust src/main.rs
fn com_aviso<'a>(titulo: &'a str, aviso: &str) -> &'a str {
    println!("Aviso: {aviso}");
    titulo
}

fn main() {
    let titulo = String::from("Helena");
    let guardado;
    {
        let aviso = String::from("devolver sexta");
        guardado = com_aviso(&titulo, &aviso);
    } // o aviso pode ir embora
    println!("{guardado}");
}
```

```text
Aviso: devolver sexta
Helena
```

O `aviso` ficou sem etiqueta, porque nunca volta na resposta. Quem chama ganha liberdade.

## Quando ele preenche sozinho

Escrever `'a` em toda função seria cansativo. Há três regras de preenchimento automático, chamadas de **elisão**:

1. Cada referência que entra ganha a sua etiqueta.
2. Se só **uma** entra, a que sai usa a mesma.
3. Num método com `&self`, a que sai usa a de `self`.

Por isso `fn primeira_palavra(texto: &str) -> &str` compila sem nada. Só quando as três não resolvem é que ele pergunta.

> [!atencao] Desconfie de etiquetas demais
>
> Se a função pede `'a`, `'b` e `'c`, talvez ela devesse devolver um valor próprio. Um `String` a mais costuma custar menos que uma assinatura que ninguém entende.
