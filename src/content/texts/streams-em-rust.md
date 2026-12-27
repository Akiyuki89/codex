> [!definicao]
>
> Um **stream** é um [iterador](/conceitos/iteradores-em-rust) **assíncrono**: entrega um item por vez, e o próximo pode **demorar**. Mensagens de um canal, linhas da rede e páginas de uma API são streams.

> [!analogia] A esteira de malas do aeroporto
>
> As malas não chegam todas juntas. Você fica ali, e **uma aparece**, depois outra. Entre uma e outra, dá para olhar o celular. Quando a esteira desliga, acabou.

```animacao
esteira-de-malas-rust
```

## Percorrer

```rust src/main.rs
use std::time::Duration;
use tokio_stream::{StreamExt, wrappers::IntervalStream};

#[tokio::main]
async fn main() {
    let relogio = tokio::time::interval(Duration::from_millis(5));
    let mut malas = IntervalStream::new(relogio).take(3);

    let mut n = 0;
    while let Some(_instante) = malas.next().await {
        n += 1;
        println!("mala {n}");
    }
    println!("esteira desligada");
}
```

```text
mala 1
mala 2
mala 3
esteira desligada
```

Ainda não existe `for await` na linguagem. O `while let` faz o papel.

| | Iterador | Stream |
| --- | --- | --- |
| Próximo | `next()` | `next().await` |
| Laço | `for x in it` | `while let Some(x) = s.next().await` |
| Traz os métodos | A linguagem | `use …::StreamExt` |

## Adaptar

```rust src/main.rs
use tokio_stream::{self as stream, StreamExt};

#[tokio::main]
async fn main() {
    let pesos = stream::iter([12, 31, 8, 25]);
    let pesadas: Vec<String> = pesos
        .filter(|kg| *kg > 20)
        .map(|kg| format!("{kg} kg"))
        .collect()
        .await;
    println!("{pesadas:?}");
}
```

```text
["31 kg", "25 kg"]
```

São os mesmos [adaptadores](/conceitos/adaptadores-de-iteradores) de sempre. No fim, o `.await`, porque juntar tudo pode levar tempo.

## De um canal para um stream

```rust src/main.rs
use tokio::sync::mpsc;
use tokio_stream::{StreamExt, wrappers::ReceiverStream};

#[tokio::main]
async fn main() {
    let (envia, recebe) = mpsc::channel(4);
    tokio::spawn(async move {
        for n in 1..=5 {
            envia.send(n).await.unwrap();
        }
    });
    let soma = ReceiverStream::new(recebe)
        .fold(0, |total, n| total + n)
        .await;
    println!("{soma}");
}
```

```text
15
```

## Vários ao mesmo tempo, com um teto

Esta é a receita mais valiosa daqui. “Consulte 6 endereços, **no máximo 3 por vez**”, com a crate `futures`:

```rust src/main.rs
use futures::{StreamExt, stream};
use std::time::Duration;
use tokio::time::{Instant, sleep};

async fn consultar(id: u32) -> u32 {
    sleep(Duration::from_millis(100)).await;
    id * 10
}

#[tokio::main]
async fn main() {
    let inicio = Instant::now();
    let mut respostas: Vec<u32> = stream::iter(1..=6)
        .map(consultar)
        .buffer_unordered(3)
        .collect()
        .await;
    respostas.sort();
    println!("{respostas:?}");
    println!(
        "levou cerca de {} rodadas de 100 ms",
        inicio.elapsed().as_millis() / 100
    );
}
```

```text
[10, 20, 30, 40, 50, 60]
levou cerca de 2 rodadas de 100 ms
```

Uma por vez, seriam seis rodadas. `buffer_unordered` entrega **conforme terminam**; `buffered` mantém a ordem original.

## Criar um stream do zero

Para “busque a próxima página até acabar”, `stream::unfold` guarda o estado entre um item e outro:

```rust src/main.rs
use futures::{StreamExt, stream};

async fn buscar_pagina(numero: u32) -> Option<Vec<String>> {
    (numero <= 2).then(|| vec![format!("item {numero}a"), format!("item {numero}b")])
}

#[tokio::main]
async fn main() {
    let paginas = stream::unfold(1, |n| async move {
        let itens = buscar_pagina(n).await?;
        Some((itens, n + 1)) // o que entrega, e o próximo estado
    });
    let tudo: Vec<String> = paginas.flat_map(stream::iter).collect().await;
    println!("{tudo:?}");
}
```

```text
["item 1a", "item 1b", "item 2a", "item 2b"]
```

Quem consome pode parar na primeira página, e a segunda **nem é buscada**.

> [!nao] Stream para uma lista pronta
>
> Se os dados já estão num `Vec`, um `for` comum resolve. Stream só faz sentido quando existe espera **entre** os itens.

> [!atencao] Dois StreamExt
>
> `futures` e `tokio-stream` têm cada uma a sua `StreamExt`, com métodos quase iguais. Importar as duas no mesmo arquivo dá erro de ambiguidade. `buffer_unordered` só existe na `futures`.
