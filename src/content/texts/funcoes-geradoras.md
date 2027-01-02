> [!definicao]
>
> A **função geradora** de uma sequência $a_0, a_1, a_2, \dots$ é a soma

$$
G(x) = a_0 + a_1x + a_2x^2 + a_3x^3 + \cdots
$$

O número que interessa fica no **coeficiente**, e o expoente é a etiqueta.

> [!analogia] O varal de roupas
>
> Cada pregador do varal tem um número: 0, 1, 2, 3... No pregador 5 você pendura a resposta para “de quantos jeitos dá 5?”. O $x^5$ é só o pregador. Ninguém quer saber quanto vale $x$. O que se lê é a **roupa pendurada**.

```figura
titulo: Dois dados, um produto de polinômios
plano: 1.2 12.8 -0.7 7
altura: 250
eixos: x
marcas: 1 0
controle: s 2 12 7 1
leitura: soma {s}: coeficiente {6-abs(s-7)}, de um total de 36
retangulos neutro: 6-abs(x-7) 1.5 12.5 11 0.5
retangulos verde: 6-abs(x-7) s-0.5 s+0.5 1 0.5
```

## Por que multiplicar conta

Uma máquina vende balas em pacotes de 1 ou 2, e chicletes em pacotes de 1 ou 3. Levando um de cada, quantos doces ao todo?

```conta
Multiplicar termo por termo
(x + x^2)(x + x^3) | balas: 1 ou 2; chicletes: 1 ou 3
= x \cdot x + x \cdot x^3 + x^2 \cdot x + x^2 \cdot x^3 | cada termo do primeiro com cada um do segundo
= x^{1+1} + x^{1+3} + x^{2+1} + x^{2+3} | na multiplicação de potências, somam-se os expoentes
= x^2 + x^3 + x^4 + x^5 | em ordem: dá para levar 2, 3, 4 ou 5 doces, de um jeito cada
```

Pegar $x^2$ do primeiro e $x^3$ do segundo dá $x^{2+3}$: 2 balas **e** 3 chicletes, 5 doces. Multiplicar potências **soma expoentes**, e é isso que faz a contagem.

## Dois dados

Um dado é $x + x^2 + x^3 + x^4 + x^5 + x^6$. Dois dados são esse polinômio ao quadrado:

$$
x^2 + 2x^3 + 3x^4 + 4x^5 + 5x^6 + 6x^7 + 5x^8 + \cdots + x^{12}
$$

O 6 em $x^7$ diz: a soma 7 sai de **6 jeitos**, em 36.

```conta
De onde sai o 6 de $6x^7$
x^1 \cdot x^6 \qquad x^2 \cdot x^5 \qquad x^3 \cdot x^4 | o primeiro dado dá 1, 2 ou 3
x^4 \cdot x^3 \qquad x^5 \cdot x^2 \qquad x^6 \cdot x^1 | o primeiro dado dá 4, 5 ou 6
x^7 + x^7 + x^7 + x^7 + x^7 + x^7 = 6x^7 | os seis produtos têm expoente 7
```

## Exemplo: pagar 6 reais

**De quantos jeitos se pagam R\$ 6 com moedas de 1 e notas de 2?**

### 1. Moedas de 1

$1 + x + x^2 + x^3 + \cdots$

### 2. Notas de 2

$1 + x^2 + x^4 + x^6 + \cdots$

### 3. Coeficiente de $x^6$

pares (nota, moeda): $0{+}6$, $2{+}4$, $4{+}2$, $6{+}0$

### 4. Resposta

4 jeitos

## A soma infinita encolhe

Pela [série geométrica](/conceitos/serie-geometrica), a fila infinita cabe em uma fração:

```conta
Encolher a soma
G = 1 + x + x^2 + x^3 + \cdots | dê um nome à soma
xG = x + x^2 + x^3 + \cdots | multiplique tudo por $x$: a fila anda uma casa
G - xG = 1 | subtraia: tudo se cancela, menos o primeiro 1
G(1 - x) = 1 | ponha $G$ em evidência
G = \frac{1}{1 - x} | divida por $1 - x$
```

Assim, a função do troco é $\frac{1}{(1-x)(1-x^2)}$. E, com $n$ sabores de sorvete:

$$
\frac{1}{(1-x)^n} = \sum_{p} \binom{n+p-1}{p}x^p
$$

O coeficiente é a [combinação com repetição](/conceitos/combinacao-com-repeticao). As estrelas e barras saem sozinhas.

## Restrições viram polinômios menores

| Exigência para um item | Fator |
| --- | --- |
| no máximo 2 | $1 + x + x^2$ |
| pelo menos 1 | $x + x^2 + \cdots = \frac{x}{1-x}$ |
| só quantidade par | $\frac{1}{1 - x^2}$ |

**Três crianças, no máximo 2 balas cada, 4 balas iguais no total.** É o coeficiente de $x^4$ em $(1 + x + x^2)^3$.

```conta
Abrir o cubo em duas etapas
(1 + x + x^2)^2 = 1 + 2x + 3x^2 + 2x^3 + x^4 | duas crianças: termo por termo, somando os iguais
\verde{x^4} \cdot 1 | as duas primeiras levam 4, a terceira leva 0: 1 jeito
\verde{2x^3} \cdot x | as duas levam 3, a terceira leva 1: 2 jeitos
\verde{3x^2} \cdot x^2 | as duas levam 2, a terceira leva 2: 3 jeitos
1 + 2 + 3 = 6 | o coeficiente de $x^4$
```

Na lista: 2-2-0 em 3 ordens e 2-1-1 em 3 ordens. São 6 ✓

> [!nao] O x não é incógnita
>
> Não tente resolver $G(x) = 0$. Também não importa, aqui, para quais $x$ a soma converge. O $x$ só mantém as contagens nos lugares certos.

> [!sim] O truque das recorrências
>
> A função geradora de Fibonacci é $\frac{x}{1 - x - x^2}$. Uma sequência infinita cabe em uma fração, e dela se tira a fórmula direta.

## Treine

**1.** Em $(1 + x)^5$, o que conta o coeficiente de $x^2$?

> [!resposta] Ver a resposta
>
> São 5 parênteses $(1 + x)$. Em cada um você pega 1 (fica fora) ou $x$ (entra).
>
> Para dar $x^2$, escolha 2 dos 5 parênteses para pegar o $x$.
>
> $$
> \binom{5}{2} = \frac{5 \cdot 4}{2} = 10
> $$

**2.** Que fator representa “0 ou 5 unidades”?

> [!resposta] Ver a resposta
>
> Zero unidades é $x^0 = 1$. Cinco unidades é $x^5$. Uma **ou** outra: some.
>
> $$
> 1 + x^5
> $$

**3.** Jeitos de pagar R\$ 7 com notas de 2 e moedas de 1.

> [!resposta] Ver a resposta
>
> Some expoentes até 7, com notas dando 0, 2, 4, 6 e moedas dando qualquer valor:
>
> $0 + 7$, $2 + 5$, $4 + 3$, $6 + 1$.
>
> O coeficiente de $x^7$ é **4**: com 0, 1, 2 ou 3 notas.
