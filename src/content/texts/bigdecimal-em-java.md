> [!definicao]
>
> `BigDecimal` é um tipo para números com casas decimais **exatas**. É a escolha certa para dinheiro. O preço é escrever um pouco mais, porque as contas são feitas por **métodos**, e não por sinais.

> [!analogia] A balança da feira e a da farmácia
>
> A balança da **feira** diz “um quilo”, e pode ser 998 gramas. Para batata, ninguém liga. Na **farmácia**, dois miligramas a mais mudam tudo. Lá a balança é mais lenta, mais cara e **exata**. O `double` é a da feira. O `BigDecimal` é a da farmácia. Dinheiro se pesa na farmácia.

```animacao
balanca-da-farmacia-java
```

## O problema

```java Feira.java
void main() {
    double total = 0;
    total += 0.10;
    total += 0.10;
    total += 0.10;
    IO.println(total);
    IO.println(total == 0.30);
}
```

Rodando com `java Feira.java`:

```text saída
0.30000000000000004
false
```

Três moedas de dez centavos **não dão** trinta. Em uma venda, passa. Em um milhão, falta dinheiro no caixa, e ninguém acha onde.

## O jeito exato

```java Farmacia.java
void main() {
    var moeda = new BigDecimal("0.10");
    var total = moeda.add(moeda).add(moeda);
    IO.println(total);

    var coxinha = new BigDecimal("7.50");
    var conta = coxinha.multiply(BigDecimal.valueOf(3));
    var troco = new BigDecimal("50.00").subtract(conta);
    IO.println("Conta: " + conta);
    IO.println("Troco: " + troco);
}
```

Rodando com `java Farmacia.java`:

```text saída
0.30
Conta: 22.50
Troco: 27.50
```

| Conta | Escreva |
| --- | --- |
| a + b | `a.add(b)` |
| a − b | `a.subtract(b)` |
| a × b | `a.multiply(b)` |
| a ÷ b | `a.divide(b, 2, RoundingMode.HALF_UP)` |

`new` quer dizer “crie um objeto novo”. O módulo de orientação a objetos explica com calma.

## As aspas são importantes

```java Aspas.java
void main() {
    IO.println(new BigDecimal("0.1"));
    IO.println(new BigDecimal(0.1));
}
```

Rodando com `java Aspas.java`:

```text saída
0.1
0.1000000000000000055511151231257827021181583404541015625
```

Sem aspas, você entrega um `double` que **já vem errado**, e o `BigDecimal` guarda o erro com toda a fidelidade.

## Ele não muda

`total.add(moeda)` **devolve** um valor novo. O `total` continua igual:

```java Esqueceu.java
void main() {
    var total = new BigDecimal("10");
    total.add(new BigDecimal("5"));
    IO.println(total);

    total = total.add(new BigDecimal("5"));
    IO.println(total);
}
```

Rodando com `java Esqueceu.java`:

```text saída
10
15
```

A primeira soma foi feita e **jogada fora**. Guarde o resultado.

## Dividir pede decisão

Dez reais entre três pessoas dá 3,3333… sem fim. O Java não adivinha onde parar:

```java Rachar.java
void main() {
    var conta = new BigDecimal("10.00");
    var cada = conta.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP);
    var falta = conta.subtract(cada.multiply(BigDecimal.valueOf(3)));
    IO.println("Cada um: " + cada);
    IO.println("Sobrou:  " + falta);
}
```

Rodando com `java Rachar.java`:

```text saída
Cada um: 3.33
Sobrou:  0.01
```

O `2` são as casas. `HALF_UP` é o arredondamento da escola: de cinco para cima, sobe. E sobrou **um centavo**. Alguém precisa pagar por ele: normalmente, soma-se à primeira parcela.

## Comparar

```java Comparar.java
void main() {
    var a = new BigDecimal("7.5");
    var b = new BigDecimal("7.50");
    IO.println(a.equals(b));
    IO.println(a.compareTo(b) == 0);
}
```

Rodando com `java Comparar.java`:

```text saída
false
true
```

`equals` acha diferente, porque um tem uma casa e o outro, duas. `compareTo` olha só o **valor**: devolve 0 se são iguais, negativo se o primeiro é menor, positivo se é maior.

- [ ] Dinheiro no meu programa é `BigDecimal`
- [ ] Crio sempre a partir de texto
- [ ] Guardo o resultado das contas
- [ ] Comparo com `compareTo`

> [!nao] Misturar com double no caminho
>
> Uma única passagem por `double` no meio da conta traz o erro de volta. Do banco à tela, mantenha `BigDecimal`.

> [!atencao] Centavos em long também servem
>
> Muitos sistemas guardam 750 em vez de 7,50. É rápido e exato. A regra do arredondamento, porém, continua sendo problema seu.
