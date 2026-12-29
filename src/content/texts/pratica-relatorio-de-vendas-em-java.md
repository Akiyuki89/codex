> [!definicao]
>
> A Lia quer o **relatório do dia**: quanto vendeu, o que mais saiu, qual o melhor horário e o que está encalhado. Você vai responder cada pergunta com um stream.

> [!analogia] O boletim da turma
>
> A professora tem uma pilha de provas. Com **a mesma** pilha, ela responde: qual a média? Quem foi melhor? Quantos precisam de reforço? Ela não refaz as provas a cada pergunta. Só **olha a pilha de outro jeito**.

```animacao
boletim-da-turma-java
```

## O programa

```java Relatorio.java
import static java.util.stream.Collectors.*;

record Venda(String produto, int hora, int quantos, int preco) {
    int valor() { return quantos * preco; }
}

int total(List<Venda> vendas) {
    return vendas.stream().mapToInt(Venda::valor).sum();
}

Map<String, Integer> porProduto(List<Venda> vendas) {
    return vendas.stream().collect(groupingBy(Venda::produto, summingInt(Venda::quantos)));
}

List<String> ranking(List<Venda> vendas, int quantos) {
    return porProduto(vendas).entrySet().stream()
        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed()
            .thenComparing(Map.Entry.comparingByKey()))
        .limit(quantos)
        .map(e -> e.getKey() + " (" + e.getValue() + ")")
        .toList();
}

Optional<Integer> melhorHora(List<Venda> vendas) {
    return vendas.stream()
        .collect(groupingBy(Venda::hora, summingInt(Venda::valor)))
        .entrySet().stream()
        .max(Map.Entry.comparingByValue())
        .map(Map.Entry::getKey);
}

List<String> encalhados(List<Venda> vendas, List<String> cardapio) {
    var vendidos = porProduto(vendas).keySet();
    return cardapio.stream().filter(p -> !vendidos.contains(p)).toList();
}

void mostrar(String dia, List<Venda> vendas) {
    var cardapio = List.of("coxinha", "suco", "bolo", "salada", "café");
    IO.println("== " + dia + " ==");
    IO.println("Total: R$ " + total(vendas));
    IO.println("Mais vendidos: " + ranking(vendas, 3));
    IO.println("Melhor hora: " + melhorHora(vendas).map(h -> h + "h").orElse("sem vendas"));
    IO.println("Encalhados: " + encalhados(vendas, cardapio));
}

void main() {
    mostrar("segunda", List.of(
        new Venda("coxinha", 10, 4, 7), new Venda("suco", 10, 3, 5), new Venda("bolo", 12, 2, 6),
        new Venda("suco", 12, 6, 5), new Venda("café", 15, 2, 4), new Venda("coxinha", 12, 1, 7)));
    mostrar("domingo", List.of());
}
```

Rodando com `java Relatorio.java`:

```text saída
== segunda ==
Total: R$ 100
Mais vendidos: [suco (9), coxinha (5), bolo (2)]
Melhor hora: 12h
Encalhados: [salada]
== domingo ==
Total: R$ 0
Mais vendidos: []
Melhor hora: sem vendas
Encalhados: [coxinha, suco, bolo, salada, café]
```

Confira à mão: às 10h, 28 + 15 = **43**. Às 12h, 12 + 30 + 7 = **49**. Às 15h, 8. Total, 100. Bateu.

## O que reparar

| Decisão | Por quê |
| --- | --- |
| `porProduto` serve a dois métodos | A mesma conta não aparece duas vezes |
| `ranking` desempata pelo nome | Sem isso, a ordem dos empatados mudaria a cada vez |
| `melhorHora` devolve `Optional` | No domingo **não há** melhor hora |
| `encalhados` compara com o cardápio | O que não vendeu **não está** nas vendas |

O último engana muita gente. Os grupos só mostram o que existe. Para achar **ausências**, parta da lista completa.

E só `mostrar` imprime. Os outros devolvem valores, e por isso serviriam a um site ou a um teste sem mudar nada.

## Desafios

1. A venda **média** por hora, com `averagingInt`
2. O total acumulado ao longo do dia: ordene por hora e use `Gatherers.scan`
3. Compare dois dias: quais produtos venderam **mais** hoje que ontem?
4. Refaça `total` com preços em `BigDecimal`

- [ ] Conferi os números à mão
- [ ] Rodei com a lista vazia
- [ ] Cada pergunta tem o seu método

> [!nao] Um stream só para tudo
>
> Dá vontade de responder às quatro perguntas em uma passada. Com cem mil vendas, quatro passadas ainda levam milissegundos. Prefira a clareza.

> [!atencao] O dia no servidor
>
> Com milhões de vendas, quem agrupa é o **banco de dados**, com `GROUP BY`. Trazer tudo para a memória e agrupar em Java é um erro caro. A ideia é a mesma; o lugar, não.
