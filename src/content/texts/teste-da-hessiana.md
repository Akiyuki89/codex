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

```conta
De onde vieram os números
f_x = 3x^2 - 3y \Rightarrow f_{xx} = 6x,\; f_{xy} = -3 | derive $f_x$ em $x$ e depois em $y$
f_y = 3y^2 - 3x \Rightarrow f_{yy} = 6y | derive $f_y$ em $y$
D = 6x \cdot 6y - (-3)^2 = 36xy - 9 | monte; o quadrado de $-3$ é 9
(0, 0): \; D = 0 - 9 = -9 < 0 | negativo: **sela**, sem olhar mais nada
(1, 1): \; D = 36 - 9 = 27 > 0 | positivo: vale ou topo
f_{xx}(1, 1) = 6 > 0 | tigela: é **mínimo**
f(1, 1) = 1 + 1 - 3 = -1 | a altura do fundo
```

Confira com um vizinho: $f(1,1;\ 1) = 1,331 + 1 - 3,3 = -0,969$, mais alto que $-1$.

> [!nao] Calcular D sem substituir
>
> $D$ é um número **em cada ponto**. $36xy - 9$ ainda não classifica nada.

## Um completo

**$f(x, y) = 4xy - x^4 - y^4$.**

```conta
Achar os pontos críticos
f_x = 4y - 4x^3 = 0 \Rightarrow y = x^3 | passe $4x^3$ e divida por 4
f_y = 4x - 4y^3 = 0 \Rightarrow x = y^3 | o mesmo na outra
x = (x^3)^3 = x^9 | ponha $y = x^3$ na segunda
x(x^8 - 1) = 0 | tudo de um lado, com $x$ em evidência
x = 0,\; 1 \text{ ou } -1 | só $1$ e $-1$ têm oitava potência igual a 1
(0, 0),\; (1, 1),\; (-1, -1) | o $y$ vem de $y = x^3$
```

```conta
Classificar
f_{xx} = -12x^2 \qquad f_{yy} = -12y^2 \qquad f_{xy} = 4 | derive outra vez
D = (-12x^2)(-12y^2) - 4^2 = 144x^2y^2 - 16 | menos com menos dá mais
(0, 0): \; D = 0 - 16 = -16 | negativo: sela
(1, 1) \text{ e } (-1, -1): \; D = 144 - 16 = 128 | positivo, e $f_{xx} = -12$ é negativa: **máximos**
f(1, 1) = 4 - 1 - 1 = 2 | a altura dos dois morros
```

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

```conta
Por que $D = 0$ em $x^4 + y^4$, e como decidir
f_{xx} = 12x^2 \qquad f_{yy} = 12y^2 \qquad f_{xy} = 0 | as segundas derivadas
(0, 0): \; D = 0 \cdot 0 - 0^2 = 0 | o teste não responde
x^4 \ge 0 \text{ e } y^4 \ge 0 \Rightarrow f \ge 0 = f(0, 0) | compare os valores: ninguém fica abaixo de zero. É **mínimo**
x^3 + y^3: \; f(0,1;\ 0) = 0,001 \quad f(-0,1;\ 0) = -0,001 | nesta, sobe de um lado e desce do outro: nem topo nem vale
```

Nesse caso, olhe a função em **várias direções**, ou compare diretamente o valor dela com os vizinhos.

> [!atencao] E se f_xx = 0 com D > 0?
>
> Impossível. Se $f_{xx} = 0$, então $D = -(f_{xy})^2 \le 0$. Também dá para olhar $f_{yy}$: com $D > 0$, os dois têm sempre o mesmo sinal.

## De onde vem

Perto do ponto crítico, por [Taylor](/conceitos/polinomio-de-taylor), só sobram os termos de grau 2:

$$
f \approx f(a, b) + \frac{1}{2}\left(f_{xx}h^2 + 2f_{xy}hk + f_{yy}k^2\right)
$$

Os termos de grau 1 somem, porque $f_x = f_y = 0$ em um ponto crítico. Falta saber o sinal do parêntese. Chame $f_{xx} = A$, $f_{xy} = B$ e $f_{yy} = C$:

```conta
Completar o quadrado para ver o sinal
Ah^2 + 2Bhk + Ck^2 | o parêntese, com nomes curtos
= \frac{1}{A}\left(A^2h^2 + 2ABhk + ACk^2\right) | multiplique e divida por $A$, que não é zero
A^2h^2 + 2ABhk = (Ah + Bk)^2 - B^2k^2 | os dois primeiros são quase um quadrado: falta $B^2k^2$
= \frac{1}{A}\left[(Ah + Bk)^2 + (AC - B^2)k^2\right] | troque e junte os termos em $k^2$
AC - B^2 = D | é o determinante da hessiana
D > 0 \Rightarrow \text{colchete positivo} | soma de quadrados: nunca muda de sinal, e quem decide é o $\frac{1}{A}$
D < 0 \Rightarrow \text{muda de sinal} | em $k = 0$ o colchete é positivo; em $Ah = -Bk$, é negativo: **sela**
```

Com números, em $(1, 1)$ do primeiro exemplo: $A = 6$, $B = -3$, $C = 6$. Um passo $h = k = 0,1$ dá $\frac{1}{2}(0,06 - 0,06 + 0,06) = 0,03$. E $f(1,1;\ 1,1) = 2,662 - 3,63 = -0,968$, que é $0,032$ acima do fundo. Bateu.

É o mesmo completar o quadrado que dá a fórmula do [segundo grau](/conceitos/equacoes-do-segundo-grau), decidindo se existe uma direção em que o terreno desce.

## Indo mais fundo: gire a cabeça e a torção some

Toda hessiana é simétrica, e matrizes simétricas têm uma propriedade maravilhosa: sempre existem duas direções **perpendiculares** em que não há torção nenhuma. Gire os eixos para elas. A superfície passa a ser só $\frac{1}{2}(\lambda_1 u^2 + \lambda_2 v^2)$, e os números $\lambda_1$ e $\lambda_2$, chamados **autovalores**, são os votos verdadeiros.

- Os dois positivos: vale.
- Os dois negativos: topo.
- Sinais trocados: sela.

```conta
Girar $f = x^2 + xy + y^2$ em 45 graus
u = \frac{x + y}{\sqrt{2}} \qquad v = \frac{x - y}{\sqrt{2}} | os novos eixos: as duas diagonais
u^2 = \frac{x^2 + 2xy + y^2}{2} \qquad v^2 = \frac{x^2 - 2xy + y^2}{2} | eleve cada um ao quadrado
\frac{3}{2}u^2 + \frac{1}{2}v^2 = \frac{4x^2 + 4xy + 4y^2}{4} | some três partes da primeira e uma da segunda: $6 - 2 = 4$ no $xy$
= x^2 + xy + y^2 | é a função de volta, e em $u$ e $v$ não há termo misturado
\lambda_1 = 3 \qquad \lambda_2 = 1 | como $f = \frac{1}{2}(\lambda_1u^2 + \lambda_2v^2)$, os autovalores saem daí
D = 2 \cdot 2 - 1^2 = 3 = \lambda_1\lambda_2 | o determinante é o produto dos dois
```

E $D$ é sempre o produto $\lambda_1\lambda_2$. Por isso o sinal dele basta. Com 3, 10 ou um milhão de variáveis, o critério é o mesmo: **todos** os autovalores positivos, vale. Você vai reencontrá-los em Álgebra Linear, onde esse truque de girar até simplificar é a ideia central.

## Treine

**1.** Classifique $(0, 0)$ em $f = x^2 + 3xy + y^2$.

> [!resposta] Ver a resposta
>
> $f_{xx} = 2$, $f_{yy} = 2$ e $f_{xy} = 3$.
>
> $D = 2 \cdot 2 - 3^2 = 4 - 9 = -5$.
>
> Negativo: **sela**. Confira na diagonal $y = -x$: $x^2 - 3x^2 + x^2 = -x^2$, desce.

**2.** Classifique o crítico de $f = -x^2 - y^2 + 2x$.

> [!resposta] Ver a resposta
>
> $f_x = -2x + 2 = 0$ dá $x = 1$. $f_y = -2y = 0$ dá $y = 0$. O crítico é $(1, 0)$.
>
> $f_{xx} = -2$, $f_{yy} = -2$, $f_{xy} = 0$: $D = (-2)(-2) - 0 = 4$.
>
> $D > 0$ e $f_{xx} < 0$: **máximo**, de valor $-1 + 2 = 1$.

**3.** Classifique os críticos de $f = x^3 - 3x + y^2$.

> [!resposta] Ver a resposta
>
> $3x^2 - 3 = 0$ dá $x = \pm 1$, e $2y = 0$ dá $y = 0$.
>
> $f_{xx} = 6x$, $f_{yy} = 2$, $f_{xy} = 0$: $D = 12x$.
>
> Em $(1, 0)$: $D = 12$ e $f_{xx} = 6$, **mínimo**.
>
> Em $(-1, 0)$: $D = -12$, **sela**.
