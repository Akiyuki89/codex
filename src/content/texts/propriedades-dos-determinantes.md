> [!definicao]
>
> A propriedade mais importante é a do **produto**, chamada teorema de **Binet**:

$$
\det(AB) = \det A \cdot \det B
$$

> [!analogia] Duas fotocópias seguidas
>
> A primeira máquina aumenta a área para o dobro. A segunda, para o triplo. A cópia da cópia tem **seis** vezes a área original. Ninguém precisa medir nada: os aumentos se multiplicam. O determinante é o aumento, e o produto de matrizes é uma máquina depois da outra.

```figura
titulo: Duas ampliações em sequência
plano: -0.6 7 -0.8 4
altura: igual
passo: Um quadrado de área 1.
poligono neutro: 0 0 1 0 1 1 0 1
passo: B tem determinante 2: área 2.
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 2 0 3 1 1 1
passo: A tem determinante 3: a área 2 vira 6.
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 2 0 3 1 1 1
poligono lilas: 0 0 2 0 3 3 1 3
```

A prova no tamanho $2 \times 2$ se faz abrindo parênteses. Use $A$ com $a, b, c, d$ e $B$ com $e, f, g, h$:

```conta
Por que os determinantes se multiplicam
AB = \begin{pmatrix} ae+bg & af+bh \\ ce+dg & cf+dh \end{pmatrix} | o produto, linha com coluna
(ae + bg)(cf + dh) - (af + bh)(ce + dg) | o xis de $AB$
= acef + adeh + bcfg + bdgh | o primeiro produto, aberto
\quad - acef - adfg - bceh - bdgh | o segundo, com o menos na frente
= adeh + bcfg - adfg - bceh | $acef$ e $bdgh$ se cancelam
= ad(eh - fg) - bc(eh - fg) | junte as que têm $ad$ e as que têm $bc$
= (ad - bc)(eh - fg) | $eh - fg$ é comum: é $\det A \cdot \det B$
```

```conta
Com números
\det A = \begin{vmatrix} 1 & 2 \\ 3 & 4 \end{vmatrix} = 4 - 6 = -2 | o primeiro determinante
\det B = \begin{vmatrix} 5 & 6 \\ 7 & 8 \end{vmatrix} = 40 - 42 = -2 | o segundo
AB = \begin{pmatrix} 19 & 22 \\ 43 & 50 \end{pmatrix} | o produto das duas
19 \cdot 50 - 22 \cdot 43 = 950 - 946 = 4 | o determinante do produto
(-2) \cdot (-2) = 4 | o produto dos determinantes: o mesmo 4
```

## O que as jogadas de linha fazem

| Jogada | O determinante |
| --- | --- |
| trocar duas linhas | troca de **sinal** |
| multiplicar uma linha por $k$ | fica vezes $k$ |
| somar múltiplo de outra | **não muda** |

A terceira é a mais útil, e a figura explica: empurrar o topo de um paralelogramo para o lado mantém a base e a altura.

```conta
As três jogadas no 2 × 2
\begin{vmatrix} a & b \\ c & d \end{vmatrix} = ad - bc | o ponto de partida
\begin{vmatrix} c & d \\ a & b \end{vmatrix} = cb - da = -(ad - bc) | **trocar** as linhas: trocou o sinal
\begin{vmatrix} ka & kb \\ c & d \end{vmatrix} = kad - kbc = k(ad - bc) | **multiplicar** a linha 1 por $k$
\begin{vmatrix} a & b \\ c+ka & d+kb \end{vmatrix} = a(d + kb) - b(c + ka) | **somar** $k$ vezes a linha 1 na linha 2
= ad + kab - bc - kab = ad - bc | $kab$ aparece com mais e com menos: nada mudou
```

```conta
Com números: $\begin{vmatrix} 3 & 1 \\ 4 & 2 \end{vmatrix} = 6 - 4 = 2$
\begin{vmatrix} 4 & 2 \\ 3 & 1 \end{vmatrix} = 4 - 6 = -2 | trocou as linhas: o oposto
\begin{vmatrix} 15 & 5 \\ 4 & 2 \end{vmatrix} = 30 - 20 = 10 | linha 1 vezes 5: $5 \cdot 2 = 10$
\begin{vmatrix} 3 & 1 \\ 10 & 4 \end{vmatrix} = 12 - 10 = 2 | $L_2 + 2L_1$: continua 2
```

```figura
titulo: Empurrar de lado não muda a área
plano: -3 7 -0.8 3.4
altura: igual
controle: k -1.5 1.5 0.5 0.25
leitura: colunas (3, 0) e ({1+3*k}, 2)   determinante = 6
poligono neutro: 0 0 3 0 4 2 1 2
poligono verde: 0 0 3 0 4+3*k 2 1+3*k 2
```

As três valem também para **colunas**.

## As outras

| Regra | Escrita |
| --- | --- |
| transposta | $\det A^T = \det A$ |
| inversa | $\det A^{-1} = \frac{1}{\det A}$ |
| potência | $\det A^n = (\det A)^n$ |
| identidade | $\det I = 1$ |
| número na frente | $\det(kA) = k^n \det A$ |

Três delas em contas:

```conta
Inversa, número na frente, transposta
\det A \cdot \det A^{-1} = \det(AA^{-1}) | a regra do produto, da direita para a esquerda
= \det I = 1 | matriz vezes inversa é a identidade
\det A^{-1} = \frac{1}{\det A} | divida por $\det A$
\begin{vmatrix} ka & kb \\ kc & kd \end{vmatrix} = k^2ad - k^2bc = k^2\det A | o $k$ sai uma vez de **cada** linha: no tamanho $n$, $k^n$
\begin{vmatrix} a & c \\ b & d \end{vmatrix} = ad - cb = \det A | transpor troca $b$ com $c$, e o produto $bc$ é o mesmo
```

```conta
Com números: $A = \begin{pmatrix} 3 & 1 \\ 4 & 2 \end{pmatrix}$, de determinante 2
A^{-1} = \frac{1}{2}\begin{pmatrix} 2 & -1 \\ -4 & 3 \end{pmatrix} = \begin{pmatrix} 1 & -\frac{1}{2} \\ -2 & \frac{3}{2} \end{pmatrix} | a fórmula da inversa $2 \times 2$
1 \cdot \frac{3}{2} - \left(-\frac{1}{2}\right)(-2) = \frac{3}{2} - 1 = \frac{1}{2} | o determinante dela: o inverso de 2
\begin{vmatrix} 15 & 5 \\ 20 & 10 \end{vmatrix} = 150 - 100 = 50 | $\det(5A)$
5^2 \cdot 2 = 50 | pela regra, com tamanho 2
```

> [!nao] O expoente do k
>
> Em $\det(2A)$ com $A$ de tamanho 3, **cada uma** das três linhas foi dobrada: o resultado é $2^3 = 8$ vezes, e não 2. Faz sentido: dobre os três lados de uma caixa e o volume fica oito vezes maior.

> [!nao] A soma não tem regra
>
> $\det(A + B) \neq \det A + \det B$. Com $A = B = I$, de tamanho 2: $\det(2I) = 4$, e $1 + 1 = 2$.

## Passo a passo

**$A$ e $B$ são $3 \times 3$, com $\det A = 2$ e $\det B = 5$. Quanto é $\det(3A^{-1}B^2)$?**

### 1. O 3 na frente

$3^3 = 27$

### 2. A inversa

$\frac{1}{2}$

### 3. O quadrado

$5^2 = 25$

### 4. Multiplique

$27 \cdot \frac{25}{2} = 337,5$

---

```conta
A mesma conta em uma tira só
\det(3A^{-1}B^2) = 3^3 \cdot \det(A^{-1}B^2) | tire o 3: uma vez para cada uma das três linhas
= 27 \cdot \det A^{-1} \cdot \det B^2 | produto: multiplique os determinantes
= 27 \cdot \frac{1}{\det A} \cdot (\det B)^2 | inversa e potência
= 27 \cdot \frac{1}{2} \cdot 25 = 337,5 | use $\det A = 2$ e $\det B = 5$
```

Sem conhecer **nenhum** número das matrizes.

## Quando é zero

- Uma linha ou coluna nula.
- Duas linhas iguais: troque-as, e o sinal devia mudar, mas a matriz é a mesma. Só o zero é igual ao próprio oposto.
- Uma linha que é [mistura das outras](/conceitos/dependencia-linear).

O último engloba os dois primeiros: o determinante é zero **exatamente** quando as linhas têm alguma repetição de informação.

```conta
Por que duas linhas iguais dão zero
D = \text{o determinante} | uma matriz com as linhas 1 e 2 iguais
-D | troque as linhas 1 e 2: a regra manda trocar o sinal
D = -D | mas a matriz ficou **idêntica**: o valor tem de ser o mesmo
2D = 0 \;\Rightarrow\; D = 0 | some $D$ dos dois lados e divida por 2
```

> [!sim] Ponha em evidência
>
> $\begin{vmatrix} 20 & 40 \\ 3 & 7 \end{vmatrix} = 20\begin{vmatrix} 1 & 2 \\ 3 & 7 \end{vmatrix} = 20 \cdot (7 - 6) = 20$. Tire o fator de **uma** linha por vez. Direto daria o mesmo: $140 - 120 = 20$.

## AB e BA são diferentes, os determinantes não

$\det(AB) = \det A \cdot \det B = \det(BA)$. Os números comutam, mesmo que as matrizes não. Um caso muito usado:

```conta
Trocar de base não muda o determinante
\det(P^{-1}AP) = \det P^{-1} \cdot \det A \cdot \det P | três matrizes, três números
= \frac{1}{\det P} \cdot \det A \cdot \det P | a regra da inversa
= \det A | $\det P$ corta com $\frac{1}{\det P}$: são números, e a ordem não importa
```

Olhar a mesma transformação em [outra base](/conceitos/matrizes-semelhantes) não muda o quanto ela aumenta as áreas.

## Treine

**1.** $\det A = 7$. Troquei duas linhas e dobrei uma. Quanto ficou?

> [!resposta] Ver a resposta
>
> Trocar duas linhas: $7$ vira $-7$.
>
> Dobrar uma linha: $2 \cdot (-7) =$ **$-14$**.

**2.** $\det A = 3$, com $A$ de tamanho 2. Quanto é $\det(5A)$?

> [!resposta] Ver a resposta
>
> São duas linhas, e o 5 sai de cada uma: $5^2 = 25$.
>
> $25 \cdot 3 =$ **75**.

**3.** Se $A^2 = I$, quanto pode valer $\det A$?

> [!resposta] Ver a resposta
>
> Tome o determinante dos dois lados: $\det(A^2) = \det I$.
>
> Pela regra da potência, $(\det A)^2 = 1$.
>
> Os números de quadrado 1 são **$1$ e $-1$**. Um espelho, por exemplo, tem $-1$: duas vezes o espelho é não fazer nada.
