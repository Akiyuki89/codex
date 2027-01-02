> [!definicao]
>
> Uma **demonstração** é uma sequência de passos em que cada um decorre dos anteriores, até a conclusão. Se o começo é verdadeiro, o fim é verdadeiro **sempre**, sem exceção e sem precisar testar.

> [!analogia] O detetive
>
> Ver mil cisnes brancos não prova que todos são brancos: basta um preto para derrubar a ideia. O bom detetive não diz “parece que foi ele”. Ele mostra que **não poderia ter sido de outro jeito**. Às vezes segue a pista até o fim. Às vezes elimina todos os outros suspeitos.

```figura
titulo: Caminhos para provar “se P, então Q”
plano: 0 10 -0.4 5
altura: 230
eixos: nenhum
passo: Direta: saia de P e ande até Q.
retangulo verde: 0.8 2 1.8 1.2 | P @ 1.7 2.6
retangulo verde: 7.4 2 1.8 1.2 | Q @ 8.3 2.6
seta verde: 2.8 2.6 7.2 2.6 | passo a passo @ 5 3.3
passo: Contrapositiva: saia de “não Q” e ande até “não P”.
retangulo lilas: 0.8 2 1.8 1.2 | não P @ 1.7 2.6
retangulo lilas: 7.4 2 1.8 1.2 | não Q @ 8.3 2.6
seta lilas: 7.2 2.6 2.8 2.6 | ao contrário @ 5 3.3
passo: Contradição: aceite P e “não Q” juntos, e veja tudo quebrar.
retangulo verde: 0.8 3.2 1.8 1.2 | P @ 1.7 3.8
retangulo lilas: 0.8 0.8 1.8 1.2 | não Q @ 1.7 1.4
seta neutro: 2.8 3.7 6.8 2.8
seta neutro: 2.8 1.5 6.8 2.4
retangulo erro: 7 2 2.6 1.2 | absurdo @ 8.3 2.6
```

## Antes: exemplo não é prova

A expressão $n^2 + n + 41$ dá números **primos** para $n = 0, 1, 2, \ldots$ Funciona quarenta vezes seguidas, até o 39. Em $n = 40$:

$$
40^2 + 40 + 41 = 40 \cdot 41 + 41 = 41 \cdot 41
$$

Quarenta acertos, e a afirmação “é sempre primo” é **falsa**.

| Afirmação | Para provar | Para derrubar |
| --- | --- | --- |
| “para **todo** $x$…” | um argumento geral | **um** contraexemplo |
| “**existe** $x$…” | **um** exemplo | um argumento geral |

## 1. Prova direta

Use as definições e ande para a frente.

**A soma de dois números ímpares é par.**

Um ímpar tem a forma $2k + 1$. Tome dois, com letras **diferentes**:

```conta
Da definição à conclusão
(2a + 1) + (2b + 1) | dois ímpares quaisquer
= 2a + 2b + 2 | junte: $1 + 1 = 2$
= 2(a + b + 1) | ponha o 2 em evidência: 2 vezes um inteiro, logo, **par**
7 + 11 = 18 = 2(3 + 5 + 1) | com $a = 3$ e $b = 5$
```

$\blacksquare$

> [!atencao] Letras diferentes para coisas diferentes
>
> Escrever os dois como $2k + 1$ provaria só o caso em que eles são **iguais**.

## 2. Contrapositiva

“Se chove, a rua molha” diz o mesmo que “se a rua **não** molhou, **não** choveu”.

$$
P \Rightarrow Q \quad\Leftrightarrow\quad \text{não } Q \Rightarrow \text{não } P
$$

**Se $n^2$ é par, então $n$ é par.** De frente é ruim: de $n^2$ para $n$, há uma raiz. Vire: **se $n$ é ímpar, então $n^2$ é ímpar**.

```conta
De “não Q” a “não P”
n = 2k + 1 | $n$ é ímpar: é o “não Q”
n^2 = (2k + 1)^2 = 4k^2 + 4k + 1 | eleve e abra
n^2 = 2(2k^2 + 2k) + 1 | dobro de um inteiro, mais 1: $n^2$ é **ímpar**
7^2 = 49 = 2 \cdot 24 + 1 | com $k = 3$: $2 \cdot 9 + 6 = 24$
```

$\blacksquare$

> [!nao] Contrapositiva não é a recíproca
>
> A recíproca só troca a ordem: “se a rua molhou, choveu”. **Falso**: alguém pode ter lavado a calçada. Para ser equivalente, é preciso trocar **e** negar.

## 3. Contradição

Suponha que a afirmação é **falsa** e siga a lógica até dar de cara com uma impossibilidade. Se o contrário não pode ser, ela é verdadeira.

**$\sqrt{2}$ é irracional.**

### 1. Suponha o contrário

$\sqrt{2} = \frac{a}{b}$, com a fração já simplificada.

### 2. Ande

Ao quadrado: $2 = \frac{a^2}{b^2}$, ou $a^2 = 2b^2$. Então $a^2$ é par, e $a$ também, pelo que se provou acima: $a = 2k$.

### 3. Continue

Troque $a$ por $2k$: $(2k)^2 = 2b^2$, ou $4k^2 = 2b^2$. Divida por 2: $b^2 = 2k^2$. Logo, $b$ também é par.

### 4. Absurdo

Os dois pares: a fração **não** estava simplificada. $\blacksquare$

## 4. Por casos

Quando nenhum argumento serve para todos, divida em grupos que **cubram tudo**.

**$n^2 + n$ é sempre par.**

- Se $n$ é par, $n^2$ e $n$ são pares, e a soma é par. Com $n = 4$: $16 + 4 = 20$.
- Se $n$ é ímpar, $n^2$ e $n$ são ímpares, e a soma de dois ímpares é par. Com $n = 5$: $25 + 5 = 30$.

Não há outro caso. $\blacksquare$ De outro jeito: $n^2 + n = n(n + 1)$, e de dois números seguidos um é par.

## 5. Indução

Para afirmações sobre **todos os naturais** em que um caso leva ao seguinte. Tem [página própria](/conceitos/inducao-matematica).

## Se e somente se

O sinal $\Leftrightarrow$ são **duas** afirmações. Prove as duas:

$$
P \Leftrightarrow Q \quad\text{quer dizer}\quad (P \Rightarrow Q) \text{ e } (Q \Rightarrow P)
$$

“$n$ é par **se e somente se** $n^2$ é par.” A ida é fácil: $(2k)^2 = 2(2k^2)$. A volta é a contrapositiva feita acima.

## Qual escolher

| Sinal no enunciado | Tente |
| --- | --- |
| definições claras, contas simples | direta |
| “não”, “irracional”, “infinitos” | contradição |
| a conclusão é mais fácil de negar | contrapositiva |
| “para todo $n$ natural” | indução |
| módulo, par e ímpar, sinais | casos |
| “prove ou dê um contraexemplo” | teste números pequenos antes |

> [!sim] Rascunho para trás, prova para a frente
>
> No rascunho, comece pelo fim: “para isso valer, bastaria que…”. Depois escreva limpo, da hipótese para a conclusão.

## Indo mais fundo: existem infinitos primos

A prova é atribuída a Euclides, e tem mais de dois mil anos.

Suponha que os primos **acabam**, e a lista completa é $p_1, p_2, \ldots, p_n$. Monte o número:

$$
N = p_1 \cdot p_2 \cdots p_n + 1
$$

Dividindo $N$ por **qualquer** primo da lista, o resto é 1. Então nenhum deles o divide. Mas todo inteiro maior que 1 tem algum divisor primo. Esse primo está **fora** da lista “completa”. Absurdo. $\blacksquare$

```conta
A máquina de achar primos novos
\{2, 3\}: \; 2 \cdot 3 + 1 = 7 | a lista tem dois; aparece o 7, que não estava
\{2, 3, 7\}: \; 42 + 1 = 43 | aumente a lista e repita: outro primo novo
\{2, 3, 7, 43\}: \; 1806 + 1 = 1807 | este não é primo…
1807 = 13 \cdot 139 | …mas os fatores dele são, e são novos
1807 = 43 \cdot 42 + 1 | por nenhum da lista a divisão é exata: sobra 1
```

> [!atencao] O N não precisa ser primo
>
> $2 \cdot 3 \cdot 5 \cdot 7 \cdot 11 \cdot 13 + 1 = 30.031 = 59 \cdot 509$. Ele não é primo, mas os **fatores** dele são primos novos. É só isso que a prova diz.

Repare que a prova não mostra **quais** são os próximos primos. Ela garante que existem. Há demonstrações que constroem o objeto e outras que só provam que ele está lá.

## Treine

**1.** Prove ou derrube: “todo primo é ímpar”.

> [!resposta] Ver a resposta
>
> É um “para todo”: um contraexemplo derruba.
>
> O **2** só se divide por 1 e por 2, então é primo, e é par.
>
> **Falso.**

**2.** Prove que o produto de dois racionais é racional.

> [!resposta] Ver a resposta
>
> Direta. Tome $\frac{a}{b}$ e $\frac{c}{d}$, com inteiros e $b, d \neq 0$.
>
> $\frac{a}{b} \cdot \frac{c}{d} = \frac{ac}{bd}$.
>
> Em cima e embaixo há inteiros, e $bd \neq 0$ porque $b$ e $d$ não são zero. É racional. **Provado.**

**3.** Prove que a soma de um racional com um irracional é irracional.

> [!resposta] Ver a resposta
>
> Contradição: suponha $r + x = s$, com $r$ e $s$ racionais e $x$ irracional.
>
> Então $x = s - r$. Com $r = \frac{a}{b}$ e $s = \frac{c}{d}$: $x = \frac{cb - ad}{bd}$, um racional.
>
> Mas $x$ era irracional. **Absurdo.**
