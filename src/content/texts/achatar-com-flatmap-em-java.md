> [!definicao]
>
> **`flatMap`** transforma cada item em **vários** e junta tudo **no mesmo nível**. *Flat* é “plano”.

> [!analogia] Esvaziar as mochilas
>
> Cinco crianças, cinco mochilas, e você quer saber **todos os lápis** da turma. Pôr as cinco mochilas em cima da mesa não resolve: continuam sendo mochilas. Você precisa **virar cada uma** na mesma mesa. Agora há uma pilha só, de lápis. A mochila vazia? Não caiu nada, e tudo bem.

```animacao
esvaziar-as-mochilas-java
```

## Lista de listas

```java Mochilas.java
record Pedido(String cliente, List<String> itens) { }

void main() {
    var pedidos = List.of(
        new Pedido("Bia", List.of("suco", "coxinha")),
        new Pedido("Rui", List.of()),
        new Pedido("Ana", List.of("suco", "bolo")));

    IO.println(pedidos.stream().map(Pedido::itens).toList());
    IO.println(pedidos.stream().flatMap(p -> p.itens().stream()).toList());
    IO.println(pedidos.stream().flatMap(p -> p.itens().stream()).distinct().sorted().toList());
}
```

Rodando com `java Mochilas.java`:

```text saída
[[suco, coxinha], [], [suco, bolo]]
[suco, coxinha, suco, bolo]
[bolo, coxinha, suco]
```

Primeira linha: as mochilas em cima da mesa. Segunda: o que havia nelas. O Rui não pediu nada e não atrapalhou.

A função entregue ao `flatMap` precisa devolver um **stream**, daí o `.stream()` lá dentro.

## Os dois for

```java
for (Pedido p : pedidos) {
    for (String item : p.itens()) {
        todos.add(item);
    }
}
```

Quando você se pegar escrevendo isso, é um `flatMap`.

## Levar algo da mochila junto

E se eu quiser “cliente: item”? O nome está um nível acima. Transforme **lá dentro**, onde os dois ainda se enxergam:

```java Junto.java
record Pedido(String cliente, List<String> itens) { }

void main() {
    var pedidos = List.of(
        new Pedido("Bia", List.of("suco", "coxinha")), new Pedido("Ana", List.of("bolo")));

    pedidos.stream()
        .flatMap(p -> p.itens().stream().map(item -> p.cliente() + ": " + item))
        .forEach(IO::println);
}
```

Rodando com `java Junto.java`:

```text saída
Bia: suco
Bia: coxinha
Ana: bolo
```

O parêntese é o segredo: o `map` está **dentro** do `flatMap`, e ainda vê `p`.

## Palavras de várias linhas

```java Palavras.java
void main() {
    var linhas = List.of("a cantina abriu", "a Lia chegou");
    IO.println(linhas.stream()
        .flatMap(linha -> Arrays.stream(linha.split(" ")))
        .distinct()
        .toList());
}
```

Rodando com `java Palavras.java`:

```text saída
[a, cantina, abriu, Lia, chegou]
```

Cada linha vira várias palavras. `Arrays.stream` faz de um array um stream.

| Cada item vira | Use |
| --- | --- |
| Exatamente **um** | `map` |
| Zero ou um | `filter`, depois `map` |
| **Vários**, ou nenhum | `flatMap` |

- [ ] Reconheço o `for` dentro do `for`
- [ ] Devolvo um **stream** na função
- [ ] O que preciso do nível de cima, uso lá dentro

> [!nao] Ver Stream<Stream<...>> no erro
>
> O compilador está dizendo que você usou `map` onde precisava de `flatMap`.

> [!atencao] Três níveis
>
> Pedido, itens, ingredientes: dá para emendar dois `flatMap`. No terceiro, dê nome a um método, `ingredientesDe(pedido)`, que devolve um stream.
