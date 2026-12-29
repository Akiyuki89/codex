> [!definicao]
>
> **Varargs** é um parâmetro que aceita **qualquer quantidade** de valores do mesmo tipo. Escreve-se com três pontos: `int... numeros`. Dentro do método, ele é um array.

> [!analogia] A sacola da feira
>
> A **caixinha de ovos** pede exatamente doze. Já a **sacola** aceita o que vier: duas maçãs, dez, nenhuma. O feirante não pergunta “quantas você vai levar?” antes de abrir a sacola. Você vai pondo e, no fim, entrega **a sacola**, e não cada maçã na mão dele.

```animacao
sacola-da-feira-java
```

## Quantos quiser

```java Sacola.java
void main() {
    IO.println(somar(7, 5));
    IO.println(somar(7, 5, 3, 10));
    IO.println(somar(7));
    IO.println(somar());
}

int somar(int... valores) {
    int total = 0;
    for (int valor : valores) {
        total += valor;
    }
    return total;
}
```

Rodando com `java Sacola.java`:

```text saída
12
25
7
0
```

Sem os três pontos, você precisaria de um método para dois números, outro para três, outro para quatro. Ou de criar um array a cada chamada.

## Junto com outros parâmetros

```java Pedido.java
void main() {
    anotar("Bia", "coxinha", "suco");
    anotar("Rui", "bolo");
    anotar("Ana");
}

void anotar(String cliente, String... itens) {
    IO.println(cliente + ": " + itens.length + " item(ns) " + String.join(", ", itens));
}
```

Rodando com `java Pedido.java`:

```text saída
Bia: 2 item(ns) coxinha, suco
Rui: 1 item(ns) bolo
Ana: 0 item(ns) 
```

O primeiro texto é o cliente. **Tudo que vier depois** vai para a sacola. É por isso que ela precisa ser a **última**: se viesse no começo, o Java não saberia onde parar.

## Já tem um array? Também serve

```java Pronto.java
void main() {
    int[] gastos = {10, 20, 30};
    IO.println(somar(gastos));
}

int somar(int... valores) {
    int total = 0;
    for (int valor : valores) total += valor;
    return total;
}
```

Rodando com `java Pronto.java`:

```text saída
60
```

## Onde você já viu

`String.format("%s tem %d", nome, idade)` recebe um molde e quantos valores você quiser. `String.join` e `List.of` funcionam do mesmo jeito. Já `Math.max` aceita só **dois** números. Para achar o maior de vários, um varargs seu resolve:

```java Maior.java
void main() {
    IO.println(maior(4, 9, 2, 7));
}

int maior(int primeiro, int... resto) {
    int campeao = primeiro;
    for (int n : resto) campeao = Math.max(campeao, n);
    return campeao;
}
```

Rodando com `java Maior.java`:

```text saída
9
```

O `primeiro` separado é esperto: obriga a mandar **pelo menos um**. Qual seria o maior de nenhum número?

| Situação | Use |
| --- | --- |
| Quantidade fixa e pequena | Parâmetros comuns |
| “Um ou mais” | `tipo primeiro, tipo... resto` |
| Já é uma lista no programa | Receba a lista |

- [ ] Sei que chega um array
- [ ] Penso no caso de **nenhum** valor
- [ ] Deixo o varargs por último

> [!nao] Usar para esconder parâmetros diferentes
>
> `criar(String... dados)`, em que o primeiro é nome e o segundo é telefone, compila com qualquer coisa. Dê um nome a cada um.

> [!atencao] Passar null
>
> `somar((int[]) null)` entrega **null** no lugar da sacola, e o `for` cai. Raro, mas acontece com valores que vêm de fora.
