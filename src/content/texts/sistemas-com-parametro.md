> [!definicao]
>
> Um **parâmetro** é uma letra que vale como número fixo, só que ainda não escolhido. **Discutir** o sistema é dizer, para cada valor dela, quantas [soluções](/conceitos/quantas-solucoes-tem-um-sistema) existem.

> [!analogia] O botão do forno
>
> A receita é a mesma. O botão da temperatura é que muda. Em quase toda posição, o bolo sai. Em uma ou duas posições, dá tudo errado: queima, ou fica cru. Discutir o sistema é achar as **posições problemáticas** do botão, e dizer que problema há em cada uma.

```figura
titulo: Gire a reta com o botão k
plano: -4.4 4.4 -3.4 4.4
altura: igual
controle: k -3 3 0.5 0.25
leitura: k = {k}. As retas se cruzam em um ponto, menos em k = 1 e k = −1, em que viram a mesma
curva lilas: 1-k*x
parametrica verde: k-k*t t -6 6
```

As retas são $kx + y = 1$ e $x + ky = k$.

## Passo a passo

### 1. O determinante

$\begin{vmatrix} k & 1 \\ 1 & k \end{vmatrix} = k^2 - 1$

### 2. Onde zera

$k = 1$ e $k = -1$

### 3. Fora deles

$k \neq \pm 1$: solução **única**

### 4. k = 1

$x + y = 1$ e $x + y = 1$: a mesma reta, **infinitas**

### 5. k = −1

$-x + y = 1$ e $x - y = -1$

---

Olhe o quinto caso com calma: a segunda é a primeira vezes $-1$. É a **mesma reta** outra vez: infinitas.

```conta
A solução única, para $k$ diferente de $1$ e $-1$
kx + y = 1 \quad x + ky = k | o sistema
y = 1 - kx | isole $y$ na primeira
x + k(1 - kx) = k | ponha na segunda
x + k - k^2x = k | o $k$ multiplica os dois de dentro
(1 - k^2)x = 0 | o $k$ cancela dos dois lados; junte os $x$
x = 0 | como $1 - k^2$ não é zero, dá para dividir
y = 1 - k \cdot 0 = 1 | para todos esses $k$, a solução é $(0, 1)$
```

Isso explica a figura: o cruzamento fica parado em $(0, 1)$ enquanto as retas giram.

> [!nao] O determinante zero não diz qual
>
> Ele avisa “não é única”. Se é nenhuma ou infinitas, só o teste diz. Nunca escreva “impossível” só porque deu zero.

## Um em que os dois casos aparecem

**$\begin{cases} x + 2y = 3 \\ 2x + ay = b \end{cases}$**, com dois parâmetros.

```conta
Chegar à linha que decide
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 2 & a & b \end{array}\right) | o sistema em forma de matriz, com as letras dentro
(2x + ay) - 2(x + 2y) = b - 2 \cdot 3 | subtraia o dobro da primeira linha
ay - 4y = b - 6 | o $x$ some: $2x - 2x$
(a - 4)y = b - 6 | ponha o $y$ em evidência
```

Ficou uma equação de uma letra só:

$$
(a - 4)y = b - 6
$$

Toda a discussão está nesta linha:

| Caso | Fica | Soluções |
| --- | --- | --- |
| $a \neq 4$ | $y = \frac{b - 6}{a - 4}$ | uma |
| $a = 4$, $b = 6$ | $0 = 0$ | infinitas |
| $a = 4$, $b \neq 6$ | $0 = $ algo | **nenhuma** |

```conta
Um exemplo de cada caso
a = 5, \; b = 8: \; 1y = 2 | $y = 2$ e $x = 3 - 2 \cdot 2 = -1$: uma solução
a = 4, \; b = 6: \; 0y = 0 | qualquer $y$ serve, com $x = 3 - 2y$: infinitas
a = 4, \; b = 7: \; 0y = 1 | nenhum número vezes zero dá 1: nenhuma
```

> [!nao] Dividir por a letra
>
> Escrever $y = \frac{b - 6}{a - 4}$ e seguir em frente esquece $a = 4$, que é justamente o caso interessante. Antes de dividir, pergunte: **e se for zero?**

## Com três letras

**$\begin{cases} x + y + z = 1 \\ x + 2y + 3z = 2 \\ x + 3y + kz = 3 \end{cases}$**

```conta
Escalonar com o $k$ dentro
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 1 \\ 1 & 2 & 3 & 2 \\ 1 & 3 & k & 3 \end{array}\right) | o sistema em forma de matriz
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 1 \\ 0 & 1 & 2 & 1 \\ 0 & 2 & k-1 & 2 \end{array}\right) | subtraia a linha 1 da 2 e da 3
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 1 \\ 0 & 1 & 2 & 1 \\ 0 & 0 & k-5 & 0 \end{array}\right) | subtraia duas vezes a linha 2: $k - 1 - 4 = k - 5$ e $2 - 2 = 0$
(k - 5)z = 0 | a última linha decide tudo
```

- $k \neq 5$: divida por $k - 5$, e $z = 0$. Subindo, $y + 0 = 1$ dá $y = 1$, e $x + 1 + 0 = 1$ dá $x = 0$. **Única**: $(0, 1, 0)$.
- $k = 5$: $0 = 0$. **Infinitas**, com $z = t$ livre: $y = 1 - 2t$ e $x = 1 - (1 - 2t) - t = t$.

Não existe $k$ que o torne impossível, porque o lado direito também zerou.

> [!sim] No homogêneo, só há duas hipóteses
>
> Se todos os lados direitos são zero, o zero é sempre solução. A pergunta vira: “para que $k$ existe **outra**?” Resposta: os que zeram o determinante. É exatamente a conta dos [autovalores](/conceitos/polinomio-caracteristico), com $\lambda$ no papel de parâmetro.

## Treine

**1.** Para que $m$ o sistema $\begin{cases} mx + 2y = 1 \\ 3x + y = 4 \end{cases}$ tem solução única?

> [!resposta] Ver a resposta
>
> $$
> \begin{vmatrix} m & 2 \\ 3 & 1 \end{vmatrix} = m \cdot 1 - 2 \cdot 3 = m - 6
> $$
>
> Solução única quando o determinante não é zero: $m - 6 \neq 0$, ou seja, **$m \neq 6$**.

**2.** E em $m = 6$?

> [!resposta] Ver a resposta
>
> O sistema fica $6x + 2y = 1$ e $3x + y = 4$.
>
> Dobre a segunda: $6x + 2y = 8$.
>
> A mesma conta teria de dar 1 e 8: **impossível**.

**3.** Para que $k$ o sistema $x + ky = 0$, $kx + 4y = 0$ tem solução além do zero?

> [!resposta] Ver a resposta
>
> O determinante tem de ser zero: $1 \cdot 4 - k \cdot k = 4 - k^2 = 0$.
>
> $k^2 = 4$, então **$k = 2$ ou $k = -2$**.
>
> Com $k = 2$, as duas dizem $x + 2y = 0$: $(2, -1)$ resolve.
