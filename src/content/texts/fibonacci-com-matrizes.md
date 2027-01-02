> [!definicao]
>
> A sequência $1, 1, 2, 3, 5, 8, 13, \dots$, em que cada número é a soma dos dois anteriores, é um passo de matriz:

$$
\begin{pmatrix} F_{n+1} \\ F_n \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} F_n \\ F_{n-1} \end{pmatrix}
$$

```conta
Um passo, com números
\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 5 \\ 3 \end{pmatrix} = \begin{pmatrix} 5+3 \\ 5 \end{pmatrix} | linha 1: some os dois. Linha 2: guarde o mais novo
= \begin{pmatrix} 8 \\ 5 \end{pmatrix} | o próximo par
\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 8 \\ 5 \end{pmatrix} = \begin{pmatrix} 13 \\ 8 \end{pmatrix} | e o seguinte: $5, 8, 13$
```

> [!analogia] A fila que se lembra de dois
>
> Para saber o próximo, você precisa dos dois últimos. Anote os dois em um papel. A matriz recebe o papel e devolve o papel **atualizado**: soma os dois, e empurra o mais velho para fora. Repetir a sequência virou repetir a mesma operação.

```figura
titulo: Os pontos correm para a reta do número de ouro
plano: -1 14.4 -1 9.4
altura: igual
curva ambar: x/1.6180 | inclinação 1/φ @ 10.6 5
ponto verde: 1 1
ponto verde: 2 1
ponto verde: 3 2
ponto verde: 5 3
ponto verde: 8 5
ponto verde: 13 8
segmento neutro: 1 1 2 1
segmento neutro: 2 1 3 2
segmento neutro: 3 2 5 3
segmento neutro: 5 3 8 5
segmento neutro: 8 5 13 8
```

## Os autovalores

### 1. Equação

$\lambda^2 - \lambda - 1 = 0$

### 2. Raízes

$\varphi = \frac{1 + \sqrt{5}}{2} \approx 1,618$ e $\psi = \frac{1 - \sqrt{5}}{2} \approx -0,618$

### 3. Autovetores

$(\varphi, 1)$ e $(\psi, 1)$

### 4. Parta o começo

$(1, 0) = \frac{1}{\sqrt{5}}\left[(\varphi, 1) - (\psi, 1)\right]$

---

```conta
As quatro etapas, abertas
\begin{vmatrix} 1-\lambda & 1 \\ 1 & -\lambda \end{vmatrix} = \lambda^2 - \lambda - 1 | traço 1 e determinante $-1$
\lambda = \frac{1 \pm \sqrt{1 + 4}}{2} = \frac{1 \pm \sqrt{5}}{2} | Bhaskara
x - \lambda y = 0 \;\Rightarrow\; (\lambda, 1) | a linha 2 de $A - \lambda I$: com $y = 1$, $x = \lambda$
\varphi - \psi = \sqrt{5} | a diferença das raízes: os $\frac{1}{2}$ se cancelam
(\varphi, 1) - (\psi, 1) = (\sqrt{5}, 0) | subtraia os autovetores
\frac{1}{\sqrt{5}}(\sqrt{5}, 0) = (1, 0) | divida: é o par de partida, $F_1 = 1$ e $F_0 = 0$
```

Cada pedaço cresce pelo próprio autovalor. Olhe a segunda coordenada:

$$
F_n = \frac{\varphi^n - \psi^n}{\sqrt{5}}
$$

É a **fórmula de Binet**. Cheia de raízes, e sempre dá inteiro.

```conta
Testar em $F_2$ e em $F_{10}$
\varphi^2 - \psi^2 = (\varphi - \psi)(\varphi + \psi) | diferença de quadrados
= \sqrt{5} \cdot 1 = \sqrt{5} | a soma das raízes é o traço, 1
F_2 = \frac{\sqrt{5}}{\sqrt{5}} = 1 | certo
\varphi^{10} \approx 122,9919 \quad \psi^{10} \approx 0,0081 | agora com $n = 10$
\frac{122,9919 - 0,0081}{2,23607} \approx \frac{122,9838}{2,23607} \approx 55 | $F_{10} = 55$
```

## O que se lê nela

- $\psi^n$ encolhe rápido. Então $F_n$ é $\frac{\varphi^n}{\sqrt{5}}$ **arredondado**. $F_{20}$: $6765,00003 \to 6765$.
- A razão entre vizinhos vai para $\varphi$: $\frac{13}{8} = 1,625$; $\frac{89}{55} \approx 1,6182$. É o [autovalor dominante](/conceitos/potencias-de-matrizes).
- Os pontos da figura pulam de um lado para o outro da reta, porque $\psi$ é **negativo**.

> [!sim] De brinde
>
> O determinante da matriz é $-1$. Elevando a $n$: $F_{n+1}F_{n-1} - F_n^2 = (-1)^n$. Confira: $8 \cdot 3 - 5^2 = -1$ ✓. Uma identidade antiga, provada em uma linha.

```conta
De onde vem o brinde
\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^2 = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} | as casas são $F_3, F_2, F_2, F_1$
\begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}^3 = \begin{pmatrix} 3 & 2 \\ 2 & 1 \end{pmatrix} | agora $F_4, F_3, F_3, F_2$
A^n = \begin{pmatrix} F_{n+1} & F_n \\ F_n & F_{n-1} \end{pmatrix} | o padrão continua: cada passo soma duas casas vizinhas
F_{n+1}F_{n-1} - F_n^2 = \det(A^n) | o determinante dessa tabela
= (\det A)^n = (-1)^n | o determinante de uma potência é a potência do determinante
```

## Outras recorrências

**$a_{n+1} = 5a_n - 6a_{n-1}$, com $a_0 = 0$, $a_1 = 1$.** Matriz $\begin{pmatrix} 5 & -6 \\ 1 & 0 \end{pmatrix}$; $\lambda^2 - 5\lambda + 6 = 0$: 3 e 2. Então $a_n = c_1 3^n + c_2 2^n$. Com $a_0$ e $a_1$: $a_n = 3^n - 2^n$.

```conta
Achar os coeficientes e conferir
c_1 + c_2 = 0 | $n = 0$: as duas potências valem 1
3c_1 + 2c_2 = 1 | $n = 1$
3c_1 - 2c_1 = 1 \;\Rightarrow\; c_1 = 1 | troque $c_2$ por $-c_1$
c_2 = -1 | o oposto: $a_n = 3^n - 2^n$
a_2 = 5 \cdot 1 - 6 \cdot 0 = 5 \quad 9 - 4 = 5 | pela regra e pela fórmula
a_3 = 5 \cdot 5 - 6 \cdot 1 = 19 \quad 27 - 8 = 19 | de novo, iguais
```

Atalho: a equação característica se lê direto da recorrência, trocando $a_{n+1}, a_n, a_{n-1}$ por $\lambda^2, \lambda, 1$.

> [!nao] Raiz dupla muda a fórmula
>
> $a_{n+1} = 4a_n - 4a_{n-1}$ tem $\lambda = 2$ duplo. A resposta é $(c_1 + c_2n)2^n$, com um $n$ solto: é o [bloco de Jordan](/conceitos/forma-de-jordan) aparecendo.

```conta
Com $a_0 = 1$ e $a_1 = 6$
(c_1 + 0)2^0 = 1 \;\Rightarrow\; c_1 = 1 | $n = 0$
(1 + c_2) \cdot 2 = 6 \;\Rightarrow\; c_2 = 2 | $n = 1$
a_n = (1 + 2n)2^n | a fórmula
a_2 = 4 \cdot 6 - 4 \cdot 1 = 20 \quad (1 + 4) \cdot 4 = 20 | pela regra e pela fórmula: iguais
```

## Para computador, some rápido

$F_{1000}$ por soma pede mil contas. Pela matriz, dobrando a potência, umas **dez** multiplicações. É a resposta favorita em entrevistas de programação.

## Treine

**1.** $F_{11}$ e $F_{12}$, sabendo $F_9 = 34$ e $F_{10} = 55$.

> [!resposta] Ver a resposta
>
> $F_{11} = 55 + 34 = 89$.
>
> $F_{12} = 89 + 55 = 144$.

**2.** Resolva $a_{n+1} = 3a_n - 2a_{n-1}$, com $a_0 = 0$, $a_1 = 1$.

> [!resposta] Ver a resposta
>
> $\lambda^2 - 3\lambda + 2 = 0$: $\lambda = 2$ e $\lambda = 1$. Então $a_n = c_1 2^n + c_2$.
>
> $n = 0$: $c_1 + c_2 = 0$. $n = 1$: $2c_1 + c_2 = 1$. Logo $c_1 = 1$ e $c_2 = -1$.
>
> $a_n = 2^n - 1$. Confira: $a_2 = 3 \cdot 1 - 0 = 3 = 4 - 1$ ✓.

**3.** Matriz de $a_{n+1} = 2a_n + a_{n-1}$.

> [!resposta] Ver a resposta
>
> Linha de cima: os coeficientes da regra, $2$ e $1$. Linha de baixo: guarda o $a_n$, $1$ e $0$.
>
> $$
> \begin{pmatrix} 2 & 1 \\ 1 & 0 \end{pmatrix}
> $$
