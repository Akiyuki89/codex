> [!definicao]
>
> Um **módulo** é um agrupamento com nome para funções, structs e outros módulos. Ele organiza o código e decide o que é **público** e o que fica escondido.

> [!analogia] A casa com cômodos
>
> Visita vê a **sala**. A despensa e o quarto têm porta, e a porta está **fechada por padrão**. Você abre só o que quer mostrar. Quem é da casa entra em todo lugar. `mod` levanta as paredes, e `pub` abre a porta.

```animacao
casa-com-comodos-rust
```

## Um módulo no mesmo arquivo

```rust src/main.rs
mod cozinha {
    pub fn servir() {
        let prato = preparar();
        println!("Servindo {prato}");
    }

    fn preparar() -> String {
        "feijoada".to_string()
    }
}

fn main() {
    cozinha::servir();
}
```

```text
Servindo feijoada
```

`servir` tem `pub`, e a `main` pode chamá-la. `preparar` é assunto interno. Tentar usá-la de fora não compila:

```rust src/main.rs
mod cozinha {
    fn preparar() -> String {
        "feijoada".to_string()
    }
}

fn main() {
    println!("{}", cozinha::preparar());
}
```

```text
error[E0603]: function `preparar` is private
 --> src/main.rs:8:29
  |
8 |     println!("{}", cozinha::preparar());
  |                             ^^^^^^^^ private function
```

## Um módulo por arquivo

Quando cresce, cada módulo ganha o seu arquivo. O nome do arquivo **é** o nome do módulo:

```arvore
src
├── main.rs          # mod cardapio;
├── cardapio.rs      # mod bebidas;
└── cardapio
    └── bebidas.rs   # um módulo dentro do outro
```


```rust src/main.rs
mod cardapio;

use cardapio::Prato;

fn main() {
    let prato = Prato::novo("Moqueca", 4500);
    println!("{}", prato.descricao());
    println!("{}", cardapio::bebidas::sugestao());
}
```

```rust src/cardapio.rs
pub mod bebidas;

pub struct Prato {
    nome: String,
    centavos: u32,
}

impl Prato {
    pub fn novo(nome: &str, centavos: u32) -> Self {
        Self {
            nome: nome.to_string(),
            centavos,
        }
    }

    pub fn descricao(&self) -> String {
        format!("{}: R$ {:.2}", self.nome, f64::from(self.centavos) / 100.0)
    }
}
```

```rust src/cardapio/bebidas.rs
pub fn sugestao() -> &'static str {
    "Suco de caju"
}
```

```bash
cargo run -q
```

```text
Moqueca: R$ 45.00
Suco de caju
```

O `mod cardapio;`, com ponto e vírgula, quer dizer “procure o arquivo”. Ele aparece **uma vez só**, no módulo de cima. Você ainda vai ver o jeito antigo, com `cardapio/mod.rs`; os dois funcionam.

`Prato` é público, e os **campos** continuam privados. Só `novo` consegue montar um.

## use: encurtar o caminho

```rust
use std::collections::{BTreeMap, HashMap}; // dois de uma vez
use std::fmt::Result as FmtResult; // outro nome, para não confundir

let a: HashMap<i32, i32> = HashMap::new();
let b: BTreeMap<i32, i32> = BTreeMap::new();
println!("{} {} {}", a.len(), b.len(), size_of::<FmtResult>());
```

```text
0 0 1
```

| Começo do caminho | Aponta para |
| --- | --- |
| `crate::` | A raiz do seu projeto |
| `super::` | O módulo de cima |
| `self::` | O módulo atual |
| `serde::` | Uma biblioteca |

## Portas entreabertas

- **`pub`** — todo mundo vê.
- **`pub(crate)`** — só dentro do seu projeto. Ótimo para bibliotecas.
- **`pub use`** — mostra na sala algo que mora no quarto. Assim você muda os arquivos de lugar sem quebrar quem usa.

> [!sim] Divida por assunto
>
> `pedido.rs`, `cliente.rs`, `pagamento.rs`. Pastas como `structs` e `funcoes` separam o que muda junto.

> [!atencao] Esqueceu o mod
>
> Criar o arquivo não basta. Sem a linha `mod nome;`, o compilador **nem lê** o arquivo: nada de erro, nada de aviso, e as funções “não existem”. Se o rust-analyzer parou de ajudar num arquivo, é isso.
