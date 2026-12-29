> [!definicao]
>
> **Reduzir** é transformar uma sequência em **um valor só**, juntando os itens **de dois em dois**. `reduce(0, (a, b) -> a + b)` é a soma.

> [!analogia] A bola de neve
>
> Você faz uma bolinha e a rola pelo quintal. A cada volta, a neve do chão **gruda na bola**. No fim, não há montinhos espalhados: há **uma** bola. O começo importa: rolar a partir de uma **pedra** deixaria uma pedra no meio para sempre.

```animacao
bola-de-neve-java
```

## A bola crescendo

```java Bola.java
void main() {
    int total = List.of(7, 5, 6).stream()
        .reduce(0, (bola, preco) -> {
            IO.println(bola + " + " + preco);
            return bola + preco;
        });
    IO.println("= " + total);
}
```

Rodando com `java Bola.java`:

```text saída
0 + 7
7 + 5
12 + 6
= 18
```

- `0` é a bola no começo. Chama-se **valor neutro**: somar zero não muda nada
- `bola` é o que já juntou; `preco` é o próximo
- O que a função devolve vira a nova `bola`

Na versão curta: `.reduce(0, Integer::sum)`.

## Para int, há mais simples

```java Simples.java
record Item(String nome, int preco, int quantos) { }

void main() {
    var pedido = List.of(new Item("coxinha", 7, 2), new Item("suco", 5, 1));

    int total = pedido.stream().mapToInt(i -> i.preco() * i.quantos()).sum();
    IO.println(total);
}
```

Rodando com `java Simples.java`:

```text saída
19
```

`mapToInt` muda a esteira para uma de `int`, que já sabe somar.

## Para dinheiro, reduce

`BigDecimal` não tem um stream próprio com `sum`. Aqui, o `reduce` brilha:

```java Dinheiro.java
void main() {
    var precos = List.of(new BigDecimal("7.50"), new BigDecimal("4.90"), new BigDecimal("0.10"));
    IO.println(precos.stream().reduce(BigDecimal.ZERO, BigDecimal::add));
}
```

Rodando com `java Dinheiro.java`:

```text saída
12.50
```

Guarde essa linha. Ela serve para todo carrinho de compras que você escrever.

## O maior, o menor

```java Maior.java
record Produto(String nome, int preco) { }

void main() {
    var cardapio = List.of(new Produto("coxinha", 7), new Produto("suco", 5));
    IO.println(cardapio.stream().max(Comparator.comparing(Produto::preco)));

    var vazio = List.<Produto>of();
    IO.println(vazio.stream().max(Comparator.comparing(Produto::preco)));
}
```

Rodando com `java Maior.java`:

```text saída
Optional[Produto[nome=coxinha, preco=7]]
Optional.empty
```

Veio embrulhado em um **Optional**. Faz sentido: qual é o mais caro de um cardápio vazio? **Nenhum**. O embrulho obriga você a pensar nisso, e tem artigo próprio logo adiante. O `reduce` sem valor inicial também devolve um.

| Quero | Uso |
| --- | --- |
| Somar `int` ou `double` | `mapToInt(...).sum()` |
| Somar dinheiro | `reduce(BigDecimal.ZERO, BigDecimal::add)` |
| O maior ou menor | `max(...)`, `min(...)` |
| Juntar textos | `collect(Collectors.joining(", "))` |
| Quantos | `count()` |

- [ ] O valor inicial é neutro
- [ ] Há algo mais simples que `reduce`?
- [ ] Pensei na lista vazia

> [!nao] Começar do valor errado
>
> Para multiplicar, o neutro é **1**. Com 0, tudo dá zero. E somar a taxa de entrega no valor inicial só parece esperto: em paralelo, ela seria somada várias vezes.

> [!atencao] Encher uma lista com reduce
>
> Dá para fazer, e é lento e confuso. Para juntar em coleção, existe `toList` e `collect`.
