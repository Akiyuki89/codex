> [!definicao]
>
> Em um ponto crítico, calcule o determinante da **hessiana**:

$$
D = f_{xx}\, f_{yy} - (f_{xy})^2
$$

| $D$ | $f_{xx}$ | Ponto |
| --- | --- | --- |
| $D > 0$ | positiva | **mínimo** local |
| $D > 0$ | negativa | **máximo** local |
| $D < 0$ | – | **sela** |
| $D = 0$ | – | o teste não decide |

> [!analogia] Os dois votos
>
> Cada direção vota: “tigela” ou “boné”. Se os dois votos são **iguais**, há acordo: vale ou topo. Se são **diferentes**, dá sela. Multiplicar $f_{xx}$ por $f_{yy}$ é conferir se os votos concordam: sinais iguais, produto positivo. O $(f_{xy})^2$ desconta a **torção**, que pode estragar o acordo.

```figura
titulo: Aumente a torção até o vale virar sela
plano: -3.4 3.4 -2.4 3.8
altura: igual
eixos: nenhum
controle: b 0 2 0 0.1
leitura: f = x² + y² + {2*b}xy   D = {4-4*b^2}
superficie lilas: 0.35*(x^2+y^2+2*b*x*y) -1.7 1.7 -1.7 1.7
curva3 verde: t 0 0.35*t^2 -1.7 1.7
curva3 verde: 0 t 0.35*t^2 -1.7 1.7
curva3 ambar: t -t 0.35*(2-2*b)*t^2 -1.7 1.7
ponto3 ambar: 0 0 0
```

As duas linhas verdes nunca mudam: tigelas nas direções $x$ e $y$. Mas, na diagonal, em âmbar, a curva achata e depois **vira para baixo**. Olhar só os dois eixos engana.

## O roteiro

**$f(x, y) = x^3 + y^3 - 3xy$.** Críticos: $(0, 0)$ e $(1, 1)$.

### 1. Segundas derivadas

$f_{xx} = 6x$, $f_{yy} = 6y$, $f_{xy} = -3$

### 2. Monte D

$36xy - 9$

### 3. Em (0, 0)

$D = -9$: **sela**

### 4. Em (1, 1)

$D = 27$ e $f_{xx} = 6$: **mínimo**, de valor $-1$

> [!nao] Calcular D sem substituir
>
> $D$ é um número **em cada ponto**. $36xy - 9$ ainda não classifica nada.

## Um completo

**$f(x, y) = 4xy - x^4 - y^4$.**

$4y = 4x^3$ e $4x = 4y^3$: $y = x^3$ e $x = y^3$. Então $x = x^9$: $x = 0$, $1$ ou $-1$.

$f_{xx} = -12x^2$, $f_{yy} = -12y^2$, $f_{xy} = 4$. $D = 144x^2 y^2 - 16$.

| Ponto | $D$ | $f_{xx}$ | Tipo |
| --- | --- | --- | --- |
| $(0, 0)$ | $-16$ | – | sela |
| $(1, 1)$ | $128$ | $-12$ | máximo |
| $(-1, -1)$ | $128$ | $-12$ | máximo |

Dois morros iguais, com uma passagem no meio.

```figura
titulo: Dois morros e uma sela
plano: -2.6 2.6 -3.6 1.5
altura: igual
eixos: nenhum
vista: -45 28
superficie verde: 0.35*(4*x*y-x^4-y^4) -1.15 1.15 -1.15 1.15
ponto3 ambar: 1 1 0.7
ponto3 ambar: -1 -1 0.7
ponto3 erro: 0 0 0
```

## Quando D = 0

O teste se cala. Três exemplos com $D = 0$ na origem:

- $x^4 + y^4$: mínimo.
- $-x^4 - y^4$: máximo.
- $x^3 + y^3$: nenhum dos dois.

Nesse caso, olhe a função em **várias direções**, ou compare diretamente o valor dela com os vizinhos.

> [!atencao] E se f_xx = 0 com D > 0?
>
> Impossível. Se $f_{xx} = 0$, então $D = -(f_{xy})^2 \le 0$. Também dá para olhar $f_{yy}$: com $D > 0$, os dois têm sempre o mesmo sinal.

## De onde vem

Perto do ponto crítico, por [Taylor](/conceitos/polinomio-de-taylor), só sobram os termos de grau 2:

$$
f \approx f(a, b) + \frac{1}{2}\left(f_{xx}h^2 + 2f_{xy}hk + f_{yy}k^2\right)
$$

Divida o parêntese por $k^2$: é uma função do **segundo grau** em $\frac{h}{k}$. Ela nunca troca de sinal quando o [discriminante](/conceitos/equacoes-do-segundo-grau) é negativo: $4f_{xy}^2 - 4f_{xx}f_{yy} < 0$. Isso é exatamente $D > 0$. É o velho Bhaskara, decidindo se existe uma direção em que o terreno desce.

## Indo mais fundo: gire a cabeça e a torção some

Toda hessiana é simétrica, e matrizes simétricas têm uma propriedade maravilhosa: sempre existem duas direções **perpendiculares** em que não há torção nenhuma. Gire os eixos para elas. A superfície passa a ser só $\frac{1}{2}(\lambda_1 u^2 + \lambda_2 v^2)$, e os números $\lambda_1$ e $\lambda_2$, chamados **autovalores**, são os votos verdadeiros.

- Os dois positivos: vale.
- Os dois negativos: topo.
- Sinais trocados: sela.

E $D$ é o produto $\lambda_1\lambda_2$. Por isso o sinal dele basta. Com 3, 10 ou um milhão de variáveis, o critério é o mesmo: **todos** os autovalores positivos, vale. Você vai reencontrá-los em Álgebra Linear, onde esse truque de girar até simplificar é a ideia central.

## Treine

**1.** Classifique $(0, 0)$ em $f = x^2 + 3xy + y^2$.

> [!resposta] Ver a resposta
>
> $D = 4 - 9 = -5$: sela.

**2.** Classifique o crítico de $f = -x^2 - y^2 + 2x$.

> [!resposta] Ver a resposta
>
> $(1, 0)$: $D = 4$, $f_{xx} = -2$. Máximo.

**3.** Classifique os críticos de $f = x^3 - 3x + y^2$.

> [!resposta] Ver a resposta
>
> $D = 12x$. $(1, 0)$: mínimo. $(-1, 0)$: sela.
