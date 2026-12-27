> [!definicao]
>
> Uma **struct** é um tipo criado por você, que reúne vários dados relacionados. Cada dado é um **campo**, com nome e tipo.

> [!analogia] A ficha da academia
>
> A recepção não anota seu nome num papel, a idade em outro e o plano num terceiro. Usa uma **ficha** com espaços marcados: nome, idade, plano. O modelo impresso é a struct. Cada ficha preenchida é um valor dela.

```animacao
ficha-da-academia-rust
```

## Definir e preencher

```rust src/main.rs
struct Aluno {
    nome: String,
    idade: u8,
    ativo: bool,
}

fn main() {
    let ana = Aluno {
        nome: String::from("Ana"),
        idade: 31,
        ativo: true,
    };
    println!("{}, {} anos, ativa: {}", ana.nome, ana.idade, ana.ativo);
}
```

```text
Ana, 31 anos, ativa: true
```

O nome do tipo usa **maiúscula em cada palavra** (`AlunoNovo`). Os campos, minúsculas com sublinhado. Não dá para deixar campo em branco: se um dado pode faltar, o tipo dele é [Option](/conceitos/option-em-rust).

## Mudar um campo

```rust src/main.rs
struct Conta {
    dono: String,
    saldo: i64,
}

fn main() {
    let mut conta = Conta {
        dono: "Bia".to_string(),
        saldo: 100,
    };
    conta.saldo += 50;
    println!("{}: {}", conta.dono, conta.saldo);
}
```

```text
Bia: 150
```

O `mut` vale para a ficha **inteira**. Não existe “só este campo pode mudar”.

## Uma função que monta a ficha

Quando a variável tem o mesmo nome do campo, basta escrever uma vez:

```rust src/main.rs
#[derive(Debug)]
struct Aluno {
    nome: String,
    idade: u8,
    ativo: bool,
}

fn matricular(nome: String, idade: u8) -> Aluno {
    Aluno {
        nome,
        idade,
        ativo: true,
    }
}

fn main() {
    let caio = matricular("Caio".to_string(), 25);
    println!("{caio:?}");
}
```

```text
Aluno { nome: "Caio", idade: 25, ativo: true }
```

O `#[derive(Debug)]` ensina a struct a se mostrar com `{:?}`. Ele tem [artigo próprio](/conceitos/derive-em-rust).

## Copiar o resto de outra

```rust src/main.rs
#[derive(Debug)]
struct Tela {
    largura: u32,
    altura: u32,
    escura: bool,
}

fn main() {
    let padrao = Tela {
        largura: 80,
        altura: 24,
        escura: true,
    };
    let larga = Tela {
        largura: 120,
        ..padrao
    };
    println!("{larga:?}");
}
```

```text
Tela { largura: 120, altura: 24, escura: true }
```

O `..padrao` quer dizer “o que eu não citei, pegue de lá”. Se algum campo pego for uma `String`, ele é [movido](/conceitos/move-em-rust).

## Structs sem nome de campo

Quando o nome do tipo já explica tudo, use posições:

```rust src/main.rs
struct Metros(f64);
struct Cor(u8, u8, u8);

fn main() {
    let altura = Metros(1.72);
    let roxo = Cor(128, 90, 213);
    println!("{} m, vermelho = {}", altura.0, roxo.0);
    println!("verde {} e azul {}", roxo.1, roxo.2);
}
```

```text
1.72 m, vermelho = 128
verde 90 e azul 213
```

São as *tuple structs*. `Metros` evita somar metros com quilos: é o padrão [newtype](/conceitos/newtype-em-rust).

> [!sim] Structs pequenas, com uma razão de existir
>
> Se os campos se dividem em “endereço” e “pagamento”, faça duas structs e ponha uma dentro da outra.

> [!atencao] Ler um campo pode levar embora
>
> `let n = ana.nome;` **move** a `String` para fora da ficha, e `ana` fica incompleta: não dá mais para usá-la inteira. Para só ler, empreste: `let n = &ana.nome;`.
