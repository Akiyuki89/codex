> [!definicao]
>
> Um **método** é uma função que pertence a um tipo. Ele fica num bloco `impl` e recebe o próprio valor no primeiro parâmetro, chamado **`self`**.

> [!analogia] Os botões do elevador
>
> Você não puxa os cabos. Aperta **botões**: “subir”, “abrir a porta”. Cada botão sabe mexer no elevador, e só no que deve. Os campos da struct são os cabos; os métodos são os botões.

```animacao
botoes-do-elevador-rust
```

## Três jeitos de receber o self

```rust src/main.rs
struct Conta {
    dono: String,
    saldo: i64,
}

impl Conta {
    fn nova(dono: &str) -> Self {
        Self {
            dono: dono.to_string(),
            saldo: 0,
        }
    }

    fn saldo(&self) -> i64 {
        self.saldo
    }

    fn depositar(&mut self, valor: i64) {
        self.saldo += valor;
    }

    fn encerrar(self) -> i64 {
        println!("Conta de {} encerrada", self.dono);
        self.saldo
    }
}

fn main() {
    let mut conta = Conta::nova("Ana");
    conta.depositar(80);
    println!("Saldo: {}", conta.saldo());
    let resto = conta.encerrar();
    println!("Devolvidos: {resto}");
}
```

```text
Saldo: 80
Conta de Ana encerrada
Devolvidos: 80
```

| Primeiro parâmetro | Quer dizer | Depois da chamada |
| --- | --- | --- |
| `&self` | Só olho | O valor continua seu |
| `&mut self` | Vou alterar | Continua seu, diferente |
| `self` | Vou consumir | **Acabou** |

São os mesmos [empréstimos](/conceitos/emprestimos-em-rust) de sempre. Você escreve `conta.saldo()`, e o Rust põe o `&` sozinho.

## O valor consumido não volta

```rust src/main.rs
struct Ingresso(u32);

impl Ingresso {
    fn usar(self) {
        println!("Ingresso {} usado", self.0);
    }
}

fn main() {
    let ingresso = Ingresso(7);
    ingresso.usar();
    ingresso.usar();
}
```

```text
error[E0382]: use of moved value: `ingresso`
  --> src/main.rs:12:5
   |
10 |     let ingresso = Ingresso(7);
   |         -------- move occurs because `ingresso` has type `Ingresso`, which does not implement the `Copy` trait
11 |     ingresso.usar();
   |              ------ `ingresso` moved due to this method call
12 |     ingresso.usar();
   |     ^^^^^^^^ value used here after move
```

Receber `self` por valor é um jeito de dizer “isto só acontece **uma vez**”. O compilador vira o fiscal da catraca.

## Funções sem self

`Conta::nova` não tem `self`: ainda não existe conta. É uma **função associada**, chamada com `::`. Você já usou uma: `String::from`.

- **`Self`**, com maiúscula, é o tipo do bloco (`Conta`).
- **`self`**, com minúscula, é o valor.

Rust não tem palavra para construtor. O costume é uma função `new`. Se ela pode falhar, devolve um [Result](/conceitos/result-em-rust).

## Encadear chamadas

```rust src/main.rs
#[derive(Debug)]
struct Pedido {
    itens: Vec<String>,
}

impl Pedido {
    fn com(mut self, item: &str) -> Self {
        self.itens.push(item.to_string());
        self
    }
}

fn main() {
    let pedido = Pedido { itens: vec![] }.com("café").com("pão");
    println!("{pedido:?}");
}
```

```text
Pedido { itens: ["café", "pão"] }
```

Cada chamada recebe o pedido e o devolve. É a base do padrão [builder](/conceitos/builder-em-rust).

> [!sim] Campo escondido, método público
>
> Fora do módulo, os campos são privados, a menos que você escreva `pub`. Deixe-os privados e ofereça métodos: assim ninguém põe o saldo em −500 por fora.

> [!atencao] get_ não é costume
>
> Em Rust, o método que lê um campo tem o nome do campo: `conta.saldo()`, e não `conta.get_saldo()`. O `get` fica para buscas que podem não achar, como `lista.get(3)`.
