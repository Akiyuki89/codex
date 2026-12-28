> [!definicao]
>
> **`Cow`** vem de *clone on write*: **copie ao escrever**. É um valor que pode ser **emprestado** ou **próprio**. Começa emprestado, de graça, e só vira cópia se alguém precisar mudar.

> [!analogia] O xerox do contrato
>
> O contrato chega, você lê. Está tudo certo? **Devolve o original**, sem gastar uma folha. Achou um erro? Só então tira um **xerox** e corrige na cópia. A maioria dos contratos nunca passa pela copiadora.

```animacao
xerox-do-contrato-rust
```

## Uma função que quase nunca muda nada

Tirar espaços repetidos de um texto. Na maioria das vezes, não há nenhum:

```rust src/main.rs
use std::borrow::Cow;

fn arrumar(texto: &str) -> Cow<'_, str> {
    if texto.contains("  ") {
        let partes: Vec<&str> = texto.split_whitespace().collect();
        Cow::Owned(partes.join(" ")) // precisou mudar
    } else {
        Cow::Borrowed(texto) // devolve o original
    }
}

fn main() {
    for t in ["tudo certo", "espaço   demais  aqui"] {
        let r = arrumar(t);
        let tipo = if matches!(r, Cow::Borrowed(_)) {
            "emprestado"
        } else {
            "cópia"
        };
        println!("{r} ({tipo})");
    }
}
```

```text
tudo certo (emprestado)
espaço demais aqui (cópia)
```

Se a função devolvesse `String`, copiaria **sempre**. Se devolvesse `&str`, não conseguiria entregar o texto corrigido. `Cow` cobre os dois casos.

Por dentro, é um [enum](/conceitos/enums-em-rust) comum:

| Variante | Guarda | Custo |
| --- | --- | --- |
| `Cow::Borrowed` | Uma referência | Nenhum |
| `Cow::Owned` | O valor próprio | Uma cópia |

O `'_` diz que a resposta pode depender do texto que entrou: é um [lifetime](/conceitos/anotacoes-de-lifetime) preenchido pelo compilador.

## Usar como se fosse texto

Quem recebe não precisa saber qual é: todos os métodos de `&str` funcionam.

```rust
use std::borrow::Cow;

let nome: Cow<str> = Cow::from("ana");
println!("{} {}", nome.len(), nome.to_uppercase());

let dono: String = nome.into_owned(); // copia só se era emprestado
println!("{dono}");
```

```text
3 ANA
ana
```

## Copiar só na hora de mexer

`to_mut` entrega um `&mut`. Se o valor era emprestado, copia **uma vez**, na primeira alteração:

```rust src/main.rs
use std::borrow::Cow;

fn sem_negativos(valores: &mut Cow<'_, [i32]>) {
    for i in 0..valores.len() {
        if valores[i] < 0 {
            valores.to_mut()[i] = 0;
        }
    }
}

fn main() {
    let bons = [1, 2, 3];
    let mistos = [1, -2, -3];
    for lista in [&bons, &mistos] {
        let mut c = Cow::Borrowed(&lista[..]);
        sem_negativos(&mut c);
        println!("{c:?} copiou? {}", matches!(c, Cow::Owned(_)));
    }
}
```

```text
[1, 2, 3] copiou? false
[1, 0, 0] copiou? true
```

## Onde você já vai encontrar

`String::from_utf8_lossy` devolve um `Cow`: se os bytes já são texto válido, não copia nada; se há lixo, entrega um texto novo com `�` no lugar.

```rust
println!("{}", String::from_utf8_lossy(b"tudo bem"));
println!("{}", String::from_utf8_lossy(&[79, 105, 255]));
```

```text
tudo bem
Oi�
```

> [!sim] Vale quando
>
> A mudança é **rara** e o texto é grande ou passa por ali muitas vezes: limpar entradas, escapar HTML, traduzir mensagens.

> [!nao] Não vale quando
>
> Você ainda está começando o projeto, ou muda quase sempre. Devolva `String` e siga. `Cow` é otimização, e otimização se faz depois de [medir](/conceitos/profiling-em-rust).

> [!atencao] Uma ideia maior
>
> “Copiar ao escrever” aparece em todo canto: no `fork` do Linux, nas camadas do Docker, em bancos de dados. O artigo [copy-on-write](/conceitos/copy-on-write) mostra a ideia fora do Rust.
