> [!definicao]
>
> Uma demonstração com **um** passo inválido não prova nada, nem que a conclusão seja verdadeira. Estes são os furos que mais aparecem.

> [!analogia] A corrente
>
> Uma corrente de 100 elos, 99 de aço e um de papel. Quanto peso ela aguenta? O do papel. Em uma prova, ninguém conta os passos bons.

```figura
titulo: Um elo ruim basta
plano: 0 10 0 3.6
altura: 170
eixos: nenhum
circulo verde: 1.2 1.8 0.7
circulo verde: 2.4 1.8 0.7
circulo verde: 3.6 1.8 0.7
circulo erro: 5 1.8 0.7
circulo verde: 6.4 1.8 0.7
circulo verde: 7.6 1.8 0.7
circulo verde: 8.8 1.8 0.7
texto erro: 5 3.1 | aqui
```

## 1. “Prova” de que 1 = 2

Seja $a = b$.

1. $a^2 = ab$
2. $a^2 - b^2 = ab - b^2$
3. $(a + b)(a - b) = b(a - b)$
4. $a + b = b$
5. Com $a = b = 1$: $2 = 1$.

Troque as letras por números para ver onde quebra:

```conta
Os passos, com $a = b = 1$
1 = 1 | passo 1: $a^2 = ab$, certo
0 = 0 | passo 2: $1 - 1 = 1 - 1$, certo
2 \cdot 0 = 1 \cdot 0 | passo 3: $(a + b)(a - b) = b(a - b)$, certo
2 = 1 | passo 4: **errado**. “Cortou-se” o zero dos dois lados
```

**O furo:** no passo 4, dividiu-se por $a - b$, que é **zero**. De $2 \cdot 0 = 1 \cdot 0$ não sai $2 = 1$.

> [!sim] A regra
>
> Antes de dividir, pergunte: “isto pode ser zero?”. Se pode, separe em casos.

## 2. “Todos os cavalos têm a mesma cor”

Por indução. **Um** cavalo: mesma cor que ele próprio. Suponha que vale para $n$. Com $n + 1$: tire o primeiro, os outros $n$ têm a mesma cor. Tire o último, os outros $n$ também. Os dois grupos se cruzam, então todos têm a mesma cor.

**O furo:** com $n + 1 = 2$, os dois grupos têm um cavalo cada e **não se cruzam**. O primeiro dominó não derruba o segundo.

```conta
Onde a corrente se parte
n + 1 = 3:\; \{A, B\} \text{ e } \{B, C\} | o $B$ está nos dois grupos: ele liga as cores
n + 1 = 2:\; \{A\} \text{ e } \{B\} | nenhum cavalo em comum: nada liga $A$ a $B$
1 \not\Rightarrow 2 | o passo falha logo no começo, e o resto cai junto
```

## 3. Começar pelo fim

“Provar que $-1 = 1$. Eleve ao quadrado: $1 = 1$. Verdade. Logo $-1 = 1$.”

**O furo:** de uma coisa falsa também se chega a uma verdadeira. A prova tem de sair do que se **sabe** e chegar ao que se **quer**. Se os passos não têm volta, andar para trás não vale.

## 4. Provar a recíproca

“Para provar que todo múltiplo de 6 é par: se é par, pode ser múltiplo de 6…” Isso anda na [seta ao contrário](/conceitos/reciproca-inversa-e-contrapositiva).

## 5. Exemplo no lugar de prova

“Para $n = 1, 2, 3$ dá certo. Logo, sempre.” Vimos 40 acertos seguidos e uma falha em [o que é uma demonstração](/conceitos/o-que-e-uma-demonstracao).

## 6. A raiz que esqueceu o sinal

$\sqrt{x^2} = x$? Com $x = -3$: $\sqrt{9} = 3$. O certo é $|x|$.

Por isso, $x^2 = 9$ dá $|x| = 3$, e daí saem **duas** soluções: $x = 3$ e $x = -3$.

## 7. “É claro que…”

Quando você escreve “obviamente”, pare. Metade dos erros mora nessa palavra. Se é óbvio, custa uma linha para mostrar.

## Lista para conferir a sua prova

- Cada passo tem motivo?
- Usei toda a hipótese? (Se sobrou, desconfie.)
- Dividi por algo que pode ser zero?
- Cobri todos os casos, inclusive zero, um e vazio?
- Usei, sem querer, o que queria provar?

## Treine

**1.** Ache o furo: “$x^2 = 5x$. Divida por $x$: $x = 5$. É a única solução.”

> [!resposta] Ver a resposta
>
> Dividiu por $x$, que podia ser 0. O caminho certo:
>
> $$
> x^2 - 5x = 0
> $$
>
> $$
> x(x - 5) = 0
> $$
>
> Um dos fatores é zero: as soluções são **0 e 5**.

**2.** “Se $n$ é ímpar, $n^2$ é ímpar: por exemplo, $3^2 = 9$.” O que falta?

> [!resposta] Ver a resposta
>
> O caso geral.
>
> $n = 2k + 1$, e $n^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$: ímpar.
>
> O exemplo do 3 ilustra, e não prova.

**3.** “$a > b$, logo $ac > bc$.” Onde está o furo?

> [!resposta] Ver a resposta
>
> Em $c$: só vale se $c > 0$.
>
> Com $c = -1$: $5 > 2$, mas $-5 < -2$. Com $c = 0$, dá $0 > 0$, que é falso.
