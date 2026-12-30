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

> [!nao] “Linear” é nos coeficientes
>
> $x^2$ é uma curva, e não atrapalha: para o método é só uma coluna de números. O que **não** pode é o coeficiente estar preso dentro de algo, como em $\operatorname{sen}(cx)$ ou $e^{cx}$.

## Exponencial: logaritmo antes

$y = Ce^{kx}$ não é linear em $k$. Tire o logaritmo: $\ln y = \ln C + kx$. Agora é uma **reta**, em $\ln y$. Ajuste e volte com $C = e^{a}$.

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
> $1$ e $\frac{1}{x}$.

**2.** $y = ax^2$ em $(1, 3)$ e $(2, 10)$: ache $a$.

> [!resposta] Ver a resposta
>
> Uma coluna, $(1, 4)$: $a = \frac{3 + 40}{17} \approx 2,53$.

**3.** Por que não usar sempre o maior grau?

> [!resposta] Ver a resposta
>
> Porque ele aprende o **ruído** e prevê mal.
