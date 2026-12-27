> [!definicao]
>
> Quando o [Mutex](/conceitos/arc-e-mutex-em-rust) é mais do que você precisa, há ferramentas sob medida: **`RwLock`** separa leitores de escritores, os **atômicos** protegem um número só, e **`LazyLock`** cria algo **uma vez**.

> [!analogia] O museu, a catraca e a cafeteira
>
> No **museu**, muitos olham o quadro ao mesmo tempo; para restaurá-lo, fecha-se a sala (`RwLock`). A **catraca** só conta, e não precisa de porteiro (atômico). A **cafeteira** da firma é ligada pelo primeiro que chega, e os outros já acham café pronto (`LazyLock`).

```animacao
museu-catraca-e-cafeteira-rust
```

## RwLock: muitos leem

```rust
use std::sync::RwLock;
use std::thread;

let config = RwLock::new(String::from("tema claro"));

thread::scope(|s| {
    for _ in 0..3 {
        s.spawn(|| println!("leu: {}", config.read().unwrap()));
    }
});

config.write().unwrap().replace_range(.., "tema escuro");
println!("agora: {}", config.read().unwrap());
```

```text
leu: tema claro
leu: tema claro
leu: tema claro
agora: tema escuro
```

| Pedido | Quem entra junto |
| --- | --- |
| `read()` | Outros leitores |
| `write()` | Ninguém |

Ele só compensa quando as leituras são **muitas e demoradas**. Para uma consulta rápida, o Mutex comum costuma empatar ou ganhar.

## Atômicos: um número sem trava

O processador sabe somar “de um golpe só”, sem ninguém no meio:

```rust
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;

static VISITAS: AtomicU64 = AtomicU64::new(0);

thread::scope(|s| {
    for _ in 0..4 {
        s.spawn(|| {
            for _ in 0..1000 {
                VISITAS.fetch_add(1, Ordering::Relaxed);
            }
        });
    }
});
println!("{}", VISITAS.load(Ordering::Relaxed));
```

```text
4000
```

Repare: é uma **variável global** que muda, sem `mut` e sem perigo.

O `Ordering` diz quanto o processador pode reorganizar as operações em volta:

- **`Relaxed`** — só o número importa. Serve para contadores.
- **`Release` e `Acquire`** — “preparei os dados, pode ler”. Usados aos pares, para avisar outra thread.
- **`SeqCst`** — a ordem mais rígida. Na dúvida, é a escolha segura.

Um `AtomicBool` é o jeito comum de pedir para as threads pararem.

## Criar uma vez

Uma lista grande, uma expressão regular, uma configuração: caras de criar, usadas por todos.

```rust
use std::collections::HashMap;
use std::sync::LazyLock;

static CAPITAIS: LazyLock<HashMap<&str, &str>> = LazyLock::new(|| {
    println!("(montando a tabela)");
    HashMap::from([("PE", "Recife"), ("BA", "Salvador")])
});

println!("começou");
println!("{}", CAPITAIS["PE"]);
println!("{}", CAPITAIS["BA"]);
```

```text
começou
(montando a tabela)
Recife
Salvador
```

A tabela só foi montada no **primeiro uso**, e uma vez só, mesmo que várias threads cheguem juntas.

Se o valor vem de fora, como de um argumento do programa, use o **`OnceLock`**, que você preenche quando quiser:

```rust
use std::sync::OnceLock;

static NOME: OnceLock<String> = OnceLock::new();

println!("{:?}", NOME.set("Livraria".into()));
println!("{:?}", NOME.set("Outra".into())); // tarde demais
println!("{:?}", NOME.get());
```

```text
Ok(())
Err("Outra")
Some("Livraria")
```

> [!nao] static mut
>
> Uma global mudável comum exige [unsafe](/conceitos/unsafe-em-rust) em cada uso, e o próprio compilador recusa referências a ela na edição 2024. Atômicos, `Mutex` e `LazyLock` em `static` resolvem sem risco.

> [!atencao] Global esconde dependência
>
> Uma função que lê uma global não mostra isso na assinatura, e fica difícil de testar. Reserve globais para constantes e métricas. O resto, passe por parâmetro.
