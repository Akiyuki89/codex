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

```conta
Bhaskara
\Delta = (-1)^2 - 4 \cdot 1 \cdot (-2) | $b^2 - 4ac$, com $a = 1$, $b = -1$, $c = -2$
\Delta = 1 + 8 = 9 | a raiz de 9 é 3
r = \frac{1 \pm 3}{2} | $\frac{-b \pm \sqrt\Delta}{2a}$
r = 2 \;\text{ ou }\; r = -1 | os dois sabores
```

### 4. Misture

$a_n = A \cdot 2^n + B \cdot (-1)^n$

### 5. Use os primeiros termos

```conta
Ache $A$ e $B$
A + B = 2 | $n = 0$: $2^0 = 1$ e $(-1)^0 = 1$
2A - B = 1 | $n = 1$: $2^1 = 2$ e $(-1)^1 = -1$
3A = 3 | some as duas linhas: o $B$ cancela
A = 1, \quad B = 1 | $1 + B = 2$
```

$$
a_n = 2^n + (-1)^n
$$

```conta
Confira o $a_4$ dos dois jeitos
a_2 = 1 + 2 \cdot 2 = 5 | a regra: o anterior mais 2 vezes o de trás
a_3 = 5 + 2 \cdot 1 = 7 | a regra de novo
a_4 = 7 + 2 \cdot 5 = 17 | pela regra
a_4 = 2^4 + (-1)^4 = 17 | pela fórmula: **bateu**, sem passar pelos do meio
```

## Raiz repetida

**$a_n = 4a_{n-1} - 4a_{n-2}$, com $a_0 = 1$, $a_1 = 4$.** A equação $r^2 - 4r + 4 = 0$ só tem $r = 2$. Falta um sabor! O segundo é $n \cdot 2^n$:

$$
a_n = (A + Bn) \cdot 2^n
$$

Por que $n \cdot 2^n$ também serve? Ponha na regra e veja:

```conta
Teste do segundo sabor
4(n-1)2^{n-1} - 4(n-2)2^{n-2} | o lado direito da regra, com $a_n = n \cdot 2^n$
4 \cdot 2^{n-1} = 2 \cdot 2^n | um 2 do 4 completa a potência
4 \cdot 2^{n-2} = 2^n | aqui o 4 inteiro completa
= 2(n-1)2^n - (n-2)2^n | troque os dois
= (2n - 2 - n + 2)\,2^n | ponha $2^n$ em evidência
= n \cdot 2^n | deu o lado esquerdo: **serve**
```

```conta
Ache $A$ e $B$
(A + 0) \cdot 1 = 1 | $n = 0$: então $A = 1$
(1 + B) \cdot 2 = 4 | $n = 1$, já com o $A$
1 + B = 2 | divida por 2
a_n = (1 + n)\,2^n | $B = 1$
```

Confira $n = 2$: pela regra, $4 \cdot 4 - 4 \cdot 1 = 12$. Pela fórmula, $3 \cdot 4 = 12$.

## Fibonacci sai daqui

$r^2 = r + 1$ tem raízes $\varphi = \frac{1 + \sqrt5}{2}$ e $\psi = \frac{1 - \sqrt5}{2}$. Então $F_n = A\varphi^n + B\psi^n$, com $F_0 = 0$ e $F_1 = 1$.

```conta
As quantidades de Fibonacci
A + B = 0 | $n = 0$
A\varphi + B\psi = 1 | $n = 1$
A(\varphi - \psi) = 1 | troque $B$ por $-A$
A \cdot \sqrt5 = 1 | $\varphi - \psi = \frac{2\sqrt5}{2} = \sqrt5$
A = \frac{1}{\sqrt5}, \quad B = -\frac{1}{\sqrt5} | o $B$ é o oposto do $A$
F_n = \frac{\varphi^n - \psi^n}{\sqrt5} | a **fórmula de Binet**
```

## O que as raízes contam

| Maior raiz, sem o sinal | Comportamento |
| --- | --- |
| maior que 1 | explode |
| igual a 1 | não explode como potência |
| menor que 1 | morre em zero |

O termo com a **maior raiz** domina tudo depois de um tempo.

## Por que a mistura funciona

Se $r_1^n$ e $r_2^n$ obedecem à regra, qualquer $A r_1^n + B r_2^n$ também obedece, porque a regra só soma e multiplica por números fixos. É a mesma ideia das combinações em [Álgebra Linear](/conceitos/combinacao-linear) e das [equações diferenciais lineares](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem).

```conta
A mistura na regra
p(Ar_1^{n-1} + Br_2^{n-1}) + q(Ar_1^{n-2} + Br_2^{n-2}) | o lado direito, com a mistura
A(p\,r_1^{n-1} + q\,r_1^{n-2}) + B(p\,r_2^{n-1} + q\,r_2^{n-2}) | junte os do $A$ e os do $B$
p\,r_1^{n-1} + q\,r_1^{n-2} = r_1^n | $r_1$ é raiz: a potência dele obedece à regra
= A\,r_1^n + B\,r_2^n | com $r_2$ é igual: sobra a própria mistura
```

> [!atencao] Só para as lineares
>
> $a_n = a_{n-1}^2$ ou $a_n = n\,a_{n-1}$ não entram aqui. Os coeficientes têm de ser números **fixos**, e os termos, sem potência.

## Treine

**1.** $a_n = 5a_{n-1} - 6a_{n-2}$. Quais as raízes?

> [!resposta] Ver a resposta
>
> $r^2 = 5r - 6$, isto é, $r^2 - 5r + 6 = 0$
>
> Dois números que somam 5 e multiplicam 6: **2 e 3**.

**2.** Com $a_0 = 0$ e $a_1 = 1$, ache a fórmula.

> [!resposta] Ver a resposta
>
> $n = 0$: $A + B = 0$, então $A = -B$.
>
> $n = 1$: $2A + 3B = 1$, ou $-2B + 3B = 1$: $B = 1$ e $A = -1$.
>
> **$a_n = 3^n - 2^n$**. Confira $n = 2$: $9 - 4 = 5$, e a regra dá $5 \cdot 1 - 6 \cdot 0 = 5$.

**3.** $a_n = 6a_{n-1} - 9a_{n-2}$: qual a forma da solução?

> [!resposta] Ver a resposta
>
> $r^2 - 6r + 9 = 0$ é $(r - 3)^2 = 0$: raiz dupla 3.
>
> **$a_n = (A + Bn) \cdot 3^n$**
