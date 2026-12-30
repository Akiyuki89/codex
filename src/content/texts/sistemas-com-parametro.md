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

Olhe o quinto caso com calma: a segunda é a primeira vezes $-1$. É a **mesma reta** outra vez: infinitas.

> [!nao] O determinante zero não diz qual
>
> Ele avisa “não é única”. Se é nenhuma ou infinitas, só o teste diz. Nunca escreva “impossível” só porque deu zero.

## Um em que os dois casos aparecem

**$\begin{cases} x + 2y = 3 \\ 2x + ay = b \end{cases}$**, com dois parâmetros. Subtraia o dobro da primeira:

$$
(a - 4)y = b - 6
$$

Toda a discussão está nesta linha:

| Caso | Fica | Soluções |
| --- | --- | --- |
| $a \neq 4$ | $y = \frac{b - 6}{a - 4}$ | uma |
| $a = 4$, $b = 6$ | $0 = 0$ | infinitas |
| $a = 4$, $b \neq 6$ | $0 = $ algo | **nenhuma** |

> [!nao] Dividir por a letra
>
> Escrever $y = \frac{b - 6}{a - 4}$ e seguir em frente esquece $a = 4$, que é justamente o caso interessante. Antes de dividir, pergunte: **e se for zero?**

## Com três letras

**$\begin{cases} x + y + z = 1 \\ x + 2y + 3z = 2 \\ x + 3y + kz = 3 \end{cases}$** Escalone: subtraia a primeira das outras.

$$
y + 2z = 1 \qquad 2y + (k - 1)z = 2
$$

Subtraia o dobro: $(k - 5)z = 0$.

- $k \neq 5$: $z = 0$, $y = 1$, $x = 0$. Única.
- $k = 5$: $0 = 0$. **Infinitas**, com $z$ livre.

Não existe $k$ que o torne impossível, porque o lado direito também zerou.

> [!sim] No homogêneo, só há duas hipóteses
>
> Se todos os lados direitos são zero, o zero é sempre solução. A pergunta vira: “para que $k$ existe **outra**?” Resposta: os que zeram o determinante. É exatamente a conta dos [autovalores](/conceitos/polinomio-caracteristico), com $\lambda$ no papel de parâmetro.

## Treine

**1.** Para que $m$ o sistema $\begin{cases} mx + 2y = 1 \\ 3x + y = 4 \end{cases}$ tem solução única?

> [!resposta] Ver a resposta
>
> $m - 6 \neq 0$: $m \neq 6$.

**2.** E em $m = 6$?

> [!resposta] Ver a resposta
>
> $6x + 2y = 1$ e $6x + 2y = 8$: **impossível**.

**3.** Para que $k$ o sistema $x + ky = 0$, $kx + 4y = 0$ tem solução além do zero?

> [!resposta] Ver a resposta
>
> $4 - k^2 = 0$: $k = \pm 2$.
