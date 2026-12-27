> [!definicao]
>
> Um **adaptador** recebe um [iterador](/conceitos/iteradores-em-rust) e devolve **outro**, com um passo a mais: filtrar, transformar, cortar. Encadeando vários, você monta uma linha de produção.

> [!analogia] A esteira da fábrica de suco
>
> A laranja entra na esteira. Um posto **descarta** as verdes, outro **espreme**, outro **conta** até dez garrafas. Cada laranja percorre a esteira toda. Não há um monte de laranjas espremidas esperando no meio do caminho.

```animacao
esteira-de-suco-rust
```

## Escolher e transformar

```rust
let precos = [120, 35, 80, 15, 200];

let com_desconto: Vec<i32> = precos
    .iter()
    .filter(|p| **p >= 50) // fica quem passa
    .map(|p| p - p / 10) // muda cada um
    .collect(); // junta
println!("{com_desconto:?}");
```

```text
[108, 72, 180]
```

Leia de cima para baixo, como uma receita.

## O caminho de um item

```rust
let total: i32 = [1, 2, 3, 4]
    .into_iter()
    .inspect(|n| print!("entra {n}; "))
    .filter(|n| n % 2 == 0)
    .inspect(|n| print!("passa {n}; "))
    .map(|n| n * 100)
    .sum();
println!("\ntotal {total}");
```

```text
entra 1; entra 2; passa 2; entra 3; entra 4; passa 4; 
total 600
```

O 2 fez a viagem inteira antes de o 3 entrar. `inspect` só espia, e é ótimo para entender uma corrente.

## As peças mais usadas

| Peça | Faz |
| --- | --- |
| `enumerate()` | Junta a posição: `(0, item)` |
| `zip(outro)` | Anda em dois ao mesmo tempo |
| `take(n)`, `skip(n)` | Pega ou pula os primeiros |
| `rev()` | De trás para frente |
| `chain(outro)` | Emenda outro no fim |
| `flat_map(f)` | Cada item vira vários |
| `filter_map(f)` | Transforma e descarta os `None` |

```rust
let nomes = ["Ana", "Bia"];
let notas = [9, 7];
for (nome, nota) in nomes.iter().zip(notas) {
    print!("{nome}={nota} ");
}
println!();

let numeros: Vec<i32> = "4 x 8 9y 2"
    .split(' ')
    .filter_map(|t| t.parse().ok())
    .collect();
println!("{numeros:?}");

let letras: Vec<char> = ["oi", "eu"].iter().flat_map(|p| p.chars()).collect();
println!("{letras:?}");
```

```text
Ana=9 Bia=7 
[4, 8, 2]
['o', 'i', 'e', 'u']
```

## fold: acumular do seu jeito

`sum` e `max` são casos prontos. O `fold` é o geral: um valor inicial e uma regra para juntar o próximo:

```rust
let frase = ["devolver", "o", "livro"]
    .iter()
    .fold(String::from(">"), |acumulado, palavra| {
        format!("{acumulado} {palavra}")
    });
println!("{frase}");
```

```text
> devolver o livro
```

## Tudo ou nada

Se cada passo pode falhar, o `collect` sabe juntar num `Result`: ou vem a lista inteira, ou o **primeiro erro**.

```rust
let bons: Result<Vec<i32>, _> = "1,2,3".split(',').map(str::parse::<i32>).collect();
let ruins: Result<Vec<i32>, _> = "1,dois,3".split(',').map(str::parse::<i32>).collect();
println!("{bons:?}");
println!("{ruins:?}");
```

```text
Ok([1, 2, 3])
Err(ParseIntError { kind: InvalidDigit })
```

## Separar em dois grupos

```rust
let (pares, impares): (Vec<i32>, Vec<i32>) = (1..=6).partition(|n| n % 2 == 0);
println!("{pares:?} {impares:?}");
```

```text
[2, 4, 6] [1, 3, 5]
```

> [!nao] Correntes de quinze peças
>
> Passou de cinco ou seis, dê nome às etapas com `let`, ou volte ao `for`. O programa roda na mesma velocidade, porque os [adaptadores não custam nada a mais](/conceitos/custo-zero-em-rust). O leitor agradece.

> [!atencao] Mais peças na itertools
>
> A crate `itertools` acrescenta o que falta na biblioteca padrão: `join`, `sorted`, `unique`, `chunk_by`, `tuple_windows`. É uma das mais usadas do ecossistema.
