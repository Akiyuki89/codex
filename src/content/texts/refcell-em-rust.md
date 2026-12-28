> [!definicao]
>
> **Mutabilidade interior** é alterar algo que, por fora, parece só leitura. **`RefCell<T>`** permite isso: em vez de o compilador conferir os [empréstimos](/conceitos/borrow-checker), ela confere **enquanto o programa roda**.

> [!analogia] O provador da loja
>
> Na loja comum, uma placa na entrada já diz quem pode entrar: é o compilador. No **provador**, quem controla é a **tranca da porta**. Você chega, vê se está livre e entra. Se forçar a porta ocupada, dá escândalo: é o `panic`.

```animacao
provador-da-loja-rust
```

## Alterar por dentro

```rust src/main.rs
use std::cell::RefCell;

struct Diario {
    linhas: RefCell<Vec<String>>,
}

impl Diario {
    fn anotar(&self, texto: &str) {
        // repare: &self, e não &mut self
        self.linhas.borrow_mut().push(texto.to_string());
    }
}

fn main() {
    let diario = Diario {
        linhas: RefCell::new(vec![]),
    };
    diario.anotar("acordei");
    diario.anotar("tomei café");
    println!("{:?}", diario.linhas.borrow());
}
```

```text
["acordei", "tomei café"]
```

- **`borrow()`** — entra para **ler**. Cabem vários.
- **`borrow_mut()`** — entra para **escrever**. Só um, e sozinho.

A tranca abre quando o valor devolvido sai de escopo.

## Forçar a porta

```rust src/main.rs
use std::cell::RefCell;

fn main() {
    let nota = RefCell::new(7);
    let leitor = nota.borrow();
    println!("lendo {leitor}");
    *nota.borrow_mut() = 8;
    println!("nunca chega aqui, {leitor}");
}
```

```text
lendo 7

thread 'main' (91349) panicked at src/main.rs:7:11:
RefCell already borrowed
```

Compilou, e quebrou **rodando**. É o preço: você trocou uma garantia por uma conferência. Se não tiver certeza, `try_borrow_mut()` devolve um `Result`.

O conserto é o de sempre: soltar o leitor antes, com um bloco menor ou com `drop(leitor)`.

## Cell: trocar o valor inteiro

Para números e outros tipos pequenos, `Cell` é mais leve. Ela nunca empresta: só **copia** para fora e **troca** por dentro. Por isso, nunca dá panic.

```rust src/main.rs
use std::cell::Cell;

struct Porta {
    aberturas: Cell<u32>,
}

impl Porta {
    fn abrir(&self) {
        self.aberturas.set(self.aberturas.get() + 1);
    }
}

fn main() {
    let porta = Porta {
        aberturas: Cell::new(0),
    };
    porta.abrir();
    porta.abrir();
    println!("{}", porta.aberturas.get());
}
```

```text
2
```

## Junto com Rc

`Rc<RefCell<T>>` é a dupla para **vários donos que podem alterar**:

```rust
use std::cell::RefCell;
use std::rc::Rc;

let placar = Rc::new(RefCell::new(0));
let casa = Rc::clone(&placar);
let fora = Rc::clone(&placar);

*casa.borrow_mut() += 3;
*fora.borrow_mut() += 1;
println!("{}", placar.borrow());
```

```text
4
```

## Quem confere, e quando

| Tipo | Confere | Se quebrar a regra |
| --- | --- | --- |
| `&mut T` | Na compilação | Não compila |
| `RefCell<T>` | Na execução, uma thread | `panic` |
| [`Mutex<T>`](/conceitos/arc-e-mutex-em-rust) | Na execução, várias threads | **Espera** a vez |

> [!sim] Bons usos
>
> Um contador ou cache escondido atrás de um método que, para quem usa, só lê. Objetos de teste que anotam o que receberam.

> [!nao] Espalhar por tudo
>
> Se metade dos campos é `RefCell`, o programa voltou a ter os problemas que Rust evita, agora com hora marcada para a pessoa usuária ver.

> [!atencao] Inicializar uma vez só
>
> Para um valor que é calculado na primeira vez e depois nunca muda, há o `OnceCell` e o `LazyCell`, sem risco de panic por empréstimo. Suas versões para threads estão em [RwLock e atômicos](/conceitos/rwlock-e-atomicos-em-rust).
