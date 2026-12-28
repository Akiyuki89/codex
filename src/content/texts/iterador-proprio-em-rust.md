> [!definicao]
>
> Para criar um iterador, implemente a trait **`Iterator`** no seu tipo e escreva **um** método: `next`. Todo o resto, `map`, `filter`, `sum`, já vem pronto.

> [!analogia] A caixinha de música
>
> Você constrói só o **mecanismo** que toca a próxima nota. A partir daí, qualquer pessoa pode girar devagar, rápido, parar no meio ou gravar a música toda. O mecanismo é o `next`.

```animacao
caixinha-de-musica-rust
```

## Só o next

```rust src/main.rs
struct Contagem {
    atual: u32,
}

impl Iterator for Contagem {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.atual == 0 {
            return None;
        }
        self.atual -= 1;
        Some(self.atual + 1)
    }
}

fn main() {
    for n in (Contagem { atual: 3 }) {
        print!("{n}... ");
    }
    println!("já!");

    let soma: u32 = Contagem { atual: 10 }.filter(|n| n % 2 == 0).sum();
    println!("{soma}");
}
```

```text
3... 2... 1... já!
30
```

- **`type Item = u32`** — o tipo do que ele entrega. É um [tipo associado](/conceitos/tipos-associados-em-rust).
- **`&mut self`** — cada puxão muda o estado: por isso o `mut`.
- **`None`** — acabou.

Você não escreveu `filter` nem `sum`. Eles vêm com a trait.

## Fazer a sua coleção funcionar no for

Uma playlist **não é** um iterador: ela **tem** itens. Para ela, use `IntoIterator`, que responde “como se percorre isto?”:

```rust src/main.rs
struct Playlist {
    musicas: Vec<String>,
}

impl<'a> IntoIterator for &'a Playlist {
    type Item = &'a String;
    type IntoIter = std::slice::Iter<'a, String>;

    fn into_iter(self) -> Self::IntoIter {
        self.musicas.iter()
    }
}

fn main() {
    let lista = Playlist {
        musicas: vec!["Aquarela".into(), "Construção".into()],
    };
    for musica in &lista {
        println!("{musica}");
    }
    println!("ainda tenho {}", lista.musicas.len());
}
```

```text
Aquarela
Construção
ainda tenho 2
```

O `for` chama `into_iter` por baixo. Como foi implementado para `&Playlist`, percorrer não consome.

## Sem criar um tipo

Para algo rápido, há duas fábricas prontas:

```rust
let potencias: Vec<u32> = std::iter::successors(Some(1_u32), |n| n.checked_mul(10))
    .take(5)
    .collect();
println!("{potencias:?}");

let (mut a, mut b) = (0, 1);
let fibonacci = std::iter::from_fn(move || {
    let atual = a;
    (a, b) = (b, a + b);
    Some(atual)
});
println!("{:?}", fibonacci.take(10).collect::<Vec<i32>>());
```

```text
[1, 10, 100, 1000, 10000]
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

- **`successors`** — o próximo depende do anterior.
- **`from_fn`** — uma [closure](/conceitos/closures-em-rust) que guarda o próprio estado.

## Devolver um iterador

```rust src/main.rs
fn uteis(texto: &str) -> impl Iterator<Item = &str> {
    texto
        .lines()
        .map(str::trim)
        .filter(|l| !l.is_empty() && !l.starts_with('#'))
}

fn main() {
    let config = "# cores\nfundo = roxo\n\n  letra = branca  \n";
    for linha in uteis(config) {
        println!("[{linha}]");
    }
}
```

```text
[fundo = roxo]
[letra = branca]
```

`impl Iterator<Item = &str>` quer dizer “algum iterador que entrega `&str`”. Quem chama decide se quer todos, só o primeiro ou contar, e nenhuma lista é montada à toa.

## Quando vale a pena

> [!sim] Crie um iterador
>
> Para ler páginas de uma API, sequências calculadas, itens de uma estrutura sua. Quem usa ganha uma interface que já conhece.

> [!nao] Não precisa
>
> Se os dados já estão num `Vec`, devolva um [slice](/conceitos/slices-em-rust) `&[T]`. Ele já se percorre sozinho.

> [!atencao] Avise o tamanho
>
> Implementar também `size_hint` diz quantos itens faltam. O `collect` usa essa informação para reservar o espaço certo de uma vez.
