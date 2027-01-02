> [!definicao]
>
> A **decomposição LU** escreve $A = LU$, em que $L$ é triangular **inferior** (*lower*), com 1 na diagonal, e $U$ é triangular **superior** (*upper*), a escada do [escalonamento](/conceitos/escalonamento).

> [!analogia] Abrir a trilha uma vez só
>
> Na primeira ida à cachoeira, você corta mato e marca o caminho: três horas. Se as marcas ficam, a segunda ida leva vinte minutos. O escalonamento é abrir a trilha. $L$ são as **marcas**. Quem joga as marcas fora abre a mesma trilha toda vez que muda o lado direito.

```figura
titulo: Duas metades
plano: -0.4 11.4 -0.4 4
altura: igual
eixos: nenhum
passo: A matriz A, cheia.
retangulo neutro: 0 2.2 1 1 | 2
retangulo neutro: 1 2.2 1 1 | 1
retangulo neutro: 2 2.2 1 1 | 1
retangulo neutro: 0 1.2 1 1 | 4
retangulo neutro: 1 1.2 1 1 | 5
retangulo neutro: 2 1.2 1 1 | 3
retangulo neutro: 0 0.2 1 1 | 6
retangulo neutro: 1 0.2 1 1 | 9
retangulo neutro: 2 0.2 1 1 | 8
passo: Em U, a escada. Em L, os números usados para limpar: 2, 3 e 2.
retangulo neutro: 0 2.2 1 1 | 2
retangulo neutro: 1 2.2 1 1 | 1
retangulo neutro: 2 2.2 1 1 | 1
retangulo neutro: 0 1.2 1 1 | 4
retangulo neutro: 1 1.2 1 1 | 5
retangulo neutro: 2 1.2 1 1 | 3
retangulo neutro: 0 0.2 1 1 | 6
retangulo neutro: 1 0.2 1 1 | 9
retangulo neutro: 2 0.2 1 1 | 8
texto neutro: 3.5 1.7 | =
retangulo neutro: 4 2.2 1 1 | 1
retangulo neutro: 5 2.2 1 1 | 0
retangulo neutro: 6 2.2 1 1 | 0
retangulo verde: 4 1.2 1 1 | 2
retangulo neutro: 5 1.2 1 1 | 1
retangulo neutro: 6 1.2 1 1 | 0
retangulo verde: 4 0.2 1 1 | 3
retangulo verde: 5 0.2 1 1 | 2
retangulo neutro: 6 0.2 1 1 | 1
retangulo lilas: 8 2.2 1 1 | 2
retangulo lilas: 9 2.2 1 1 | 1
retangulo lilas: 10 2.2 1 1 | 1
retangulo neutro: 8 1.2 1 1 | 0
retangulo lilas: 9 1.2 1 1 | 3
retangulo lilas: 10 1.2 1 1 | 1
retangulo neutro: 8 0.2 1 1 | 0
retangulo neutro: 9 0.2 1 1 | 0
retangulo lilas: 10 0.2 1 1 | 3
texto verde: 5.5 3.6 | L
texto lilas: 9.5 3.6 | U
```

## Como achar

Escalone como sempre, **sem trocar linhas nem multiplicar linhas**, só com $L_i - m L_j$. E anote cada $m$ na casa que ele zerou.

### 1. Coluna 1

$L_2 - \verde{2}L_1$ e $L_3 - \verde{3}L_1$

### 2. O que ficou

$0\;3\;1$ e $0\;6\;5$

### 3. Coluna 2

$L_3 - \verde{2}L_2$: $0\;0\;3$

### 4. Monte

Os verdes em $L$, a escada em $U$

---

A matriz inteira em cada passo:

```conta
De $A$ até $U$, anotando os multiplicadores
\begin{pmatrix} 2 & 1 & 1 \\ 4 & 5 & 3 \\ 6 & 9 & 8 \end{pmatrix} | a matriz $A$; o primeiro pivô é 2
\begin{pmatrix} 2 & 1 & 1 \\ 0 & 3 & 1 \\ 6 & 9 & 8 \end{pmatrix} | $L_2 \to L_2 - 2L_1$: $4 \div 2 = 2$. Anote **2**
\begin{pmatrix} 2 & 1 & 1 \\ 0 & 3 & 1 \\ 0 & 6 & 5 \end{pmatrix} | $L_3 \to L_3 - 3L_1$: $6 \div 2 = 3$. Anote **3**
\begin{pmatrix} 2 & 1 & 1 \\ 0 & 3 & 1 \\ 0 & 0 & 3 \end{pmatrix} | $L_3 \to L_3 - 2L_2$: $6 \div 3 = 2$. Anote **2**. Este é o $U$
L = \begin{pmatrix} 1 & 0 & 0 \\ \verde{2} & 1 & 0 \\ \verde{3} & \verde{2} & 1 \end{pmatrix} | cada anotação na casa que ela zerou
```

Agora confira que o produto devolve $A$:

```conta
Multiplicar $L$ por $U$, linha por linha
1 \cdot (2, 1, 1) = (2, 1, 1) | linha 1 de $L$: uma vez a primeira de $U$
2 \cdot (2, 1, 1) + (0, 3, 1) = (4, 5, 3) | linha 2 de $L$: duas vezes a primeira mais a segunda
3 \cdot (2, 1, 1) + 2 \cdot (0, 3, 1) = (6, 9, 5) | linha 3 de $L$, começo: três da primeira, duas da segunda
(6, 9, 5) + (0, 0, 3) = (6, 9, 8) | e mais uma da terceira: são as linhas de $A$
```

> [!nao] O sinal em L
>
> A jogada foi $L_2 - 2L_1$, e em $L$ entra **$+2$**. $L$ é o caminho de **volta**, de $U$ para $A$, e na volta se soma o que se tirou.

```conta
De onde vem a fórmula $A = LU$
E_3E_2E_1A = U | cada jogada é uma matriz elementar, um carimbo à esquerda
A = E_1^{-1}E_2^{-1}E_3^{-1}U | desfaça uma por uma: a última a entrar é a primeira a sair
E_1^{-1}: \; L_2 + 2L_1 | desfazer $L_2 - 2L_1$ é **somar**
L = E_1^{-1}E_2^{-1}E_3^{-1} | o produto das voltas é o $L$, com os sinais positivos
```

## Resolver com ela

**$A\vec{x} = (5, 12, 20)$.** Troque por dois sistemas fáceis:

$$
L\vec{y} = \vec{b} \qquad\text{e depois}\qquad U\vec{x} = \vec{y}
$$

**Descendo**, com $L$:

- $y_1 = 5$;
- $2 \cdot 5 + y_2 = 12$, então $y_2 = 2$;
- $3 \cdot 5 + 2 \cdot 2 + y_3 = 20$, então $y_3 = 1$.

**Subindo**, com $U$:

- $3x_3 = 1$, então $x_3 = \frac{1}{3}$;
- $3x_2 + \frac{1}{3} = 2$, então $x_2 = \frac{5}{9}$;
- $2x_1 + \frac{5}{9} + \frac{1}{3} = 5$, então $x_1 = \frac{37}{18}$.

Por que dois sistemas bastam? Porque $A\vec{x} = L(U\vec{x})$. Chame $U\vec{x}$ de $\vec{y}$, e $A\vec{x} = \vec{b}$ vira $L\vec{y} = \vec{b}$.

```conta
A subida, com as frações abertas
3x_3 = 1 \;\Rightarrow\; x_3 = \frac{1}{3} | última linha de $U$ com $y_3 = 1$
3x_2 = 2 - \frac{1}{3} = \frac{5}{3} | segunda linha: passe o $x_3$; $2 = \frac{6}{3}$
x_2 = \frac{5}{9} | divida por 3
2x_1 = 5 - \frac{5}{9} - \frac{3}{9} | primeira linha, com $\frac{1}{3} = \frac{3}{9}$
2x_1 = \frac{45 - 8}{9} = \frac{37}{9} | $5 = \frac{45}{9}$, menos $\frac{8}{9}$
x_1 = \frac{37}{18} | divida por 2
```

Mudou o $\vec{b}$? Só repita as duas listas. A parte cara, achar $L$ e $U$, **não se repete**.

## Quanto se economiza

| Tarefa, com $n = 1000$ | Contas |
| --- | --- |
| achar $L$ e $U$ | cerca de 670 milhões |
| cada $\vec{b}$ | cerca de 2 milhões |

Cem lados direitos, sem LU: 67 bilhões. Com LU: menos de 1 bilhão.

## Quando o pivô é zero

$\begin{pmatrix} 0 & 1 \\ 2 & 3 \end{pmatrix}$ é inversível e **não tem** LU: o primeiro pivô é zero. A saída é trocar linhas antes, com uma matriz de [permutação](/conceitos/matrizes-elementares) $P$:

$$
PA = LU
$$

Com trocas, **toda** matriz quadrada tem. É a versão que os programas usam sempre, também para fugir de pivôs pequenos demais.

```conta
Trocar antes de decompor
PA = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} 0 & 1 \\ 2 & 3 \end{pmatrix} = \begin{pmatrix} 2 & 3 \\ 0 & 1 \end{pmatrix} | $P$ troca as linhas 1 e 2
L = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} \quad U = \begin{pmatrix} 2 & 3 \\ 0 & 1 \end{pmatrix} | já é escada: nada a zerar, e os multiplicadores são 0
LU = \begin{pmatrix} 2 & 3 \\ 0 & 1 \end{pmatrix} = PA | a decomposição vale para a matriz trocada
```

> [!sim] De brinde, o determinante
>
> O determinante de $A$ é o produto da diagonal de $U$, com o sinal trocado a cada troca de linhas. No exemplo, $2 \cdot 3 \cdot 3 = 18$. É assim que os computadores calculam [determinantes](/conceitos/determinante-por-escalonamento).

## Treine

**1.** LU de $\begin{pmatrix} 2 & 3 \\ 8 & 17 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> O multiplicador é $8 \div 2 = 4$. A jogada $L_2 \to L_2 - 4L_1$ dá $8 - 8 = 0$ e $17 - 12 = 5$.
>
> $$
> L = \begin{pmatrix} 1 & 0 \\ 4 & 1 \end{pmatrix} \quad U = \begin{pmatrix} 2 & 3 \\ 0 & 5 \end{pmatrix}
> $$
>
> Confira a linha 2: $4\,(2, 3) + (0, 5) = (8, 17)$.

**2.** Com ela, resolva para $\vec{b} = (5, 25)$.

> [!resposta] Ver a resposta
>
> Descendo: $y_1 = 5$ e $4 \cdot 5 + y_2 = 25$, então $y_2 = 5$.
>
> Subindo: $5x_2 = 5$ dá $x_2 = 1$. Depois $2x_1 + 3 \cdot 1 = 5$ dá $x_1 = 1$.
>
> Solução: **$(1, 1)$**. Confira: $2 + 3 = 5$ e $8 + 17 = 25$.

**3.** Determinante dessa matriz.

> [!resposta] Ver a resposta
>
> O produto da diagonal de $U$: $2 \cdot 5 = 10$.
>
> Pela fórmula do $2 \times 2$: $2 \cdot 17 - 3 \cdot 8 = 34 - 24 = 10$.
