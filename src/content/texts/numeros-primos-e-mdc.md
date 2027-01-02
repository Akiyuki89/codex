> [!definicao]
>
> Um **número primo** é um inteiro maior que 1 que só pode ser dividido por 1 e por ele mesmo. Todo inteiro maior que 1 é primo ou é um **produto de primos**.

> [!analogia] Peças de montar
>
> Os primos são as peças básicas: não dá para quebrá-las. Todo outro número é uma construção: $12 = 2 \cdot 2 \cdot 3$. E há uma garantia de fábrica: para cada número existe **uma única** lista de peças. Ninguém monta o 12 com um 5 no meio.

```figura
titulo: Por que o 12 forma retângulos, e o 7 não
plano: -0.4 12.6 -0.9 4.5
altura: 230
eixos: nenhum
passo: 12 quadradinhos em 3 fileiras de 4.
retangulo verde: 1 0 4 3
segmento neutro: 2 0 2 3
segmento neutro: 3 0 3 3
segmento neutro: 4 0 4 3
segmento neutro: 1 1 5 1
segmento neutro: 1 2 5 2
texto verde: 8.5 1.5 | 12 = 3 · 4
passo: Ou em 2 fileiras de 6.
retangulo verde: 1 0 6 2
segmento neutro: 2 0 2 2
segmento neutro: 3 0 3 2
segmento neutro: 4 0 4 2
segmento neutro: 5 0 5 2
segmento neutro: 6 0 6 2
segmento neutro: 1 1 7 1
texto verde: 9.5 1 | 12 = 2 · 6
passo: O 7 só cabe em uma fileira única. É primo.
retangulo lilas: 1 0 7 1
segmento neutro: 2 0 2 1
segmento neutro: 3 0 3 1
segmento neutro: 4 0 4 1
segmento neutro: 5 0 5 1
segmento neutro: 6 0 6 1
segmento neutro: 7 0 7 1
texto lilas: 10.2 0.5 | 7 = 1 · 7
```

> [!nao] O 1 não é primo
>
> Ele tem um divisor só. E, se fosse primo, a lista de peças deixaria de ser única: $6 = 2 \cdot 3 = 1 \cdot 2 \cdot 3 = 1 \cdot 1 \cdot 2 \cdot 3$. Já o **2** é primo, e é o único par.

## Descobrir se é primo

Teste divisores só até a **raiz quadrada**. Se $n = a \cdot b$, os dois não podem ser maiores que $\sqrt{n}$: o produto passaria de $n$.

**97 é primo?** $\sqrt{97} \approx 9,8$. Teste os primos até 9:

```conta
Quatro divisões e acabou
97 = 2 \cdot 48 + 1 | não é par
97 = 3 \cdot 32 + 1 | sobra 1
97 = 5 \cdot 19 + 2 | sobra 2
97 = 7 \cdot 13 + 6 | sobra 6
11^2 = 121 > 97 | o próximo primo já passou da raiz: 97 **é primo**
```

**91 é primo?** $\sqrt{91} \approx 9,5$. Por 7: $91 = 7 \cdot 13$. **Não** é, e engana muita gente.

Para achar todos até um limite, use o **crivo de Eratóstenes**: escreva os números e risque os múltiplos de 2, depois os de 3, os de 5, os de 7… Os que sobram são primos.

Os primos até 50: **2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43 e 47**.

## Desmontar em primos

Divida pelo menor primo possível até chegar a 1:

$$
360 \xrightarrow{\div 2} 180 \xrightarrow{\div 2} 90 \xrightarrow{\div 2} 45 \xrightarrow{\div 3} 15 \xrightarrow{\div 3} 5 \xrightarrow{\div 5} 1
$$

$$
360 = 2^3 \cdot 3^2 \cdot 5
$$

De brinde, a **quantidade de divisores**: some 1 a cada expoente e multiplique.

```conta
Por que somar 1 a cada expoente
2^a \cdot 3^b \cdot 5^c | todo divisor de 360 usa só essas peças
a = 0, 1, 2, 3 | quantos 2 levar: **4** escolhas
b = 0, 1, 2 | quantos 3: 3 escolhas
c = 0, 1 | quantos 5: 2 escolhas
4 \cdot 3 \cdot 2 = 24 | as escolhas se multiplicam: 24 divisores
```

## MDC e MMC

- **MDC:** o **maior** número que divide os dois.
- **MMC:** o **menor** número positivo que é múltiplo dos dois.

Com $24 = 2^3 \cdot 3$ e $36 = 2^2 \cdot 3^2$:

| | Regra | Resultado |
| --- | --- | --- |
| MDC | primos comuns, **menor** expoente | $2^2 \cdot 3 = 12$ |
| MMC | todos os primos, **maior** expoente | $2^3 \cdot 3^2 = 72$ |

E um atalho que liga os dois:

$$
\mdc(a, b) \cdot \mmc(a, b) = a \cdot b
$$

```conta
Por que vale, com 24 e 36
24 = 2^3 \cdot 3^1 \qquad 36 = 2^2 \cdot 3^2 | os dois desmontados
\mdc = 2^2 \cdot 3^1 \qquad \mmc = 2^3 \cdot 3^2 | o menor expoente vai para um, o maior, para o outro
\mdc \cdot \mmc = 2^{2 + 3} \cdot 3^{1 + 2} | os mesmos expoentes, só trocados de lugar
24 \cdot 36 = 2^{3 + 2} \cdot 3^{1 + 2} | a soma é a mesma
12 \cdot 72 = 864 = 24 \cdot 36 | confira
```

### Qual dos dois o problema pede?

**Repartir em partes iguais, o maior possível: MDC.** Tenho 24 canetas e 36 lápis e quero montar kits idênticos, sem sobra. No máximo **12** kits, com 2 canetas e 3 lápis.

**Coincidir de novo: MMC.** Um ônibus passa a cada 24 minutos, e outro, a cada 36. Passaram juntos agora. Quando de novo? Em **72** minutos.

> [!sim] Um cheque rápido
>
> O MDC é menor ou igual aos dois números. O MMC é maior ou igual. Se a sua resposta para o ônibus deu 12 minutos, foi o MDC.

## O método de Euclides

Fatorar números grandes é lento. Euclides escreveu, por volta de 300 a.C., um jeito que quase não faz conta:

$$
\mdc(a, b) = \mdc(b, \text{ resto de } a \div b)
$$

Repita até o resto ser zero. **MDC de 252 e 105:**

```conta
Dividir, descer, repetir
252 = 105 \cdot 2 + 42 | o resto é 42: agora o par é (105, 42)
105 = 42 \cdot 2 + 21 | o resto é 21: o par é (42, 21)
42 = \verde{21} \cdot 2 + 0 | resto zero: pare
\mdc(252, 105) = \verde{21} | o último resto que não é zero
252 = 21 \cdot 12 \qquad 105 = 21 \cdot 5 | prova: divide os dois, e 12 e 5 não têm fator comum
```

O último resto que não é zero é a resposta: $\verde{21}$.

```figura
titulo: O maior quadrado que ladrilha 252 por 105
plano: -10 262 -30 125
altura: igual
eixos: nenhum
passo: O chão tem 252 por 105. Cabem 2 quadrados de 105.
retangulo neutro: 0 0 252 105
retangulo verde: 0 0 105 105 | 105 @ 52 52
retangulo verde: 105 0 105 105 | 105 @ 157 52
passo: Sobra uma faixa de 42 por 105. Cabem 2 quadrados de 42.
retangulo neutro: 0 0 210 105
retangulo lilas: 210 0 42 42 | 42 @ 231 21
retangulo lilas: 210 42 42 42 | 42 @ 231 63
passo: Sobra 42 por 21. Cabem 2 quadrados de 21, sem sobra.
retangulo neutro: 0 0 210 105
retangulo neutro: 210 0 42 84
retangulo ambar: 210 84 21 21
retangulo ambar: 231 84 21 21
texto ambar: 231 115 | 21 e 21
passo: O quadrado de 21 cobre o chão inteiro. É o MDC.
retangulo ambar: 0 0 252 105 | 12 por 5 ladrilhos de 21 @ 126 52
```

## Primos entre si

Dois números são **primos entre si** quando o MDC é 1. Eles não precisam ser primos: 8 e 15 não são, mas não têm nenhum fator em comum. Uma fração está simplificada quando o de cima e o de baixo são primos entre si.

## Indo mais fundo: por que Euclides funciona

Escreva $a = bq + r$. Se $d$ divide $a$ e $b$, divide também $a - bq = r$. E se $d$ divide $b$ e $r$, divide $bq + r = a$. Logo, os divisores comuns de $(a, b)$ e de $(b, r)$ são **os mesmos**, e o maior deles também. Como o resto diminui a cada passo e não fica negativo, o processo acaba.

Voltando pelas contas, o MDC sempre pode ser escrito como uma combinação dos dois números, a **identidade de Bézout**:

```conta
Subir de volta
21 = 105 - 42 \cdot 2 | da segunda divisão
42 = 252 - 105 \cdot 2 | da primeira
21 = 105 - (252 - 105 \cdot 2) \cdot 2 | troque o 42
21 = 105 - 2 \cdot 252 + 4 \cdot 105 | distribua o $-2$
21 = 5 \cdot 105 - 2 \cdot 252 | junte: $525 - 504 = 21$
```

É assim que se acha o inverso na [aritmética modular](/conceitos/aritmetica-modular).

**Quantos primos há?** Infinitos, como mostra a [prova de Euclides](/conceitos/tipos-de-demonstracao). Mas eles rareiam: perto de um número $n$ grande, cerca de 1 em cada $\ln n$ é primo. E um mistério continua aberto desde 1742: todo par maior que 2 é soma de dois primos? É a **conjectura de Goldbach**. Já foi conferida até números gigantescos, e ninguém a provou.

## Treine

**1.** Decomponha 84 em primos e diga quantos divisores ele tem.

> [!resposta] Ver a resposta
>
> $84 \div 2 = 42$, $42 \div 2 = 21$, $21 \div 3 = 7$ e $7 \div 7 = 1$.
>
> **$84 = 2^2 \cdot 3 \cdot 7$**.
>
> Some 1 a cada expoente: $(2 + 1)(1 + 1)(1 + 1)$ = **12** divisores.

**2.** Ache o MDC de 414 e 662 pelo método de Euclides.

> [!resposta] Ver a resposta
>
> $662 = 414 \cdot 1 + 248$ e $414 = 248 \cdot 1 + 166$.
>
> $248 = 166 \cdot 1 + 82$ e $166 = 82 \cdot 2 + 2$.
>
> $82 = 2 \cdot 41 + 0$: resto zero. MDC: **2**.

**3.** Três luzes piscam a cada 4, 6 e 10 segundos. Piscaram juntas agora. Quando de novo?

> [!resposta] Ver a resposta
>
> Coincidir de novo é MMC. $4 = 2^2$, $6 = 2 \cdot 3$ e $10 = 2 \cdot 5$.
>
> Todos os primos, com o maior expoente: $2^2 \cdot 3 \cdot 5$.
>
> **60 segundos**. Prova: $60 = 4 \cdot 15 = 6 \cdot 10 = 10 \cdot 6$.
