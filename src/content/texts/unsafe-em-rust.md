> [!definicao]
>
> **`unsafe`** marca um trecho em que **você garante** algo que o compilador não consegue conferir. Não desliga o Rust. Só libera cinco ações a mais, e a responsabilidade por elas passa a ser sua.

> [!analogia] O eletricista e o quadro de luz
>
> Na casa toda, as tomadas têm proteção, e ninguém leva choque. O **quadro de luz** é diferente: tem uma porta com aviso, e só o eletricista abre, com luva e atenção. O resto da casa é seguro **porque** o perigo ficou num lugar só, fechado e sinalizado.

```animacao
quadro-de-luz-rust
```

## As cinco ações

1. Ler o que está atrás de um **ponteiro cru**.
2. Chamar uma função marcada como `unsafe`.
3. Ler ou mudar uma `static mut`.
4. Implementar um trait `unsafe`, como [`Send` e `Sync`](/conceitos/send-e-sync).
5. Ler o campo de uma `union`.

Dono, empréstimo e tipos continuam sendo conferidos ali dentro.

## Um exemplo pequeno

```rust
let numeros = [10, 20, 30];
let ponteiro = numeros.as_ptr(); // criar é seguro

// SAFETY: a posição 1 existe, porque o array tem 3 itens
let segundo = unsafe { *ponteiro.add(1) };
println!("{segundo}");
```

```text
20
```

Sem o bloco, não compila:

```rust
fn main() {
    let numero = 10;
    let ponteiro = &raw const numero;
    println!("{}", *ponteiro);
}
```

```text
error[E0133]: dereference of raw pointer is unsafe and requires unsafe block
 --> src/main.rs:4:20
  |
4 |     println!("{}", *ponteiro);
  |                    ^^^^^^^^^ dereference of raw pointer
  |
  = note: raw pointers may be null, dangling or unaligned; they can violate aliasing rules and cause data races: all of these are undefined behavior
```

Um ponteiro cru pode apontar para nada, ou para algo que já se foi. O compilador não tem como saber.

## Por que ele existe

O compilador recusa o que **não consegue provar**, mesmo quando está certo. Emprestar duas metades da mesma lista, para mudar as duas, não passa. Então a biblioteca padrão escreveu o `unsafe` uma vez, com cuidado, e entregou uma função **segura**:

```rust
fn dividir(lista: &mut [i32], meio: usize) -> (&mut [i32], &mut [i32]) {
    let total = lista.len();
    let inicio = lista.as_mut_ptr();
    assert!(meio <= total, "o meio passou do fim");

    // SAFETY: as duas metades ficam dentro da lista, por causa do assert,
    // e não têm nenhum item em comum
    unsafe {
        (
            std::slice::from_raw_parts_mut(inicio, meio),
            std::slice::from_raw_parts_mut(inicio.add(meio), total - meio),
        )
    }
}

let mut notas = [1, 2, 3, 4];
let (esquerda, direita) = dividir(&mut notas, 2);
esquerda[0] = 100;
direita[0] = 300;
println!("{notas:?}");
```

```text
[100, 2, 300, 4]
```

Quem usa `dividir` não escreve `unsafe` e **não consegue** causar estrago. É o quadro de luz com a porta fechada. A versão pronta se chama `split_at_mut`.

## O que acontece se a promessa for falsa

Não há panic. Há **comportamento indefinido**: o programa pode travar, dar resultado errado ou parecer certo por meses. É a categoria de defeito que o Rust existe para evitar.

Por isso, dois hábitos:

- **Um comentário `// SAFETY:`** em cada bloco, dizendo por que é seguro. O Clippy tem um conselho para cobrar isso, `undocumented_unsafe_blocks`.
- **Rodar os testes com o Miri**, que executa o programa passo a passo e acusa memória mal usada. Hoje ele vive no canal *nightly*: `cargo +nightly miri test`.

## Proibir no projeto

```toml Cargo.toml
[lints.rust]
unsafe_code = "forbid"
```

Uma boa escolha para APIs e programas de terminal.

> [!sim] Quando faz sentido
>
> Chamar código [em C](/conceitos/ffi-em-rust), falar direto com um aparelho, ou uma estrutura de dados que o perfil mostrou ser necessária.

> [!nao] Quando não faz
>
> Para “calar” o [borrow checker](/conceitos/borrow-checker). Se ele reclama, quase sempre viu um problema de verdade. `unsafe` nem resolve: as regras dele continuam ali.

> [!atencao] Pequeno e embrulhado
>
> Bloco de uma ou duas linhas, dentro de uma função segura, num módulo só dele. Quem for revisar precisa ler dez linhas, e não o projeto inteiro.
