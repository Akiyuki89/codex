> [!definicao]
>
> `Vec<T>` (lê-se “véc”) é uma **lista** de itens do mesmo tipo, que pode crescer e diminuir. O `T` é o tipo dos itens: `Vec<i32>`, `Vec<String>`.

> [!analogia] O trem com vagões
>
> Engatar um vagão no **fim** do trem é rápido. Encaixar um **no meio** obriga a mover todos os de trás. E, se a plataforma ficou curta, o trem inteiro muda para uma maior. O Vec funciona assim, até na mudança de plataforma.

```animacao
trem-com-vagoes-rust
```

## Criar e mexer

```rust
let mut compras = vec!["pão", "leite"];
compras.push("café"); // no fim
compras.insert(1, "queijo"); // na posição 1
println!("{compras:?}");

let ultimo = compras.pop(); // tira do fim
compras.remove(0); // tira da posição 0
println!("{compras:?} saiu {ultimo:?}");
```

```text
["pão", "queijo", "leite", "café"]
["queijo", "leite"] saiu Some("café")
```

Uma lista vazia precisa saber o tipo. `let mut v: Vec<i32> = Vec::new();` diz às claras; muitas vezes, o primeiro `push` já basta para o compilador descobrir.

## Ler

```rust
let notas = vec![7, 9, 10];
println!("{}", notas[0]); // para o programa se não existir
println!("{:?}", notas.get(5)); // devolve None
println!("{} itens, vazia? {}", notas.len(), notas.is_empty());
```

```text
7
None
3 itens, vazia? false
```

## Percorrer

```rust
let mut precos = vec![10, 20, 30];

for p in &precos {
    print!("{p} "); // só lê
}
println!();

for p in &mut precos {
    *p += 1; // altera cada um
}
println!("{precos:?}");
```

```text
10 20 30 
[11, 21, 31]
```

| Forma | A lista depois |
| --- | --- |
| `for x in &lista` | Continua igual |
| `for x in &mut lista` | Continua, com itens alterados |
| `for x in lista` | [Foi consumida](/conceitos/move-em-rust) |

## Ordenar e limpar

```rust
let mut nomes = vec!["Caio", "ana", "Bia", "Caio"];
nomes.sort();
println!("{nomes:?}");
nomes.sort_by_key(|n| n.to_lowercase());
println!("{nomes:?}");
nomes.dedup(); // tira repetidos vizinhos
nomes.retain(|n| n.len() > 3); // fica só com quem passa
println!("{nomes:?}");
```

```text
["Bia", "Caio", "Caio", "ana"]
["ana", "Bia", "Caio", "Caio"]
["Caio"]
```

Na primeira ordem, `ana` foi para o fim, porque letras maiúsculas vêm antes das minúsculas na tabela de caracteres. Números com vírgula não têm `sort` direto; use `v.sort_by(f64::total_cmp)`.

## A plataforma do trem

O Vec reserva mais espaço do que usa. O **tamanho** é quantos itens há; a **capacidade**, quantos cabem antes da próxima mudança:

```rust
let mut v = Vec::new();
for i in 0..9 {
    v.push(i);
    print!("{}/{} ", v.len(), v.capacity());
}
println!();
```

```text
1/4 2/4 3/4 4/4 5/8 6/8 7/8 8/8 9/16 
```

Quando enche, ele dobra e muda de lugar. É por isso que o [borrow checker](/conceitos/borrow-checker) não deixa você segurar uma referência durante um `push`. Se já sabe a quantidade, reserve antes, com `Vec::with_capacity(1000)`, e evite as mudanças.

> [!sim] A escolha padrão
>
> Precisa de uma lista? Use `Vec`. Mesmo quando outra coleção parece mais esperta no papel, ter os dados lado a lado costuma ganhar na prática.

> [!atencao] Remover rápido, se a ordem não importa
>
> `remove(i)` empurra todos os seguintes. `swap_remove(i)` põe o último no lugar do que saiu, e pronto. Numa lista de milhares de itens, a diferença é grande.
