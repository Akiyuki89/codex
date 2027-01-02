> [!definicao]
>
> Para provar $P \to Q$, prove $\neg Q \to \neg P$: **suponha que $Q$ falha** e mostre que $P$ falha. As duas frases são [equivalentes](/conceitos/reciproca-inversa-e-contrapositiva).

> [!analogia] A porta dos fundos
>
> Você quer entrar no prédio, e a porta da frente está emperrada. Dá a volta e entra pelos fundos. É **o mesmo** prédio. Ninguém vai dizer que você não entrou.

```figura
titulo: Duas portas do mesmo prédio
plano: 0 10 0 5.4
altura: 230
eixos: nenhum
retangulo neutro: 3 1 4 3.6
texto neutro: 5 2.8 | se P, então Q
seta erro: 0.6 2.8 2.8 2.8
texto erro: 1.6 3.6 | supor P
seta verde: 9.4 2.8 7.2 2.8
texto verde: 8.5 3.6 | supor ¬Q
```

## O exemplo de sempre

**Se $n^2$ é par, então $n$ é par.**

Pela frente: $n^2 = 2k$, então $n = \sqrt{2k}$… e agora? Raiz de quê? Emperrou.

Pelos fundos: **se $n$ não é par, então $n^2$ não é par.** Ou seja, ímpar leva a ímpar.

```conta
Pelos fundos
n = 2k + 1 | suponha $n$ ímpar: é a negação de “$n$ é par”
n^2 = 4k^2 + 4k + 1 | quadrado da soma
= 2(2k^2 + 2k) + 1 | dobro de um inteiro, mais 1
n^2 \text{ é ímpar} | é a negação de “$n^2$ é par” $\;\blacksquare$
```

Os dois lados da frase foram negados e trocados de lugar. E, como a contrapositiva equivale à original, **se $n^2$ é par, $n$ é par** está provado.

## Outro: a soma grande

**Se $a + b > 100$, então $a > 50$ ou $b > 50$.**

A contrapositiva: se $a \le 50$ **e** $b \le 50$ (repare: o “ou” virou “e”, por [De Morgan](/conceitos/leis-de-de-morgan)), então $a + b \le 100$.

```conta
Somar as duas desigualdades
a \le 50 | a primeira informação
b \le 50 | a segunda: o “e” deu as duas
a + b \le 50 + 50 | some lado a lado: o sinal se mantém
a + b \le 100 | é a negação de $a + b > 100$ $\;\blacksquare$
```

## Quando usar

- A conclusão tem um **“não”**: “então $n$ **não** é múltiplo de 3”. Supor o contrário dá algo concreto para usar.
- A conclusão tem um **“ou”**: negado, vira “e”, que dá **duas** informações.
- A hipótese é difícil de abrir ($n^2$ par, raiz, “não é divisor”).

> [!atencao] Não caia na recíproca
>
> Provar $Q \to P$ **não** serve. A contrapositiva troca a ordem **e** nega os dois. Se faltou um “não”, você provou outra coisa.

> [!nao] E o absurdo?
>
> Parecem gêmeas. Na contrapositiva você supõe só $\neg Q$ e chega em $\neg P$. No [absurdo](/conceitos/prova-por-absurdo) você supõe $P$ **e** $\neg Q$, e chega em qualquer contradição.

## Treine

**1.** Escreva a contrapositiva de “se $3n + 2$ é ímpar, então $n$ é ímpar”.

> [!resposta] Ver a resposta
>
> $P$: “$3n + 2$ é ímpar”. $Q$: “$n$ é ímpar”. Negue os dois e troque de lugar.
>
> Se $n$ é **par**, então $3n + 2$ é **par**.

**2.** Prove-a.

> [!resposta] Ver a resposta
>
> $n = 2k$.
>
> $$
> 3n + 2 = 3 \cdot 2k + 2 = 6k + 2
> $$
>
> $$
> = 2(3k + 1)
> $$
>
> É o dobro de um inteiro: par. $\blacksquare$

**3.** Prove: se $xy$ é ímpar, então $x$ e $y$ são ímpares.

> [!resposta] Ver a resposta
>
> Negar “$x$ **e** $y$ são ímpares” dá “algum é par”. Digamos $x = 2k$.
>
> $xy = 2k \cdot y = 2(ky)$, que é par.
>
> Isso é a negação de “$xy$ é ímpar”. $\blacksquare$
