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

## Ler a fórmula

$P^{-1}AP$, da direita para a esquerda:

### 1. P

traduz do endereço novo para o comum

### 2. A

transforma, no mundo comum

### 3. P⁻¹

traduz de volta

Como ligar para alguém com intérprete na linha: traduz, resolve, traduz de volta.

## Conferir as contas

Com $P = \begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}$ e $P^{-1} = \frac{1}{2}\begin{pmatrix} 1 & 1 \\ -1 & 1 \end{pmatrix}$:

$$
P^{-1}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}P = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix}
$$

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

Cada família é **uma** transformação, com todas as suas fotos. A pergunta natural é: qual o membro mais simples de cada família? Se houver um **diagonal**, a matriz é [diagonalizável](/conceitos/quando-da-para-diagonalizar). Se não, o melhor possível é a [forma de Jordan](/conceitos/forma-de-jordan).

## Potências ficam fáceis

$A = PBP^{-1}$. Então $A^2 = PBP^{-1}PBP^{-1} = PB^2P^{-1}$: o miolo se cancela. Em geral, $A^n = PB^nP^{-1}$. Com $B$ diagonal, $B^{100}$ é elevar dois números à 100. É como se calculam [potências de matrizes](/conceitos/potencias-de-matrizes).

## Treine

**1.** $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e $\begin{pmatrix} 5 & 0 \\ 1 & 1 \end{pmatrix}$ podem ser semelhantes?

> [!resposta] Ver a resposta
>
> **Não**: traços 5 e 6.

**2.** $A$ é semelhante a $\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}$. Determinante de $A$?

> [!resposta] Ver a resposta
>
> $10$.

**3.** Quem é semelhante a $7I$?

> [!resposta] Ver a resposta
>
> Só ela mesma: $P^{-1}(7I)P = 7I$.
