> [!definicao]
>
> **`IntStream`**, `LongStream` e `DoubleStream` são esteiras de **números puros**. Têm contas prontas e criam sequências sem precisar de lista.

> [!analogia] A balança da quitanda
>
> Na esteira comum, passa qualquer coisa, embrulhada em papel. Na esteira da **balança**, só passam números, sem papel. Por isso ela já mostra no visor: **total, média, maior, menor**. A esteira comum não poderia: qual é a média entre uma coxinha e um guarda-chuva?

```animacao
balanca-da-quitanda-java
```

## Contas prontas

```java Balanca.java
record Venda(String produto, int valor) { }

void main() {
    var vendas = List.of(new Venda("suco", 5), new Venda("coxinha", 7), new Venda("bolo", 6));

    IO.println("Soma: " + vendas.stream().mapToInt(Venda::valor).sum());

    var tudo = vendas.stream().mapToInt(Venda::valor).summaryStatistics();
    IO.println("Média " + tudo.getAverage() + ", de " + tudo.getMin() + " a " + tudo.getMax()
        + ", em " + tudo.getCount() + " vendas");
}
```

Rodando com `java Balanca.java`:

```text saída
Soma: 18
Média 6.0, de 5 a 7, em 3 vendas
```

`summaryStatistics` passa **uma vez** pelos dados e traz as cinco contas.

## Sequências sem lista

```java Sequencia.java
void main() {
    IO.println(IntStream.range(0, 5).boxed().toList());
    IO.println(IntStream.rangeClosed(1, 5).boxed().toList());

    IntStream.rangeClosed(1, 3)
        .mapToObj(n -> "Mesa " + n)
        .forEach(IO::println);
}
```

Rodando com `java Sequencia.java`:

```text saída
[0, 1, 2, 3, 4]
[1, 2, 3, 4, 5]
Mesa 1
Mesa 2
Mesa 3
```

| Escrito | Vai |
| --- | --- |
| `range(0, 5)` | De 0 a **4**, como o `for` |
| `rangeClosed(1, 5)` | De 1 a **5** |

## Mudar de esteira

**Passagens entre as duas**

```fluxo
Objetos para números: mapToInt
Números para objetos: mapToObj
Números embrulhados, sem mudar: boxed
```

Por que o `boxed()` antes de `toList()`? Porque lista só guarda objetos. `boxed` põe cada `int` no papel, virando `Integer`.

## Preciso da posição

Streams não dão o índice. `range` resolve:

```java Posicao.java
void main() {
    var fila = List.of("Bia", "Rui", "Ana");
    IntStream.range(0, fila.size())
        .mapToObj(i -> (i + 1) + "º " + fila.get(i))
        .forEach(IO::println);
}
```

Rodando com `java Posicao.java`:

```text saída
1º Bia
2º Rui
3º Ana
```

## Média de nada

```java Vazio.java
void main() {
    IO.println(IntStream.empty().sum());
    IO.println(IntStream.empty().average());
    IO.println(IntStream.empty().average().orElse(0));
}
```

Rodando com `java Vazio.java`:

```text saída
0
OptionalDouble.empty
0.0
```

Somar nada dá zero. A **média** de nada não existe, e por isso vem um embrulho vazio. Você decide o que mostrar.

- [ ] Usei `mapToInt` antes de somar
- [ ] Sei se o fim entra na sequência
- [ ] Decidi o que é a média de zero itens

> [!nao] Soma que estoura
>
> `IntStream.sum()` devolve `int`, e acima de dois bilhões [dá a volta](/conceitos/estouro-de-inteiros-em-java) sem avisar. Com somas grandes, `mapToLong`.

> [!atencao] Dinheiro em DoubleStream
>
> Volta o problema dos centavos que não fecham. Dinheiro é `BigDecimal` com `reduce`.
