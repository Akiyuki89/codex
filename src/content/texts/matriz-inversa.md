> [!definicao]
>
> A **inversa** de uma matriz quadrada $A$, escrita $A^{-1}$, é a que **desfaz** $A$:

$$
A^{-1}A = AA^{-1} = I
$$

Se ela existe, $A$ é **inversível**. Se não existe, $A$ é **singular**.

> [!analogia] O zíper e o liquidificador
>
> O zíper abriu? Feche, e volta tudo ao que era. Abrir tem inversa. Agora bata banana com leite. Existe máquina que devolva a banana? Não: a informação de “onde estava cada coisa” se perdeu. Há matrizes-zíper e matrizes-liquidificador.

```figura
titulo: Deformar e voltar
plano: -1 6.4 -1 4.6
altura: igual
passo: O quadrado de saída.
poligono neutro: 0 0 2 0 2 2 0 2
passo: A matriz A o deforma.
poligono neutro: 0 0 2 0 2 2 0 2
poligono verde: 0 0 4 0 6 2 2 2
passo: A inversa traz de volta cada ponto ao lugar.
poligono neutro: 0 0 4 0 6 2 2 2
poligono ambar: 0 0 2 0 2 2 0 2
seta lilas: 5.6 2.4 2.4 2.4
```

## A fórmula do 2 × 2

$$
\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}
$$

De onde ela vem? Procure a primeira coluna da inversa: os números $x$ e $y$ que fazem $A$ dar $(1, 0)$.

```conta
Descobrir a primeira coluna
ax + by = 1 \qquad cx + dy = 0 | a matriz vezes $(x, y)$ tem de dar $(1, 0)$
adx + bdy = d | multiplique a primeira equação por $d$
bcx + bdy = 0 | multiplique a segunda por $b$
(ad - bc)x = d | subtraia: $bdy$ aparece nas duas e some
x = \frac{d}{ad - bc} | divida, se $ad - bc$ não for zero
y = \frac{-c}{ad - bc} | da mesma forma, eliminando o $x$: é a coluna $(d, -c)$
```

Pedindo $(0, 1)$ no lugar de $(1, 0)$, sai a segunda coluna, $(-b, a)$. Agora a prova de que a fórmula funciona sempre:

```conta
Multiplicar e ver a identidade
\begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} | ainda sem dividir
= \begin{pmatrix} ad-bc & -ab+ba \\ cd-dc & -cb+da \end{pmatrix} | linha com coluna, quatro vezes
= \begin{pmatrix} ad-bc & 0 \\ 0 & ad-bc \end{pmatrix} | fora da diagonal tudo se cancela: $ab = ba$
= (ad - bc) \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | ponha o número comum para fora: dividir por ele dá $I$
```

**Inverta $\begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix}$.**

### 1. O número de baixo

$4 \cdot 2 - 7 \cdot 1 = 1$

### 2. Troque a diagonal

$4$ e $2$ trocam de lugar

### 3. Vire os outros sinais

$-7$ e $-1$

### 4. Divida

$\begin{pmatrix} 2 & -7 \\ -1 & 4 \end{pmatrix}$

---

Sempre confira multiplicando: tem de dar a identidade.

```conta
A prova real
\begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix} \begin{pmatrix} 2 & -7 \\ -1 & 4 \end{pmatrix} | a matriz vezes a inversa que achamos
= \begin{pmatrix} 8-7 & -28+28 \\ 2-2 & -7+8 \end{pmatrix} | linha com coluna
= \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | é a identidade: está certo
```

> [!nao] Trocar é na diagonal, sinal é nas outras
>
> Muita gente faz o contrário. Diagonal principal: **lugares**. As outras duas: **sinais**.

## Quando não existe

O número $ad - bc$ é o [determinante](/conceitos/o-que-o-determinante-mede). Se for **zero**, a fórmula pede uma divisão por zero: não há inversa.

$\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ tem $ad - bc = 4 - 4 = 0$. Veja o que ela faz com dois pontos diferentes:

```conta
Dois pontos, uma saída
\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix} \begin{pmatrix} 2 \\ 0 \end{pmatrix} = \begin{pmatrix} 2+0 \\ 4+0 \end{pmatrix} = \begin{pmatrix} 2 \\ 4 \end{pmatrix} | entrou $(2, 0)$
\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix} \begin{pmatrix} 0 \\ 1 \end{pmatrix} = \begin{pmatrix} 0+2 \\ 0+4 \end{pmatrix} = \begin{pmatrix} 2 \\ 4 \end{pmatrix} | entrou $(0, 1)$, e saiu o **mesmo** ponto
(2, 4) \to \;? | a inversa teria de devolver $(2, 0)$ e $(0, 1)$ ao mesmo tempo
```

Dois pontos diferentes caíram no **mesmo lugar**. Olhando a saída, não dá para saber de qual se veio.

```figura
titulo: Esmagou, não volta
plano: -1 6.4 -1.4 6
altura: igual
controle: d 1 4 3 0.25
leitura: linhas (1, 2) e (1, {d})   determinante = {d-2}
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 1 1 3 1+d 2 d
seta ambar: 0 0 1 1
seta lilas: 0 0 2 d
```

Leve o controle até $d = 2$: o paralelogramo vira um risco. Aí não há volta.

## Resolver sistemas

De $A\vec{x} = \vec{b}$, multiplique **pela esquerda** por $A^{-1}$:

$$
\vec{x} = A^{-1}\vec{b}
$$

```conta
Por que a inversa resolve
A\vec{x} = \vec{b} | o sistema
A^{-1}(A\vec{x}) = A^{-1}\vec{b} | multiplique os dois lados, pela esquerda
(A^{-1}A)\vec{x} = A^{-1}\vec{b} | reagrupe
I\vec{x} = A^{-1}\vec{b} | $A^{-1}A = I$, pela definição
\vec{x} = A^{-1}\vec{b} | a identidade não muda nada
```

**$4x + 7y = 1$ e $x + 2y = 0$**, com a inversa que já temos. Linha 1: $2 \cdot 1 - 7 \cdot 0 = 2$. Linha 2: $-1 \cdot 1 + 4 \cdot 0 = -1$.

$$
\begin{pmatrix} 2 & -7 \\ -1 & 4 \end{pmatrix}\begin{pmatrix} 1 \\ 0 \end{pmatrix} = \begin{pmatrix} 2 \\ -1 \end{pmatrix}
$$

Então $x = 2$ e $y = -1$. Confira: $4 \cdot 2 + 7 \cdot (-1) = 1$ e $2 + 2 \cdot (-1) = 0$.

Vale a pena quando a mesma $A$ aparece com **muitos** lados direitos diferentes. Para um só, [escalonar](/conceitos/escalonamento) dá menos trabalho.

> [!sim] Não existe dividir por matriz
>
> Ninguém escreve $\frac{B}{A}$, porque $A^{-1}B$ e $BA^{-1}$ são coisas diferentes. Diga sempre de que lado a inversa entra.

## Fatos rápidos

- A inversa é **única**.
- Se $BA = I$ e as duas são quadradas, então $AB = I$ também: basta conferir um lado.
- A inversa da inversa é a original.
- Diagonal: inverta cada número. $\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}^{-1} = \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & \frac{1}{5} \end{pmatrix}$.
- Rotação: gire para o outro lado.

```conta
Por que a inversa é única
BA = I \qquad AC = I | suponha duas inversas de $A$, chamadas $B$ e $C$
B = BI | multiplicar pela identidade não muda nada
= B(AC) | troque $I$ por $AC$
= (BA)C | reagrupe
= IC = C | $BA$ também é a identidade: as duas eram a mesma
```

Para $3 \times 3$ ou mais, há um [método por linhas](/conceitos/calcular-a-matriz-inversa).

## Treine

**1.** Inversa de $\begin{pmatrix} 3 & 5 \\ 1 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $ad - bc = 3 \cdot 2 - 5 \cdot 1 = 1$.
>
> Troque a diagonal e vire os outros sinais:
>
> $$
> \begin{pmatrix} 2 & -5 \\ -1 & 3 \end{pmatrix}
> $$
>
> Confira a primeira linha do produto: $3 \cdot 2 + 5 \cdot (-1) = 1$ e $3 \cdot (-5) + 5 \cdot 3 = 0$.

**2.** $\begin{pmatrix} 3 & 6 \\ 1 & 2 \end{pmatrix}$ é inversível?

> [!resposta] Ver a resposta
>
> $ad - bc = 3 \cdot 2 - 6 \cdot 1 = 6 - 6 = 0$.
>
> Com zero embaixo, a fórmula não existe: **não** é inversível. A linha 1 é o triplo da linha 2.

**3.** Inversa de $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$, sem fórmula.

> [!resposta] Ver a resposta
>
> Ela leva $(x, y)$ a $(2x, 2y)$: dobra tudo. A inversa corta pela metade:
>
> $$
> \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & \frac{1}{2} \end{pmatrix}
> $$
>
> Confira: $2 \cdot \frac{1}{2} = 1$ nas duas casas da diagonal.
