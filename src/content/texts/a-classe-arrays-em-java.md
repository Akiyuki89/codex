> [!definicao]
>
> `Arrays`, com S no fim, é uma **classe da biblioteca padrão** cheia de métodos prontos para trabalhar com arrays. Você não precisa escrever laços para as tarefas mais comuns.

> [!analogia] O kit do confeiteiro
>
> Dá para cortar biscoito redondo com a borda de um **copo**. Funciona. Mas no armário há um **kit**: cortador, espátula, peneira, fôrma. Cada peça faz uma coisa, muito bem, e já foi testada por milhares de confeiteiros. Antes de improvisar com o copo, **abra o armário**.

```animacao
kit-do-confeiteiro-java
```

## O essencial

```java Kit.java
void main() {
    int[] notas = {7, 3, 9, 5};

    IO.println(Arrays.toString(notas));

    Arrays.sort(notas);
    IO.println(Arrays.toString(notas));

    IO.println("Menor: " + notas[0]);
    IO.println("Maior: " + notas[notas.length - 1]);
}
```

Rodando com `java Kit.java`:

```text saída
[7, 3, 9, 5]
[3, 5, 7, 9]
Menor: 3
Maior: 9
```

Depois de ordenar, o menor está no começo e o maior no fim. Repare: `sort` **mexeu no array original**. Se você precisa da ordem antiga, copie antes.

## Copiar

```java Copias.java
void main() {
    int[] fila = {10, 20, 30, 40, 50};

    int[] inteira = fila.clone();
    int[] primeiros = Arrays.copyOf(fila, 2);
    int[] meio = Arrays.copyOfRange(fila, 1, 4);

    inteira[0] = 99;
    IO.println(Arrays.toString(fila));
    IO.println(Arrays.toString(primeiros));
    IO.println(Arrays.toString(meio));
}
```

Rodando com `java Copias.java`:

```text saída
[10, 20, 30, 40, 50]
[10, 20]
[20, 30, 40]
```

`copyOfRange(fila, 1, 4)` vai da posição 1 até **antes** da 4, como o `substring` dos textos.

## Comparar

```java Iguais.java
void main() {
    int[] a = {1, 2, 3};
    int[] b = {1, 2, 3};

    IO.println(a == b);
    IO.println(a.equals(b));
    IO.println(Arrays.equals(a, b));
}
```

Rodando com `java Iguais.java`:

```text saída
false
false
true
```

Surpresa: em arrays, até o `a.equals(b)` responde se é o **mesmo objeto**. Só `Arrays.equals` olha os itens.

## Preencher e procurar

```java Procurar.java
void main() {
    int[] placar = new int[4];
    Arrays.fill(placar, 10);
    IO.println(Arrays.toString(placar));

    String[] itens = {"bolo", "coxinha", "pastel", "suco"};
    IO.println(Arrays.binarySearch(itens, "pastel"));
    IO.println(Arrays.binarySearch(itens, "pizza"));
    IO.println(Arrays.asList(itens).contains("suco"));
}
```

Rodando com `java Procurar.java`:

```text saída
[10, 10, 10, 10]
2
-4
true
```

`binarySearch` devolve a posição. Se não acha, devolve um número **negativo**. Ele é rapidíssimo, porque abre o array no meio, como quem procura uma palavra no dicionário. Por isso, **exige** que esteja ordenado. Fora de ordem, responde bobagem, sem avisar.

Para arrays pequenos, `Arrays.asList(itens).contains(...)` é simples e não exige ordem.

## Textos em ordem

```java Nomes.java
void main() {
    String[] nomes = {"rui", "Zeca", "bia", "Ana"};
    Arrays.sort(nomes);
    IO.println(Arrays.toString(nomes));
    Arrays.sort(nomes, String.CASE_INSENSITIVE_ORDER);
    IO.println(Arrays.toString(nomes));
    Arrays.sort(nomes, Comparator.reverseOrder());
    IO.println(Arrays.toString(nomes));
}
```

Rodando com `java Nomes.java`:

```text saída
[Ana, Zeca, bia, rui]
[Ana, bia, rui, Zeca]
[rui, bia, Zeca, Ana]
```

Na primeira, “Zeca” passou na frente de “bia”. O segundo valor do `sort` diz **como** comparar, e aí a ordem fica a que uma pessoa espera. O [artigo sobre textos](/conceitos/comparar-textos-em-java) explica por que maiúsculas vêm antes.

| Quero | Método |
| --- | --- |
| Mostrar | `Arrays.toString` ou `deepToString` |
| Ordenar | `Arrays.sort` |
| Comparar | `Arrays.equals` ou `deepEquals` |
| Copiar | `Arrays.copyOf`, `copyOfRange` |
| Preencher | `Arrays.fill` |

- [ ] Procuro no kit antes de escrever um laço
- [ ] Lembro que `sort` altera o original
- [ ] Só uso `binarySearch` com array ordenado

> [!nao] Reinventar a ordenação em um programa de verdade
>
> Escrever o seu próprio algoritmo é ótimo para **aprender**. No sistema da cantina, use `sort`: é rápido e muito testado.

> [!atencao] Array ou Arrays
>
> Com S, é a caixa de ferramentas, `java.util.Arrays`. Sem S, é a coisa em si. No jeito clássico, com `public class`, é preciso escrever `import java.util.Arrays;` no topo do arquivo.
