> [!definicao]
>
> O **`if`** escolhe um caminho. Os **laços** repetem um bloco: **`for`** percorre uma coleção, **`while`** repete enquanto algo é verdade, e **`loop`** repete até você mandar parar.

> [!analogia] Três jeitos de subir escada
>
> “Suba **cada degrau**” é o `for`: você sabe quantos são. “Suba **enquanto** houver luz” é o `while`. “Vá subindo até eu gritar **pare**” é o `loop`. Os três sobem. Muda quem decide o fim.

```animacao
tres-jeitos-de-subir-rust
```

## if

```rust
let livros = 4;
if livros == 0 {
    println!("Estante vazia");
} else if livros < 5 {
    println!("Cabem mais");
} else {
    println!("Estante cheia");
}
```

```text
Cabem mais
```

Sem parênteses na condição, com chaves sempre. E a condição tem de ser `bool`: `if livros` não compila; escreva `if livros > 0`.

Combine com `&&` (e), `||` (ou) e `!` (não).

## for

```rust
for degrau in 1..=3 {
    println!("degrau {degrau}");
}

let frutas = ["uva", "manga", "caju"];
for (i, fruta) in frutas.iter().enumerate() {
    println!("{i}: {fruta}");
}
```

```text
degrau 1
degrau 2
degrau 3
0: uva
1: manga
2: caju
```

| Faixa | Percorre |
| --- | --- |
| `0..3` | 0, 1, 2 |
| `0..=3` | 0, 1, 2, 3 |
| `(0..3).rev()` | 2, 1, 0 |
| `(0..10).step_by(5)` | 0, 5 |

Não existe o `for (i = 0; i < n; i++)`. Percorrer direto a lista evita o erro de passar uma posição do fim. O `enumerate` entrega a posição junto, quando você precisa dela.

## while

```rust
let mut saldo = 100;
let mut meses = 0;
while saldo > 0 {
    saldo -= 30;
    meses += 1;
}
println!("Durou {meses} meses");
```

```text
Durou 4 meses
```

## loop

Repete para sempre, até um `break`. E o `break` pode **entregar um valor**:

```rust
let mut tentativa = 0;
let senha = loop {
    tentativa += 1;
    if tentativa * 7 % 5 == 1 {
        break tentativa;
    }
};
println!("Achou na tentativa {senha}");
```

```text
Achou na tentativa 3
```

É a forma certa para “tente até conseguir”, para menus e para servidores que nunca param.

## Pular e sair de dois laços

`continue` pula para a próxima volta. Para sair de um laço que está **dentro** de outro, dê nome ao de fora, com um apóstrofo:

```rust
let salas = [[3, 8, 2], [5, 0, 9], [1, 4, 6]];
'busca: for (andar, fila) in salas.iter().enumerate() {
    for (sala, pessoas) in fila.iter().enumerate() {
        if *pessoas == 0 {
            println!("Vazia: andar {andar}, sala {sala}");
            break 'busca;
        }
    }
}
```

```text
Vazia: andar 1, sala 1
```

O `*pessoas` quer dizer “o número para onde esta referência aponta”. As [referências](/conceitos/emprestimos-em-rust) chegam no próximo módulo.

> [!nao] Contar posição na mão
>
> `while i < lista.len()` com `lista[i]` funciona, e abre espaço para errar o limite. Prefira `for item in &lista`. Para filtrar e transformar, há os [iteradores](/conceitos/iteradores-em-rust).

> [!atencao] O for consome
>
> `for x in lista` gasta a lista quando ela não é copiável, como um `Vec`. Se vai usá-la depois, escreva `for x in &lista`. O porquê está em [move](/conceitos/move-em-rust).
