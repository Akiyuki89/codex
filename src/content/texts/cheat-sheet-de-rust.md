> [!definicao]
>
> Uma página de **consulta rápida**. Não ensina do zero: serve para lembrar como se escreve. Os links levam à explicação.

> [!analogia] O papel colado na geladeira
>
> O telefone da avó, o dia do lixo, a senha do Wi-Fi. Ninguém estuda aquele papel. Você **bate o olho** e segue a vida.

## O básico

```rust
let x = 5; // não muda
let mut y = 10; // muda
y += x;
const LIMITE: u32 = 100;
let (a, b) = (1, "dois"); // desmontar
let texto = format!("{a} {b} {y:>4} {:?}", [1, 2]);

let nota = if y > LIMITE { "alta" } else { "baixa" };
for i in 0..3 {
    print!("{i} ");
} // 0 1 2
for i in 1..=3 {
    print!("{i} ");
} // 1 2 3
while y > 12 {
    y -= 1;
}
let achado = loop {
    y += 1;
    if y > 20 {
        break y; // o laço devolve um valor
    }
};
println!("{texto} {nota} {achado}");
```

## Quem é o dono

| Escrita | Significa | Depois |
| --- | --- | --- |
| `f(x)` | [Entrega](/conceitos/move-em-rust) | `x` não vale mais, salvo tipos `Copy` |
| `f(&x)` | [Empresta para ler](/conceitos/emprestimos-em-rust) | `x` continua seu |
| `f(&mut x)` | [Empresta para mudar](/conceitos/emprestimo-mutavel) | `x` continua seu, talvez mudado |
| `f(x.clone())` | Entrega uma cópia | `x` continua seu |

A regra: **muitos leitores ou um só que muda**, e ninguém fica com o empréstimo depois que o dono se vai.

## Que tipo usar no parâmetro

| Você precisa | Receba |
| --- | --- |
| Ler um texto | `&str` |
| Ler uma lista | `&[T]` |
| Ler uma struct | `&T` |
| Mudar | `&mut T` |
| Guardar | `T`, ou `impl Into<String>` |

## Structs, enums e traits

```rust
#[derive(Debug, Clone, PartialEq)]
enum Forma {
    Circulo(f64),
    Retangulo { largura: f64, altura: f64 },
}

trait Area {
    fn area(&self) -> f64;
}

impl Area for Forma {
    fn area(&self) -> f64 {
        match self {
            Forma::Circulo(raio) => std::f64::consts::PI * raio * raio,
            Forma::Retangulo { largura, altura } => largura * altura,
        }
    }
}

fn mostrar(item: &impl Area) {
    println!("{:.1}", item.area());
}
mostrar(&Forma::Circulo(1.0));
mostrar(&Forma::Retangulo {
    largura: 2.0,
    altura: 3.0,
});
```

## Option e Result

| Quero | [Option](/conceitos/option-em-rust) | [Result](/conceitos/result-em-rust) |
| --- | --- | --- |
| Sair se não houver | `x?` | `x?` |
| Um valor no lugar | `unwrap_or(0)` | `unwrap_or(0)` |
| O valor padrão do tipo | `unwrap_or_default()` | `unwrap_or_default()` |
| Mudar o que está dentro | `map(\|v\| …)` | `map(\|v\| …)` |
| Encadear outra que pode falhar | `and_then(…)` | `and_then(…)` |
| Trocar o erro | — | `map_err(…)` |
| Virar o outro | `ok_or("faltou")` | `ok()` |

```rust
let idade: Option<u32> = Some(20);
if let Some(i) = idade
    && i >= 18
{
    println!("maior");
}
let Some(i) = idade else {
    return;
};
println!("{i}");
```

## Textos

| Quero | Escreva |
| --- | --- |
| `&str` → `String` | `"oi".to_string()` |
| `String` → `&str` | `&nome` |
| Texto → número | `"42".parse::<i32>()` |
| Número → texto | `42.to_string()` |
| Contar letras | `nome.chars().count()` |
| Separar e juntar | `s.split(',')`, `partes.join("-")` |

## Coleções e iteradores

```rust
use std::collections::HashMap;

let mut lista = vec![3, 1, 2];
lista.push(4);
lista.sort();
lista.retain(|n| n % 2 == 0);
let primeiro = lista.first(); // Option: não quebra se vazia

let mut contagem: HashMap<&str, u32> = HashMap::new();
*contagem.entry("ana").or_default() += 1;

let pares: Vec<i32> = (1..=10).filter(|n| n % 2 == 0).map(|n| n * n).collect();
let total: i32 = pares.iter().sum();
let maior = pares.iter().max();
let tem = pares.iter().any(|n| *n > 50);
println!("{primeiro:?} {contagem:?} {total} {maior:?} {tem}");
```

| Chamada | Entrega |
| --- | --- |
| `iter()` | `&T`: só olha |
| `iter_mut()` | `&mut T`: muda no lugar |
| `into_iter()` | `T`: gasta a coleção |

## Qual ponteiro

| Preciso de | Use |
| --- | --- |
| Pôr no heap, um dono | [`Box<T>`](/conceitos/box-em-rust) |
| Vários donos, uma thread | [`Rc<T>`](/conceitos/rc-e-weak) |
| Vários donos, várias threads | [`Arc<T>`](/conceitos/arc-e-mutex-em-rust) |
| Mudar por trás de um `&`, uma thread | [`RefCell<T>`](/conceitos/refcell-em-rust) |
| Mudar por trás de um `&`, várias threads | `Mutex<T>` ou `RwLock<T>` |

## Os erros que mais aparecem

| Código | Quer dizer | Tente |
| --- | --- | --- |
| **E0382** | Usou depois de entregar | Emprestar com `&`, ou `clone()` |
| **E0499** | Dois `&mut` ao mesmo tempo | Terminar um antes de começar o outro |
| **E0502** | Leitura e mudança ao mesmo tempo | Copiar o que leu antes de mudar |
| **E0505** | Entregou algo ainda emprestado | Usar o empréstimo antes |
| **E0597** | O dono sumiu antes do empréstimo | Criar o dono num bloco mais de fora |
| **E0106** | Falta dizer o [lifetime](/conceitos/lifetimes) | Devolver o valor, e não a referência |
| **E0308** | Tipo diferente do esperado | Ver se sobrou um `;` no fim |
| **E0277** | Falta um trait | `derive`, ou outro tipo |
| **E0004** | O `match` esqueceu um caso | Incluir o caso |

`rustc --explain E0382` conta a história inteira de cada um.

> [!atencao] Leia o help primeiro
>
> A última parte da mensagem do compilador costuma trazer o conserto pronto. Antes de procurar na internet, role até o `help`.
