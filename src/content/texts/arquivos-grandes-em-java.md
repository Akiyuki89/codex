> [!definicao]
>
> Ler **linha a linha** é buscar um pedaço, usá-lo e **jogá-lo fora** antes de buscar o próximo. A memória gasta não depende do tamanho do arquivo.

> [!analogia] Beber do bebedouro
>
> Você está com sede e há uma caixa-d’água de mil litros no telhado. Ninguém **despeja a caixa** na sala para beber um copo. Você põe a boca na torneira e bebe **de gole em gole**. A caixa pode ter mil litros ou um milhão: o gole é do mesmo tamanho.

```animacao
beber-do-bebedouro-java
```

## A caixa inteira e o gole

Criei um arquivo com 3 milhões de vendas e dei ao programa pouca memória, 64 MB:

```java Inteiro.java
void main() throws IOException {
    var linhas = Files.readAllLines(Path.of("vendas.txt"));
    IO.println(linhas.size());
}
```

Rodando com `java Inteiro.java`:

```text saída
Exception in thread "main" java.lang.OutOfMemoryError: Java heap space
	at Inteiro.main(Inteiro.java:2)
```

```java Gole.java
void main() throws IOException {
    try (var linhas = Files.lines(Path.of("vendas.txt"))) {
        long total = linhas.mapToLong(l -> Long.parseLong(l.substring(l.indexOf(';') + 1))).sum();
        IO.println("Total: " + total);
    }
}
```

Rodando com `java Gole.java`:

```text saída
Total: 14999991
```

Mesmo arquivo, mesma memória. O primeiro quis a caixa toda. O segundo bebeu de gole em gole.

`Files.lines` devolve um **stream** preguiçoso: a próxima linha só é lida quando alguém a pede. Ele segura o arquivo aberto, e por isso vai nos parênteses do `try`.

## Com um laço

Quando a conta é mais enrolada, um `for` comum é mais claro:

```java Laco.java
void main() throws IOException {
    Map<String, Integer> porProduto = new HashMap<>();
    try (var leitor = Files.newBufferedReader(Path.of("vendas.txt"))) {
        String linha;
        while ((linha = leitor.readLine()) != null) {
            var partes = linha.split(";");
            porProduto.merge(partes[0], Integer.parseInt(partes[1]), Integer::sum);
        }
    }
    IO.println(porProduto.size() + " produtos, produto-7 vendeu " + porProduto.get("produto-7"));
}
```

Rodando com `java Laco.java`:

```text saída
500 produtos, produto-7 vendeu 30003
```

`readLine()` devolve `null` no fim do arquivo. Leia o `while` como: “pegue uma linha; enquanto vier alguma…”.

Repare no que ficou guardado: **500** totais, e não 3 milhões de linhas.

## Escrever muito

```java Escrever.java
void main() throws IOException {
    try (var escritor = Files.newBufferedWriter(Path.of("saida.txt"))) {
        for (int i = 1; i <= 100_000; i++) {
            escritor.write("linha " + i);
            escritor.newLine();
        }
    }
    IO.println(Files.size(Path.of("saida.txt")) + " bytes");
}
```

Rodando com `java Escrever.java`:

```text saída
1188895 bytes
```

O **buffer** é uma bandeja: junta várias linhas e leva ao disco de uma vez, em lugar de ir e voltar cem mil vezes.

| Tamanho | Use |
| --- | --- |
| Até alguns MB | `readString`, `readAllLines` |
| Grande, conta simples | `Files.lines` |
| Grande, conta enrolada | `newBufferedReader` |

- [ ] O recurso está nos parênteses
- [ ] Guardo o resultado, e não as linhas
- [ ] Testei com um arquivo **grande** de verdade

> [!nao] Gole que vira caixa
>
> `Files.lines(...).toList()` lê aos poucos e **junta tudo** no fim. Volta ao problema do começo.

> [!atencao] Uma linha gigante
>
> Um JSON de 5 GB pode ser **uma linha só**. Aí nem linha a linha resolve: é preciso um leitor de JSON que ande pedaço a pedaço.
