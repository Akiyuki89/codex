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

$$
(x + x^2)(x + x^3) = x^2 + x^3 + x^4 + x^5
$$

Pegar $x^2$ do primeiro e $x^3$ do segundo dá $x^{2+3}$: 2 balas **e** 3 chicletes, 5 doces. Multiplicar potências **soma expoentes**, e é isso que faz a contagem.

## Dois dados

Um dado é $x + x^2 + x^3 + x^4 + x^5 + x^6$. Dois dados são esse polinômio ao quadrado:

$$
x^2 + 2x^3 + 3x^4 + 4x^5 + 5x^6 + 6x^7 + 5x^8 + \cdots + x^{12}
$$

O 6 em $x^7$ diz: a soma 7 sai de **6 jeitos**, em 36.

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

Pela [série geométrica](/conceitos/serie-geometrica),

$$
1 + x + x^2 + x^3 + \cdots = \frac{1}{1 - x}
$$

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

**Três crianças, no máximo 2 balas cada, 4 balas iguais no total.** É o coeficiente de $x^4$ em $(1 + x + x^2)^3$, que vale 6.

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
> Os jeitos de escolher 2 entre 5: $\binom{5}{2} = 10$.

**2.** Que fator representa “0 ou 5 unidades”?

> [!resposta] Ver a resposta
>
> $1 + x^5$.

**3.** Jeitos de pagar R\$ 7 com notas de 2 e moedas de 1.

> [!resposta] Ver a resposta
>
> 4: com 0, 1, 2 ou 3 notas.
