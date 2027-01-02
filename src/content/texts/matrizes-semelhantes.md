> [!definicao]
>
> Duas matrizes quadradas $A$ e $B$ são **semelhantes** se existe $P$ inversível com

$$
B = P^{-1}AP
$$

As duas descrevem **a mesma transformação**, em [bases](/conceitos/mudanca-de-base) diferentes.

> [!analogia] Descrever a cadeira
>
> De frente, você vê encosto e assento. De cima, um quadrado. Duas fotos muito diferentes, **uma** cadeira. O peso dela é o mesmo nas duas. Matrizes semelhantes são fotos da mesma transformação. E sempre vale a pena procurar o ângulo em que ela parece mais simples.

```figura
titulo: A mesma transformação, duas grades
plano: -4 4.6 -3 4.4
altura: igual
passo: Nos eixos comuns, ela parece complicada: mistura x com y.
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 2 1 3 3 1 2
passo: Nas direções (1, 1) e (−1, 1), é só esticar uma por 3 e deixar a outra.
segmento neutro: -3 -3 4.4 4.4
segmento neutro: 3 -3 -4 4
seta neutro: 0 0 1 1
seta verde: 0 0 3 3 | × 3 @ 3.3 2.4
seta lilas: 0 0 -1 1 | × 1 @ -1.5 0.6
```

A matriz é $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$. Na base $(1, 1)$, $(-1, 1)$, ela é $\begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix}$.

```conta
O que ela faz com cada vetor da base nova
\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 \\ 3 \end{pmatrix} | $2 + 1$ e $1 + 2$
(3, 3) = 3(1, 1) + 0(-1, 1) | na base nova: coluna $(3, 0)$
\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} -1 \\ 1 \end{pmatrix} = \begin{pmatrix} -1 \\ 1 \end{pmatrix} | $-2 + 1$ e $-1 + 2$
(-1, 1) = 0(1, 1) + 1(-1, 1) | na base nova: coluna $(0, 1)$
```

## Ler a fórmula

$P^{-1}AP$, da direita para a esquerda:

### 1. P

traduz do endereço novo para o comum

### 2. A

transforma, no mundo comum

### 3. P⁻¹

traduz de volta

---

Como ligar para alguém com intérprete na linha: traduz, resolve, traduz de volta.

```conta
Seguir o endereço $(2, 1)$ na base nova
2(1, 1) + 1(-1, 1) = (1, 3) | $P$: o endereço comum desse ponto
\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} 1 \\ 3 \end{pmatrix} = \begin{pmatrix} 5 \\ 7 \end{pmatrix} | $A$: $2 + 3$ e $1 + 6$
a - b = 5 \quad a + b = 7 | $P^{-1}$: que mistura da base nova dá $(5, 7)$?
a = 6 \quad b = 1 | some as duas: $2a = 12$; depois $b = 7 - 6$
(3 \cdot 2, \; 1 \cdot 1) = (6, 1) | pela matriz diagonal, direto: o **mesmo** resultado
```

## Conferir as contas

Com $P = \begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}$ e $P^{-1} = \frac{1}{2}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}$:

$$
P^{-1}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}P = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix}
$$

```conta
Os dois produtos
AP = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix} | comece pela direita: $A$ vezes $P$
= \begin{pmatrix} 3 & -1 \\ 3 & 1 \end{pmatrix} | $2 + 1$ e $-2 + 1$; embaixo, $1 + 2$ e $-1 + 2$
P^{-1}(AP) = \frac{1}{2}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}\begin{pmatrix} 3 & -1 \\ 3 & 1 \end{pmatrix} | agora a inversa na frente
= \frac{1}{2}\begin{pmatrix} 6 & 0 \\ 0 & 2 \end{pmatrix} | $3 + 3$, $-1 + 1$; embaixo, $-3 + 3$ e $1 + 1$
= \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix} | divida por 2
```

## O que é da cadeira, e não da foto

Isto **não muda** entre semelhantes:

| Quantidade | Nas duas acima |
| --- | --- |
| [determinante](/conceitos/propriedades-dos-determinantes) | $3$ e $3$ |
| traço, a soma da diagonal | $4$ e $4$ |
| posto | $2$ e $2$ |
| [autovalores](/conceitos/autovalores-e-autovetores) | $3$ e $1$ |

São propriedades **da transformação**. Faz sentido: quanto a área cresce não depende dos eixos que você desenhou.

**Por que o determinante?** $\det(P^{-1}AP) = \frac{1}{\det P}\det A \det P = \det A$.

```conta
Por que o traço
\operatorname{tr}(MN) = \operatorname{tr}(NM) | a soma da diagonal não liga para a ordem de **dois** fatores
\operatorname{tr}(P^{-1} \cdot AP) = \operatorname{tr}(AP \cdot P^{-1}) | com $M = P^{-1}$ e $N = AP$
= \operatorname{tr}(A \cdot I) = \operatorname{tr}(A) | $PP^{-1} = I$
```

```conta
Por que os autovalores
A\vec{v} = \lambda\vec{v} | um autovetor de $A$
B(P^{-1}\vec{v}) = P^{-1}AP\,P^{-1}\vec{v} | aplique $B = P^{-1}AP$ no endereço novo de $\vec{v}$
= P^{-1}A\vec{v} = \lambda(P^{-1}\vec{v}) | $PP^{-1}$ some, e $A\vec{v}$ vira $\lambda\vec{v}$: o **mesmo** $\lambda$
```

No exemplo: $\det A = 2 \cdot 2 - 1 \cdot 1 = 3$ e $3 \cdot 1 = 3$. Traço: $2 + 2 = 4$ e $3 + 1 = 4$.

> [!sim] Serve para reprovar
>
> Se traço ou determinante são diferentes, **não** são semelhantes. Acabou.

> [!nao] Não serve para aprovar
>
> $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ e $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ têm o mesmo traço, determinante, posto e autovalores. Mas só a própria identidade é semelhante a ela: $P^{-1}IP = I$. A primeira é um [cisalhamento](/conceitos/cisalhamento), e a segunda não faz nada.

## Uma boa família

A semelhança funciona como parentesco:

- toda matriz é semelhante a si mesma;
- se $A$ é de $B$, $B$ é de $A$;
- se $A$ é de $B$ e $B$ de $C$, $A$ é de $C$.

```conta
As três, em contas
A = I^{-1}AI | a tradução que não traduz nada: $A$ é semelhante a si mesma
B = P^{-1}AP \;\Rightarrow\; A = PBP^{-1} | multiplique por $P$ à esquerda e por $P^{-1}$ à direita
C = Q^{-1}BQ = Q^{-1}P^{-1}APQ | se $C$ é semelhante a $B$, troque $B$
C = (PQ)^{-1}A(PQ) | juntas, as duas traduções são uma só: $C$ é semelhante a $A$
```

Cada família é **uma** transformação, com todas as suas fotos. A pergunta natural é: qual o membro mais simples de cada família? Se houver um **diagonal**, a matriz é [diagonalizável](/conceitos/quando-da-para-diagonalizar). Se não, o melhor possível é a [forma de Jordan](/conceitos/forma-de-jordan).

## Potências ficam fáceis

$A = PBP^{-1}$. Então $A^2 = PBP^{-1}PBP^{-1} = PB^2P^{-1}$: o miolo se cancela. Em geral, $A^n = PB^nP^{-1}$. Com $B$ diagonal, $B^{100}$ é elevar dois números à 100. É como se calculam [potências de matrizes](/conceitos/potencias-de-matrizes).

```conta
$A^3$ no exemplo
B^3 = \begin{pmatrix} 27 & 0 \\ 0 & 1 \end{pmatrix} | cada número da diagonal ao cubo
\begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 27 & 0 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 27 & -1 \\ 27 & 1 \end{pmatrix} | $PB^3$: a coluna 1 fica 27 vezes maior
PB^3P^{-1} = \frac{1}{2}\begin{pmatrix} 27 & -1 \\ 27 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix} | agora a inversa
= \frac{1}{2}\begin{pmatrix} 28 & 26 \\ 26 & 28 \end{pmatrix} | $27 + 1$ e $27 - 1$; embaixo, $27 - 1$ e $27 + 1$
A^3 = \begin{pmatrix} 14 & 13 \\ 13 & 14 \end{pmatrix} | sem multiplicar $A$ por $A$ nenhuma vez
```

## Treine

**1.** $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e $\begin{pmatrix} 5 & 0 \\ 1 & 1 \end{pmatrix}$ podem ser semelhantes?

> [!resposta] Ver a resposta
>
> Traços: $1 + 4 = 5$ e $5 + 1 = 6$.
>
> Semelhantes têm o mesmo traço. **Não** podem ser.
>
> Os determinantes também diferem: $4 - 6 = -2$ e $5 - 0 = 5$.

**2.** $A$ é semelhante a $\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}$. Determinante de $A$?

> [!resposta] Ver a resposta
>
> O determinante é o mesmo nas duas. Na diagonal, é o produto: $2 \cdot 5 = 10$.

**3.** Quem é semelhante a $7I$?

> [!resposta] Ver a resposta
>
> $P^{-1}(7I)P = 7\,P^{-1}IP = 7\,P^{-1}P = 7I$.
>
> Seja qual for o $P$, volta a mesma. Só ela mesma.
