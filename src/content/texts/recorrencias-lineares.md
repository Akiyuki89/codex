> [!definicao]
>
> Uma recorrência **linear homogênea** de ordem 2 é $a_n = p\,a_{n-1} + q\,a_{n-2}$. A sua **equação característica** é $r^2 = pr + q$. Com raízes diferentes $r_1$ e $r_2$, a solução é $a_n = A\,r_1^n + B\,r_2^n$.

> [!analogia] Receita de bolo de família
>
> Todos os bolos da família misturam só **dois** sabores puros. A receita de cada tia muda apenas as **quantidades** $A$ e $B$. A equação característica descobre os sabores; os dois primeiros termos dizem as quantidades.

```figura
titulo: Duas potências somadas: aₙ = 2ⁿ + (−1)ⁿ
plano: -0.7 5.7 -4 38
altura: 270
eixos: x
passo: O sabor que manda: 2ⁿ.
pontos verde: 2^k 0 5
passo: O outro balança: (−1)ⁿ.
pontos ambar: cos(pi*k) 0 5
passo: A soma: 2, 1, 5, 7, 17, 31.
pontos lilas: 2^k+cos(pi*k) 0 5
```

## A receita

**$a_n = a_{n-1} + 2a_{n-2}$, com $a_0 = 2$ e $a_1 = 1$.**

### 1. Chute uma potência

$a_n = r^n$ vira $r^n = r^{n-1} + 2r^{n-2}$

### 2. Divida por $r^{n-2}$

$r^2 = r + 2$, isto é, $r^2 - r - 2 = 0$

### 3. Ache as raízes

$r = 2$ e $r = -1$

### 4. Misture

$a_n = A \cdot 2^n + B \cdot (-1)^n$

### 5. Use os primeiros termos

$n = 0$: $A + B = 2$. $n = 1$: $2A - B = 1$. Então $A = 1$, $B = 1$.

$$
a_n = 2^n + (-1)^n
$$

## Raiz repetida

**$a_n = 4a_{n-1} - 4a_{n-2}$, com $a_0 = 1$, $a_1 = 4$.** A equação $r^2 - 4r + 4 = 0$ só tem $r = 2$. Falta um sabor! O segundo é $n \cdot 2^n$:

$$
a_n = (A + Bn) \cdot 2^n
$$

$n = 0$: $A = 1$. $n = 1$: $2(1 + B) = 4$, então $B = 1$. Logo $a_n = (1 + n)2^n$.

## Fibonacci sai daqui

$r^2 = r + 1$ tem raízes $\varphi$ e $\psi$. Com $F_0 = 0$ e $F_1 = 1$: $A = \frac{1}{\sqrt5}$ e $B = -\frac{1}{\sqrt5}$. É a fórmula de Binet.

## O que as raízes contam

| Maior raiz, sem o sinal | Comportamento |
| --- | --- |
| maior que 1 | explode |
| igual a 1 | não explode como potência |
| menor que 1 | morre em zero |

O termo com a **maior raiz** domina tudo depois de um tempo.

## Por que a mistura funciona

Se $r_1^n$ e $r_2^n$ obedecem à regra, qualquer $A r_1^n + B r_2^n$ também obedece, porque a regra só soma e multiplica por números fixos. É a mesma ideia das combinações em [Álgebra Linear](/conceitos/combinacao-linear) e das [equações diferenciais lineares](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem).

> [!atencao] Só para as lineares
>
> $a_n = a_{n-1}^2$ ou $a_n = n\,a_{n-1}$ não entram aqui. Os coeficientes têm de ser números **fixos**, e os termos, sem potência.

## Treine

**1.** $a_n = 5a_{n-1} - 6a_{n-2}$. Quais as raízes?

> [!resposta] Ver a resposta
>
> $r^2 - 5r + 6 = 0$: **2 e 3**

**2.** Com $a_0 = 0$ e $a_1 = 1$, ache a fórmula.

> [!resposta] Ver a resposta
>
> $A + B = 0$, $2A + 3B = 1$: $a_n = 3^n - 2^n$

**3.** $a_n = 6a_{n-1} - 9a_{n-2}$: qual a forma da solução?

> [!resposta] Ver a resposta
>
> Raiz dupla 3: $(A + Bn) \cdot 3^n$
