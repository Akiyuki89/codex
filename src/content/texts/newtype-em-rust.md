> [!definicao]
>
> **Newtype** é embrulhar um valor comum numa struct de um campo. `u64` vira `ClienteId`. Por baixo é o mesmo número. Para o compilador, é **outro tipo**, e não se mistura.

> [!analogia] As capinhas das chaves
>
> Três chaves idênticas no chaveiro: casa, portão e trabalho. Você sempre erra. Com uma **capinha colorida** em cada, não erra mais. A chave é a mesma. O que mudou foi não dar para confundir.

```animacao
capinhas-das-chaves-rust
```

## O problema

```rust
fn reembolsar(cliente: u64, pedido: u64) {
    println!("pedido {pedido} do cliente {cliente}");
}

let (cliente, pedido) = (7, 1001);
reembolsar(pedido, cliente); // trocado, e compila
```

```text
pedido 7 do cliente 1001
```

Agora, com as capinhas:

```rust
#[derive(Clone, Copy)]
struct ClienteId(u64);
#[derive(Clone, Copy)]
struct PedidoId(u64);

fn reembolsar(cliente: ClienteId, pedido: PedidoId) {
    println!("pedido {} do cliente {}", pedido.0, cliente.0);
}

fn main() {
    let (cliente, pedido) = (ClienteId(7), PedidoId(1001));
    reembolsar(pedido, cliente);
}
```

```text
error[E0308]: arguments to this function are incorrect
  --> src/main.rs:12:5
   |
12 |     reembolsar(pedido, cliente);
   |     ^^^^^^^^^^ ------  ------- expected `PedidoId`, found `ClienteId`
   |                |
   |                expected `ClienteId`, found `PedidoId`
   |
note: function defined here
```

O defeito deixou de existir antes do primeiro teste. E [não custa nada](/conceitos/custo-zero-em-rust): os dois ocupam os mesmos 8 bytes.

## Só entra o que foi conferido

Com o campo **privado**, a única porta é a função que confere:

```rust
mod email {
    #[derive(Debug, Clone, PartialEq)]
    pub struct Email(String); // campo privado

    impl std::str::FromStr for Email {
        type Err = String;

        fn from_str(texto: &str) -> Result<Self, Self::Err> {
            let limpo = texto.trim().to_lowercase();
            match limpo.split_once('@') {
                Some((nome, site)) if !nome.is_empty() && site.contains('.') => Ok(Self(limpo)),
                _ => Err(format!("e-mail inválido: {texto:?}")),
            }
        }
    }

    impl Email {
        pub fn as_str(&self) -> &str {
            &self.0
        }
    }
}

use email::Email;

fn convidar(para: &Email) {
    println!("convite para {}", para.as_str()); // não precisa conferir de novo
}

match " Ana@Exemplo.com ".parse::<Email>() {
    Ok(email) => convidar(&email),
    Err(erro) => println!("{erro}"),
}
println!("{:?}", "ana".parse::<Email>());
```

```text
convite para ana@exemplo.com
Err("e-mail inválido: \"ana\"")
```

Implementar `FromStr` é o que dá a ele o [`parse`](/conceitos/conversoes-em-rust). Quem recebe um `Email` **sabe** que ele é válido. A conferência acontece uma vez, na entrada, e não em cada função por garantia.

Essa ideia tem um lema em inglês, *parse, don't validate*: em vez de só conferir o texto, transforme-o num tipo que prova a conferência.

## A regra do órfão

O Rust só deixa implementar um trait se **o trait ou o tipo for seu**. `Display` e `Vec` são os dois de fora:

```rust
use std::fmt;

impl fmt::Display for Vec<String> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}", self.join(", "))
    }
}

fn main() {}
```

```text
error[E0117]: only traits defined in the current crate can be implemented for types defined outside of the crate
 --> src/main.rs:3:1
  |
3 | impl fmt::Display for Vec<String> {
  | ^^^^^^^^^^^^^^^^^^^^^^-----------
  |                       |
  |                       `Vec` is not defined in the current crate
  |
  = note: impl doesn't have any local type before any uncovered type parameters
```

Sem essa regra, duas crates poderiam implementar o mesmo par, e não haveria como escolher. O newtype resolve, porque o embrulho é seu:

```rust
use std::fmt;

struct Nomes(Vec<String>);

impl fmt::Display for Nomes {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{}", self.0.join(", "))
    }
}

println!("{}", Nomes(vec!["Ana".into(), "Bia".into()]));
```

```text
Ana, Bia
```

## O incômodo e o remédio

O embrulho não herda nada do que está dentro. Peça só o necessário:

- `#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]` para ids.
- `#[serde(transparent)]` para ele virar o valor puro no [JSON](/conceitos/serde), e `#[sqlx(transparent)]` no banco.
- `as_str()` ou `Display` para ler.

> [!nao] Implementar `Deref` para “herdar tudo”
>
> Funciona, e joga fora metade da proteção: o `Email` volta a se comportar como texto em qualquer lugar.

> [!sim] Onde compensa mais
>
> Ids, dinheiro em centavos, e-mail, CPF, medidas com unidade, senhas que não podem ir para o log.

> [!atencao] Um apelido não é um newtype
>
> `type ClienteId = u64;` só cria **outro nome** para o mesmo tipo. O compilador continua aceitando a troca.
