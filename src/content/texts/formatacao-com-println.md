> [!definicao]
>
> `println!` escreve um texto com **lacunas**. Cada `{}` é uma lacuna, preenchida por um valor. Depois dos dois-pontos, você diz **como** o valor aparece.

> [!analogia] O convite com espaços em branco
>
> “Querido ______, sua mesa é a ____.” A gráfica imprime o molde uma vez. Você só preenche. E o molde ainda diz o tamanho de cada espaço, para tudo ficar alinhado.

```animacao
convite-com-lacunas-rust
```

## Preencher as lacunas

```rust
let nome = "Ana";
let mesa = 7;
println!("Querida {nome}, sua mesa é a {mesa}."); // pelo nome
println!("Mesa {}, {}.", mesa, nome); // pela ordem
println!("Chaves de verdade: {{assim}}"); // dobre as chaves
```

```text
Querida Ana, sua mesa é a 7.
Mesa 7, Ana.
Chaves de verdade: {assim}
```

Dentro das chaves entra só um **nome** de variável. Para uma conta ou uma chamada, use a ordem: `println!("{}", mesa + 1)`.

## Casas, largura e zeros

```rust
let preco = 1234.5;
println!("[{preco:.2}]"); // duas casas
println!("[{preco:10.2}]"); // largura 10
println!("[{:<8}] [{:>8}] [{:^8}]", "esq", "dir", "meio");
println!("[{:05}] [{:*^9}]", 42, "oi"); // zeros e enfeite
println!("[{:x}] [{:#b}]", 255, 5); // hexadecimal e binário
```

```text
[1234.50]
[   1234.50]
[esq     ] [     dir] [  meio  ]
[00042] [***oi****]
[ff] [0b101]
```

| Código | Faz |
| --- | --- |
| `.2` | Duas casas decimais |
| `10` | Largura mínima de 10 |
| `<`, `>`, `^` | Alinha à esquerda, à direita, no centro |
| `05` | Completa com zeros até 5 |
| `+` | Mostra o sinal, mesmo no positivo |

## Uma tabela

```rust
let itens = [("Caderno", 18.9), ("Caneta", 3.5), ("Mochila", 149.0)];
for (nome, preco) in itens {
    println!("{nome:<10} R$ {preco:>7.2}");
}
```

```text
Caderno    R$   18.90
Caneta     R$    3.50
Mochila    R$  149.00
```

O ponto decimal é fixo. Para sair “R$ 18,90”, troque o ponto você mesmo ou use uma crate de idiomas.

## Para quem usa e para quem programa

`{}` pede uma versão bonita. `{:?}`, de *debug*, mostra o valor por dentro. Listas só têm a segunda:

```rust
let nomes = vec!["Ana", "Bia"];
println!("{nomes:?}");
println!("{nomes:#?}"); // uma por linha
```

```text
["Ana", "Bia"]
[
    "Ana",
    "Bia",
]
```

Para os seus tipos, `{:?}` vem com [derive](/conceitos/derive-em-rust), e `{}` você ensina com [Display](/conceitos/display-em-rust).

## Espiar com dbg!

```rust
let preco = 40;
let total = dbg!(preco * 3) + 5;
println!("{total}");
```

```text
[src/main.rs:3:13] preco * 3 = 120
125
```

O `dbg!` mostra o arquivo, a linha, a **conta** e o resultado, e ainda devolve o valor para a expressão continuar. Apague antes de entregar.

## Tela normal e tela de erros

`println!` escreve na saída normal. `eprintln!` escreve na saída de **erros**. Em ferramentas de terminal, use a segunda para avisos: assim o resultado pode ir para um arquivo sem se misturar com eles.

> [!atencao] Muitas linhas ficam lentas
>
> Cada `println!` tranca e destranca a saída. Para escrever centenas de milhares de linhas, use um `BufWriter`, mostrado em [arquivos](/conceitos/arquivos-em-rust).
