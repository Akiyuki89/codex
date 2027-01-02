> [!definicao]
>
> O **traço** de uma matriz quadrada é a soma da diagonal:

$$
\operatorname{tr}(A) = a_{11} + a_{22} + \dots + a_{nn}
$$

> [!analogia] O placar do vestiário
>
> Um time com 11 jogadores, e uma tabela de quem passou a bola para quem. A diagonal é o quanto cada um segurou a bola **consigo**. O traço soma só isso. É pouca informação sobre o jogo, e mesmo assim ela sobrevive a qualquer mudança de numeração das camisas.

```figura
titulo: A área que começa a crescer
plano: -0.6 2.6 -0.6 2.2
altura: igual
controle: a -1 1 0.8 0.1
controle: d -1 1 0.4 0.1
controle: t 0 0.6 0.3 0.05
leitura: traço {a+d}. Área: {(1+a*t)*(1+d*t)}; pela regra do traço: {1+(a+d)*t}
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 1+a*t 0 1+a*t 1+d*t 0 1+d*t
```

## Calcular

**$A = \begin{pmatrix} 5 & 9 & -1 \\ 2 & -3 & 7 \\ 4 & 0 & 6 \end{pmatrix}$:** $5 - 3 + 6 = 8$. Só isso.

## As regras

| Regra | |
| --- | --- |
| $\operatorname{tr}(A + B)$ | $\operatorname{tr}A + \operatorname{tr}B$ |
| $\operatorname{tr}(kA)$ | $k\operatorname{tr}A$ |
| $\operatorname{tr}(A^T)$ | $\operatorname{tr}A$ |
| $\operatorname{tr}(AB)$ | $\operatorname{tr}(BA)$ |

A última é a joia: $AB \neq BA$, e os traços são **iguais**.

### 1. Duas matrizes

$A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$, $B = \begin{pmatrix} 0 & 5 \\ 1 & -1 \end{pmatrix}$

### 2. AB

$\begin{pmatrix} 2 & 3 \\ 4 & 11 \end{pmatrix}$: traço $13$

### 3. BA

$\begin{pmatrix} 15 & 20 \\ -2 & -2 \end{pmatrix}$: traço $13$ ✓

---

Por que dá sempre igual? Abra com letras, só as casas da diagonal:

```conta
Os mesmos quatro produtos
A = \begin{pmatrix} a & b \\ c & d \end{pmatrix} \quad B = \begin{pmatrix} e & f \\ g & h \end{pmatrix} | duas matrizes quaisquer
\operatorname{tr}(AB) = (\verde{ae} + \lilas{bg}) + (\ambar{cf} + dh) | casas $(1,1)$ e $(2,2)$ de $AB$
\operatorname{tr}(BA) = (\verde{ea} + \ambar{fc}) + (\lilas{gb} + hd) | casas $(1,1)$ e $(2,2)$ de $BA$
ae = ea \quad bg = gb \quad cf = fc | números trocam de ordem à vontade
\operatorname{tr}(AB) = \operatorname{tr}(BA) | as mesmas quatro parcelas, arrumadas de outro jeito
```

```conta
Com as matrizes de cima
\operatorname{tr}(AB) = (1 \cdot 0 + 2 \cdot 1) + (3 \cdot 5 + 4 \cdot (-1)) | as duas casas da diagonal de $AB$
= 2 + 11 = 13 | some
\operatorname{tr}(BA) = (0 \cdot 1 + 5 \cdot 3) + (1 \cdot 2 + (-1) \cdot 4) | as duas casas da diagonal de $BA$
= 15 - 2 = 13 | o mesmo total
```

> [!nao] Girar pode, embaralhar não
>
> $\operatorname{tr}(ABC) = \operatorname{tr}(CAB) = \operatorname{tr}(BCA)$: o último passa para a frente. Mas $\operatorname{tr}(ACB)$ é **outro** número.

> [!nao] O traço do produto não é o produto dos traços
>
> No exemplo, $5 \cdot (-1) = -5$, e não 13.

## Não muda com a base

```conta
Por que a base não importa
\operatorname{tr}(P^{-1}AP) = \operatorname{tr}\left(P^{-1} \cdot (AP)\right) | agrupe em duas matrizes, $P^{-1}$ e $AP$
= \operatorname{tr}\left((AP) \cdot P^{-1}\right) | troque a ordem das duas: o traço deixa
= \operatorname{tr}(A \cdot PP^{-1}) | reagrupe
= \operatorname{tr}(A) | $PP^{-1}$ é a identidade
```

[Matrizes semelhantes](/conceitos/matrizes-semelhantes) têm o mesmo traço. Na base dos autovetores, a diagonal são os [autovalores](/conceitos/propriedades-dos-autovalores). Logo, o traço é a **soma dos autovalores**. Por exemplo, $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$ tem traço 4, e os seus autovalores são 3 e 1.

## O que ele mede?

O [determinante](/conceitos/o-que-o-determinante-mede) é quanto a área muda **no total**. O traço é com que **velocidade** ela começa a mudar. Se cada ponto anda na direção $A\vec{x}$ por um tempo curto $t$:

$$
\det(I + tA) \approx 1 + t\operatorname{tr}(A)
$$

```conta
De onde vem, no 2 × 2
\det(I + tA) = \begin{vmatrix} 1+ta & tb \\ tc & 1+td \end{vmatrix} | some a identidade a $t$ vezes $A$
= (1 + ta)(1 + td) - t^2bc | o xis
= 1 + ta + td + t^2ad - t^2bc | abra os parênteses
= 1 + t(a + d) + t^2(ad - bc) | junte por potência de $t$
\approx 1 + t(a + d) | com $t$ pequeno, $t^2$ é pequeno demais: se $t = 0,01$, $t^2 = 0,0001$
```

```conta
Com números: $A = \begin{pmatrix} 2 & 1 \\ 3 & 4 \end{pmatrix}$ e $t = 0,01$
\det(I + tA) = \begin{vmatrix} 1,02 & 0,01 \\ 0,03 & 1,04 \end{vmatrix} | um centésimo de cada casa, mais a identidade
= 1,0608 - 0,0003 = 1,0605 | o valor exato
1 + 0,01 \cdot (2 + 4) = 1,06 | pelo traço: errou só meio milésimo
```

É a figura. No cálculo, isso se chama [divergente](/conceitos/divergente). E a versão exata é $\det(e^A) = e^{\operatorname{tr}A}$.

## Lê o tipo da transformação

- Giro de $\theta$ no plano: traço $2\cos\theta$.
- Giro de $\theta$ no **espaço**: traço $1 + 2\cos\theta$. Recebeu uma matriz de rotação cheia de números? O traço diz o ângulo.
- [Projeção](/conceitos/projecao-como-matriz): o traço é a **dimensão** de onde se projeta.

> [!sim] Uma impossibilidade em uma linha
>
> Existem $A$ e $B$ com $AB - BA = I$? O traço da esquerda é zero, e o da direita é $n$. **Não** existem. Na física quântica essa igualdade aparece, e o traço prova que lá as “matrizes” têm de ser infinitas.

## Treine

**1.** Traço da identidade $7 \times 7$.

> [!resposta] Ver a resposta
>
> São sete números 1 na diagonal: $1 + 1 + 1 + 1 + 1 + 1 + 1 =$ **7**.

**2.** Um giro no espaço tem traço 0. Que ângulo?

> [!resposta] Ver a resposta
>
> $1 + 2\cos\theta = 0$ dá $\cos\theta = -\frac{1}{2}$.
>
> O ângulo de cosseno $-\frac{1}{2}$ é **120°**.

**3.** $\operatorname{tr}(A) = 5$. Quanto é $\operatorname{tr}(3A - 2I)$, em $4 \times 4$?

> [!resposta] Ver a resposta
>
> O traço passa pela soma e pelos números: $3\operatorname{tr}(A) - 2\operatorname{tr}(I)$.
>
> Em $4 \times 4$, $\operatorname{tr}(I) = 4$.
>
> $3 \cdot 5 - 2 \cdot 4 = 15 - 8 =$ **7**.
