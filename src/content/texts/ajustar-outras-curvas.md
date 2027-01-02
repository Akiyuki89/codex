> [!definicao]
>
> O método dos [mínimos quadrados](/conceitos/minimos-quadrados) ajusta **qualquer** modelo da forma

$$
y = c_1f_1(x) + c_2f_2(x) + \dots + c_kf_k(x)
$$

Cada função $f_j$ dá uma **coluna** de $A$. As equações normais são as mesmas.

> [!analogia] A mesma máquina, outros moldes
>
> O padeiro troca a forma e a máquina faz pão redondo, comprido ou em trança. O motor não muda. Aqui o motor é $A^TA\hat{c} = A^T\vec{y}$, e os moldes são as colunas que você escolhe pôr.

```figura
titulo: Reta, parábola ou exagero
plano: -0.4 5.6 -1.4 6.4
altura: igual
passo: Os dados.
ponto ambar: 0 1
ponto ambar: 1 2.2
ponto ambar: 2 4.1
ponto ambar: 3 4.4
ponto ambar: 4 4
ponto ambar: 5 1.9
passo: Uma reta: simples demais. Não vê a curva.
curva lilas: 2.2048+0.2914*x
ponto ambar: 0 1
ponto ambar: 1 2.2
ponto ambar: 2 4.1
ponto ambar: 3 4.4
ponto ambar: 4 4
ponto ambar: 5 1.9
passo: Uma parábola: pega o jeito dos dados.
curva verde: 0.6750+2.5861*x-0.4589*x^2
ponto ambar: 0 1
ponto ambar: 1 2.2
ponto ambar: 2 4.1
ponto ambar: 3 4.4
ponto ambar: 4 4
ponto ambar: 5 1.9
```

## Que colunas para que modelo

| Modelo | Colunas |
| --- | --- |
| reta | $1,\; x$ |
| parábola | $1,\; x,\; x^2$ |
| algo que se repete | $1,\; \operatorname{sen} x,\; \cos x$ |
| várias causas | $1,\; x,\; z,\; w$ |

A última é a **regressão múltipla**: o preço da casa pela área, pelos quartos e pela idade, tudo junto.

## Uma parábola na mão

**$(-1, 3)$, $(0, 1)$, $(1, 1)$, $(2, 5)$, com $y = a + bx + cx^2$.**

### 1. As colunas

$1$: $(1, 1, 1, 1)$; $x$: $(-1, 0, 1, 2)$; $x^2$: $(1, 0, 1, 4)$

### 2. AᵀA

$\begin{pmatrix} 4 & 2 & 6 \\ 2 & 6 & 8 \\ 6 & 8 & 18 \end{pmatrix}$

### 3. Aᵀy

$(10, 8, 24)$

### 4. Resolva

$a = 0,7$, $b = -0,9$, $c = 1,5$

---

```conta
Os encontros das colunas
1 + 1 + 1 + 1 = 4 \quad -1 + 0 + 1 + 2 = 2 | uns com uns; uns com $x$
1 + 0 + 1 + 4 = 6 | uns com $x^2$, e também $x$ com $x$
-1 + 0 + 1 + 8 = 8 \quad 1 + 0 + 1 + 16 = 18 | $x$ com $x^2$; $x^2$ com $x^2$
3 + 1 + 1 + 5 = 10 | uns com os $y$
-3 + 0 + 1 + 10 = 8 | $x$ com os $y$
3 + 0 + 1 + 20 = 24 | $x^2$ com os $y$
```

```conta
Escalonar
\left(\begin{array}{rrr|r} 2 & 1 & 3 & 5 \\ 1 & 3 & 4 & 4 \\ 3 & 4 & 9 & 12 \end{array}\right) | as três equações, divididas por 2
\left(\begin{array}{rrr|r} 1 & 3 & 4 & 4 \\ 2 & 1 & 3 & 5 \\ 3 & 4 & 9 & 12 \end{array}\right) | troque as duas primeiras, para começar com 1
\left(\begin{array}{rrr|r} 1 & 3 & 4 & 4 \\ 0 & -5 & -5 & -3 \\ 0 & -5 & -3 & 0 \end{array}\right) | $L_2 \to L_2 - 2L_1$ e $L_3 \to L_3 - 3L_1$
\left(\begin{array}{rrr|r} 1 & 3 & 4 & 4 \\ 0 & -5 & -5 & -3 \\ 0 & 0 & 2 & 3 \end{array}\right) | $L_3 \to L_3 - L_2$
c = \frac{3}{2} = 1,5 | a última linha
-5b - 7,5 = -3 \;\Rightarrow\; b = -0,9 | a do meio
a = 4 - 3 \cdot (-0,9) - 4 \cdot 1,5 = 0,7 | a de cima
```

```conta
O que a parábola prevê
y = 0,7 - 0,9x + 1,5x^2 | o modelo pronto
x = -1: \; 0,7 + 0,9 + 1,5 = 3,1 | o dado era 3
x = 0: \; 0,7 | o dado era 1
x = 1: \; 0,7 - 0,9 + 1,5 = 1,3 | o dado era 1
x = 2: \; 0,7 - 1,8 + 6 = 4,9 | o dado era 5: erros pequenos, dos dois lados
```

> [!nao] “Linear” é nos coeficientes
>
> $x^2$ é uma curva, e não atrapalha: para o método é só uma coluna de números. O que **não** pode é o coeficiente estar preso dentro de algo, como em $\operatorname{sen}(cx)$ ou $e^{cx}$.

## Exponencial: logaritmo antes

$y = Ce^{kx}$ não é linear em $k$. Tire o logaritmo: $\ln y = \ln C + kx$. Agora é uma **reta**, em $\ln y$. Ajuste e volte com $C = e^{a}$.

```conta
Por que vira reta
\ln y = \ln(Ce^{kx}) | logaritmo dos dois lados
= \ln C + \ln(e^{kx}) | o logaritmo do produto é a soma
= \ln C + kx | $\ln$ e $e$ se desfazem: reta com $a = \ln C$ e $b = k$
```

```conta
Com $(0, 3)$, $(1, 6)$ e $(2, 12)$
\ln 3 \approx 1,099 \quad \ln 6 \approx 1,792 \quad \ln 12 \approx 2,485 | os logaritmos dos $y$
1,792 - 1,099 = 0,693 | do primeiro ao segundo
2,485 - 1,792 = 0,693 | do segundo ao terceiro: sobe sempre o mesmo tanto, é uma reta
k = 0,693 \approx \ln 2 | a inclinação
C = e^{1,099} = 3 | o valor em $x = 0$
y = 3e^{0,693x} = 3 \cdot 2^x | dobra a cada passo
```

O mesmo com potências, $y = Cx^p$: $\ln y = \ln C + p\ln x$.

> [!nao] O logaritmo muda o que é erro
>
> Minimizar em $\ln y$ trata um erro de 10% igual em valores grandes e pequenos. Costuma ser o que se quer, mas não é o mesmo ajuste.

## Curva demais

Com 6 pontos e um polinômio de grau 5, o erro é **zero**: ele [passa por todos](/conceitos/interpolacao-polinomial). E entre os pontos, enlouquece. Ele decorou os dados, com ruído e tudo, em vez de aprender o jeito. É o **sobreajuste**.

| Modelo | Nos dados | Em dados novos |
| --- | --- | --- |
| simples demais | erra | erra |
| na medida | erra pouco | erra pouco |
| complicado demais | acerta tudo | **erra muito** |

> [!sim] Guarde uma parte
>
> Separe alguns pontos e **não** os use no ajuste. Depois veja qual modelo os prevê melhor. É assim que se escolhe o grau, e é o teste de honestidade de toda a inteligência artificial.

## Treine

**1.** Colunas para ajustar $y = a + \frac{b}{x}$.

> [!resposta] Ver a resposta
>
> Escreva $y = a \cdot 1 + b \cdot \frac{1}{x}$: cada coeficiente multiplica uma função.
>
> As colunas são $1$ e $\frac{1}{x}$. Para $x = 1, 2, 4$, a segunda é $(1;\; 0,5;\; 0,25)$.

**2.** $y = ax^2$ em $(1, 3)$ e $(2, 10)$: ache $a$.

> [!resposta] Ver a resposta
>
> Uma coluna, com os valores de $x^2$: $(1, 4)$.
>
> $A^TA = 1 + 16 = 17$ e $A^T\vec{y} = 1 \cdot 3 + 4 \cdot 10 = 43$.
>
> $17a = 43$: $a = \frac{43}{17} \approx 2,53$.

**3.** Por que não usar sempre o maior grau?

> [!resposta] Ver a resposta
>
> Porque ele aprende o **ruído** e prevê mal.
