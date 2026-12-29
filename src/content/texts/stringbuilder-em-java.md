> [!definicao]
>
> `StringBuilder` é um **rascunho** de texto. Ao contrário da `String`, ele pode ser alterado: você acrescenta, tira, troca e, no fim, pede o texto pronto.

> [!analogia] Uma viagem só ao mercado
>
> A lista tem dez itens. Você pode ir ao mercado, comprar o arroz, **voltar para casa**, guardar, ir de novo, comprar o feijão, voltar… Ou pega um **carrinho**, põe tudo dentro e volta **uma vez**. O sinal de `+` dentro de uma repetição é a primeira ideia. O `StringBuilder` é o carrinho.

```animacao
uma-viagem-ao-mercado-java
```

## O básico

```java Carrinho.java
void main() {
    var nota = new StringBuilder();
    nota.append("Pedido 12\n");
    nota.append("2x Coxinha\n");
    nota.append("1x Suco");

    String pronta = nota.toString();
    IO.println(pronta);
}
```

Rodando com `java Carrinho.java`:

```text saída
Pedido 12
2x Coxinha
1x Suco
```

`append` quer dizer “acrescente”. `toString` entrega uma `String` comum.

## Dentro de uma repetição

```java Lista.java
void main() {
    var linha = new StringBuilder();
    for (int numero = 1; numero <= 5; numero++) {
        linha.append(numero).append(" ");
    }
    IO.println(linha);
}
```

Rodando com `java Lista.java`:

```text saída
1 2 3 4 5 
```

O `for` repete o que está entre as chaves. Aqui, cinco vezes. Você vai conhecê-lo no próximo módulo.

## Faz diferença?

Medi os dois jeitos, juntando 100 mil letras:

```java Medir.java
void main() {
    int vezes = 100_000;

    long inicio = System.nanoTime();
    String texto = "";
    for (int i = 0; i < vezes; i++) texto += "x";
    long comMais = (System.nanoTime() - inicio) / 1_000_000;

    inicio = System.nanoTime();
    var rascunho = new StringBuilder();
    for (int i = 0; i < vezes; i++) rascunho.append("x");
    long comBuilder = (System.nanoTime() - inicio) / 1_000_000;

    IO.println("Com +:         " + comMais + " ms");
    IO.println("StringBuilder: " + comBuilder + " ms");
    IO.println(texto.length() == rascunho.length());
}
```

Rodando com `java Medir.java`:

```text saída
Com +:         747 ms
StringBuilder: 1 ms
true
```

O número exato muda de máquina para máquina. A distância entre eles, não: com `+`, cada volta **copia tudo** de novo. Dobre a quantidade e o tempo quadruplica.

## Outros truques

```java Truques.java
void main() {
    var t = new StringBuilder("arara");
    IO.println(t.reverse());

    var lista = new StringBuilder("coxinha, suco, bolo, ");
    lista.setLength(lista.length() - 2);
    IO.println(lista);

    lista.insert(0, "Hoje: ");
    IO.println(lista);
}
```

Rodando com `java Truques.java`:

```text saída
arara
coxinha, suco, bolo
Hoje: coxinha, suco, bolo
```

- `reverse()` inverte. “Arara” é igual dos dois lados!
- `setLength` corta o fim: ótimo para tirar a última vírgula
- `insert` põe algo no meio

## Quando não precisa

`"Mesa " + mesa + ": " + total` é mais fácil de ler, e o Java já cuida bem desse caso. Use o `StringBuilder` quando há **repetição**.

E, para juntar uma lista com separador, `String.join(", ", itens)` resolve em uma linha.

**Decida**

```fluxo
Tenho os pedaços em uma lista? String.join
É uma linha com três partes? Sinal de mais
Monto aos poucos, em voltas? StringBuilder
```

- [ ] Sei usar `append` e `toString`
- [ ] Não uso `+=` com texto dentro de repetição grande
- [ ] Conheço o `String.join`

> [!nao] Trocar todo + por StringBuilder
>
> O código fica feio e não ganha nada. A diferença só aparece com muitas emendas.

> [!atencao] E o StringBuffer?
>
> É o irmão mais velho, com uma proteção para várias threads que quase nunca é necessária. Ao vê-lo em código antigo, saiba que faz o mesmo. No novo, use `StringBuilder`.
