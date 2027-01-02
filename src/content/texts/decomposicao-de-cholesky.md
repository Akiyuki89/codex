> [!definicao]
>
> Se $A$ é simétrica e [positiva definida](/conceitos/matrizes-positivas-definidas), existe uma única $L$ **triangular inferior**, de diagonal positiva, com

$$
A = LL^T
$$

> [!analogia] Um quadrado e o seu lado
>
> Dada a área 49, o lado é 7. Dada a “área” $A$, o “lado” é $L$. Só há lado de verdade se a área for positiva. E uma matriz tem muitos “lados” possíveis. O de Cholesky é o que vem em forma de **escada**, prático de usar.

```figura
titulo: L transforma o círculo na elipse
plano: -3.4 3.4 -3.2 3.2
altura: igual
controle: a 0.5 2.5 2 0.1
controle: b -1.5 1.5 1 0.1
controle: c 0.4 2 1.2 0.1
leitura: A = ({a^2}, {a*b}; {a*b}, {b^2+c^2})
circulo neutro: 0 0 1
parametrica verde: a*cos(t) b*cos(t)+c*sen(t) 0 6.2832
seta ambar: 0 0 a b
seta lilas: 0 0 0 c
```

## Passo a passo

**$A = \begin{pmatrix} 4 & 6 \\ 6 & 25 \end{pmatrix}$.** Procure $L = \begin{pmatrix} p & 0 \\ q & r \end{pmatrix}$, com $LL^T = \begin{pmatrix} p^2 & pq \\ pq & q^2 + r^2 \end{pmatrix}$.

```conta
De onde vem esse produto
p \cdot p + 0 \cdot 0 = p^2 | linha 1 de $L$ com coluna 1 de $L^T$, que é $(p, 0)$
q \cdot p + r \cdot 0 = pq | linha 2 de $L$ com a mesma coluna
q \cdot q + r \cdot r = q^2 + r^2 | linha 2 de $L$ com coluna 2 de $L^T$, que é $(q, r)$
p^2 = 4, \quad pq = 6, \quad q^2 + r^2 = 25 | iguale casa por casa com $A$ e resolva **nesta ordem**
```

### 1. Primeiro canto

$p^2 = 4$: $p = 2$

### 2. Embaixo dele

$2q = 6$: $q = 3$

### 3. Último

$9 + r^2 = 25$: $r = 4$

### 4. Pronto

$L = \begin{pmatrix} 2 & 0 \\ 3 & 4 \end{pmatrix}$

Com três linhas é a mesma dança: coluna por coluna, cada número sai dos que já estão prontos.

**$A = \begin{pmatrix} 4 & 2 & -2 \\ 2 & 10 & 2 \\ -2 & 2 & 6 \end{pmatrix}$.** Chame de $\ell_{ij}$ o número da linha $i$, coluna $j$ de $L$:

```conta
Cholesky com três linhas
\ell_{11} = \sqrt{4} = 2 | o canto: $\ell_{11}^2 = 4$
\ell_{21} = \frac{2}{2} = 1, \quad \ell_{31} = \frac{-2}{2} = -1 | a primeira coluna de $A$, dividida por $\ell_{11}$
\ell_{22} = \sqrt{10 - 1^2} = 3 | linha 2 ao quadrado: $\ell_{21}^2 + \ell_{22}^2 = 10$
\ell_{32} = \frac{2 - (-1)(1)}{3} = 1 | linha 3 com linha 2: $\ell_{31}\ell_{21} + \ell_{32}\ell_{22} = 2$
\ell_{33} = \sqrt{6 - (-1)^2 - 1^2} = 2 | linha 3 ao quadrado soma 6
L = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 0 \\ -1 & 1 & 2 \end{pmatrix} | junte as seis casas
```

## O teste de positividade mais barato

Se em algum passo aparecer a raiz de um número $\leq 0$, a matriz **não** é positiva definida. Os programas testam assim: tentam, e veem se falha.

> [!nao] Precisa ser simétrica
>
> Em uma matriz não simétrica, a conta até anda, mas olha só metade da tabela e o resultado não vale nada. Confira a simetria antes.

## Resolver sistemas

$A\vec{x} = \vec{b}$ vira duas escadas: $L\vec{y} = \vec{b}$, descendo, e $L^T\vec{x} = \vec{y}$, subindo. É a [LU](/conceitos/decomposicao-lu) com **metade** das contas e metade da memória, porque a segunda fatia é a primeira virada.

```conta
Resolver $4x + 6y = 10$ e $6x + 25y = 31$
L = \begin{pmatrix} 2 & 0 \\ 3 & 4 \end{pmatrix} | a mesma $A$ do começo, já decomposta
2y_1 = 10 \Rightarrow y_1 = 5 | descendo: primeira linha de $L\vec{y} = \vec{b}$
3 \cdot 5 + 4y_2 = 31 \Rightarrow y_2 = 4 | segunda linha, com o $y_1$ pronto
4y = 4 \Rightarrow y = 1 | subindo: última linha de $L^T\vec{x} = \vec{y}$
2x + 3 \cdot 1 = 5 \Rightarrow x = 1 | primeira linha de $L^T$, que é $(2, 3)$
4 + 6 = 10, \quad 6 + 25 = 31 | conferido nas equações do começo
```

E é estável sem trocar linhas: as casas de $L$ nunca crescem demais, porque a soma dos quadrados de cada linha é um número da diagonal de $A$.

## Fabricar dados correlacionados

Você quer simular altura e peso que **andem juntos**, com covariância $\Sigma$. Sorteie números independentes $\vec{z}$ e calcule

$$
\vec{x} = L\vec{z}, \qquad \Sigma = LL^T
$$

```conta
Por que a covariância sai certa
\text{cov}(\vec{x}) = \text{média de } \vec{x}\,\vec{x}^{\,T} | a definição, para dados de média zero
= \text{média de } L\vec{z}\,\vec{z}^{\,T}L^T | troque $\vec{x}$ por $L\vec{z}$; a transposta inverte a ordem
= L\,(\text{média de } \vec{z}\,\vec{z}^{\,T})\,L^T | $L$ é fixa: sai da média
= L\,I\,L^T = \Sigma | $\vec{z}$ é independente com variância 1: a covariância dele é $I$
```

```conta
Com $L$ de linhas $(2, 0)$ e $(3, 4)$
x_1 = 2z_1, \quad x_2 = 3z_1 + 4z_2 | a conta $L\vec{z}$, linha por linha
\text{var}(x_1) = 2^2 = 4 | variância: o número sai ao quadrado, e $z_1$ tem variância 1
\text{var}(x_2) = 3^2 + 4^2 = 25 | independentes: as variâncias somam
\text{cov}(x_1, x_2) = 2 \cdot 3 = 6 | só o $z_1$ aparece nos dois
\begin{pmatrix} 4 & 6 \\ 6 & 25 \end{pmatrix} | é a matriz $A$ do primeiro exemplo
```

É como na figura: a nuvem redonda vira a nuvem inclinada. Bancos fazem isso milhões de vezes por noite, para simular ações que sobem e descem juntas.

> [!sim] Sem raízes
>
> A versão $A = LDL^T$, com 1 na diagonal de $L$, evita raízes. Os números de $D$ são os **pivôs** do escalonamento. No primeiro exemplo: $4$ e $16$.

```conta
A versão sem raízes, no primeiro exemplo
\frac{6}{4} = 1,5 | quanto da linha 1 se tira da linha 2 no escalonamento
25 - 1,5 \cdot 6 = 16 | o segundo pivô
L = \begin{pmatrix} 1 & 0 \\ 1,5 & 1 \end{pmatrix}, \quad D = \begin{pmatrix} 4 & 0 \\ 0 & 16 \end{pmatrix} | o multiplicador vai em $L$, os pivôs em $D$
1,5^2 \cdot 4 + 16 = 9 + 16 = 25 | conferindo o último canto de $LDL^T$
```

```conta
O determinante sai junto
\det A = \det L \cdot \det L^T | o determinante de um produto é o produto
= (\det L)^2 | transpor não muda o determinante
= (2 \cdot 4)^2 = 64 | em uma triangular, é o produto da diagonal
4 \cdot 25 - 6 \cdot 6 = 64 | a conta direta em $A$ confirma
```

## Treine

**1.** Cholesky de $\begin{pmatrix} 9 & 3 \\ 3 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $p^2 = 9$: $p = 3$.
>
> $3q = 3$: $q = 1$.
>
> $1 + r^2 = 5$: $r = 2$.
>
> $$
> L = \begin{pmatrix} 3 & 0 \\ 1 & 2 \end{pmatrix}
> $$

**2.** De $\begin{pmatrix} 1 & 2 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $p^2 = 1$: $p = 1$.
>
> $1 \cdot q = 2$: $q = 2$.
>
> $4 + r^2 = 3$ daria $r^2 = -1$. Não há raiz: **não existe**, porque a matriz não é positiva definida.

**3.** A diagonal de $L$ é $1, 2, 5$. $\det A$?

> [!resposta] Ver a resposta
>
> $\det L = 1 \cdot 2 \cdot 5 = 10$.
>
> $\det A = 10^2 =$ **$100$**.
