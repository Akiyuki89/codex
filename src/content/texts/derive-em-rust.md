> [!definicao]
>
> `#[derive(...)]` é um pedido ao compilador: “escreva por mim o código **óbvio** destas capacidades”. Cada capacidade é uma [trait](/conceitos/traits-em-rust), um comportamento com nome.

> [!analogia] O carimbo do cartório
>
> Você poderia escrever à mão, em cada documento, o texto de autenticação. Ou usar os **carimbos** prontos: “cópia autêntica”, “firma reconhecida”. Um toque, texto completo. O `derive` é a caixa de carimbos.

```animacao
carimbos-do-cartorio-rust
```

## Sem o carimbo

```rust src/main.rs
struct Livro {
    titulo: String,
}

fn main() {
    let livro = Livro {
        titulo: "Helena".to_string(),
    };
    println!("{livro:?}");
}
```

```text
error[E0277]: `Livro` doesn't implement `Debug`
 --> src/main.rs:9:15
  |
9 |     println!("{livro:?}");
  |               ^^^^^^^^^ `Livro` cannot be formatted using `{:?}` because it doesn't implement `Debug`
  |
  = help: the trait `Debug` is not implemented for `Livro`
help: consider annotating `Livro` with `#[derive(Debug)]`
  |
1 + #[derive(Debug)]
2 | struct Livro {
```

O compilador pede `Debug`, e ainda escreve a linha que falta.

## Com o carimbo

```rust src/main.rs
#[derive(Debug, Clone, PartialEq)]
struct Livro {
    titulo: String,
    paginas: u32,
}

fn main() {
    let a = Livro {
        titulo: "Helena".to_string(),
        paginas: 180,
    };
    let b = a.clone();

    println!("{a:?}");
    println!("iguais? {}", a == b);
}
```

```text
Livro { titulo: "Helena", paginas: 180 }
iguais? true
```

## Os carimbos da casa

| Derive | Você ganha | Precisa de |
| --- | --- | --- |
| `Debug` | `{:?}` e `dbg!` | |
| `Clone` | `.clone()` | |
| `Copy` | [Cópia automática](/conceitos/copy-e-clone) | `Clone` |
| `PartialEq` | `==` e `!=` | |
| `Eq` | Garante que tudo é igual a si mesmo | `PartialEq` |
| `PartialOrd`, `Ord` | `<`, `>`, `sort()` | `PartialEq`, `Eq` |
| `Hash` | Ser chave de [HashMap](/conceitos/hashmap-em-rust) | `Eq`, na prática |
| `Default` | `Tipo::default()` | |

Bibliotecas trazem os seus. O mais famoso é o `Serialize`, do [serde](/conceitos/serde).

## Valor inicial com Default

```rust src/main.rs
#[derive(Debug, Default)]
struct Filtro {
    texto: String,
    pagina: u32,
    so_disponiveis: bool,
}

fn main() {
    let filtro = Filtro {
        pagina: 2,
        ..Default::default()
    };
    println!("{filtro:?}");
}
```

```text
Filtro { texto: "", pagina: 2, so_disponiveis: false }
```

Zero, vazio e `false` são os padrões de cada tipo. Se a sua página inicial é 1, e não 0, escreva o `Default` na mão.

Ao compilar exemplos assim, pode surgir o aviso `fields are never read`. Mostrar com `{:?}` não conta como usar o campo. Num programa de verdade, em que os campos são lidos, o aviso some.

## Ordenar

```rust src/main.rs
#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Prioridade {
    Baixa,
    Media,
    Alta,
}

fn main() {
    let mut tarefas = vec![
        (Prioridade::Baixa, "regar"),
        (Prioridade::Alta, "pagar"),
        (Prioridade::Media, "ler"),
    ];
    tarefas.sort();
    println!("{tarefas:?}");
    println!("{}", Prioridade::Alta > Prioridade::Media);
}
```

```text
[(Baixa, "regar"), (Media, "ler"), (Alta, "pagar")]
true
```

A ordem é a de **cima para baixo** no código. Em structs, compara-se o primeiro campo; se empatar, o segundo. Trocar a ordem dos campos muda a ordenação.

## Quando um campo não deixa

`f64` não tem `Eq` nem `Ord`, porque existe o valor `NaN` (“não é um número”), que não é igual nem a ele mesmo. Uma struct com `f64` fica só com `PartialEq`. É mais um motivo para guardar dinheiro em centavos.

> [!sim] Um bom começo
>
> Ponha `Debug` em quase tudo: ajuda a investigar problemas. Some `Clone` e `PartialEq` quando precisar. `Copy`, só em tipos pequenos.

> [!atencao] Debug mostra tudo
>
> Uma struct com o campo `senha` e `derive(Debug)` escreve a senha no log na primeira vez que alguém usar `{:?}`. Para dados secretos, escreva o `Debug` na mão ou use a crate `secrecy`.
