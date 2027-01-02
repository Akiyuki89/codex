> [!definicao]
>
> O **método da potência** acha o autovetor do maior autovalor (em módulo) repetindo:

$$
\vec{v} \;\to\; A\vec{v} \;\to\; \text{ajuste o tamanho} \;\to\; \text{de novo}
$$

> [!analogia] O rio e a rolha
>
> Jogue uma rolha em qualquer ponto do rio. Ela roda, bate nas pedras, e em pouco tempo está na **correnteza principal**, indo na mesma direção que todas as outras. Não importa onde você jogou. A correnteza é o autovetor dominante.

```figura
titulo: A seta procura a correnteza
plano: -1 4.6 -3 3.4
altura: igual
controle: k 0 8 0 1
leitura: passo {k}: inclinação {(7^k-4*2^k)/(2*7^k+2*2^k)}   a do autovetor é 0,5
segmento neutro: -1 -0.5 4.6 2.3
seta neutro: 0 0 2.4 -1.8
seta ambar: 0 0 3*(2*7^k+2*2^k)/raiz((2*7^k+2*2^k)^2+(7^k-4*2^k)^2) 3*(7^k-4*2^k)/raiz((2*7^k+2*2^k)^2+(7^k-4*2^k)^2)
```

## Passo a passo

**$A = \begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$, começando em $(1, 0)$.** Ajuste dividindo pela maior coordenada.

### 1. Primeira

$(6, 2) \to (1;\; 0,333)$

### 2. Segunda

$(6,667;\; 3) \to (1;\; 0,45)$

### 3. Terceira

$(6,9;\; 3,35) \to (1;\; 0,486)$

### 4. Quarta

$(6,971;\; 3,457) \to (1;\; 0,496)$

---

```conta
As multiplicações
A(1, 0) = (6, 2) | primeira: divida por 6, e $\frac{2}{6} \approx 0,333$
6 + 0,667 = 6,667 \quad 2 + 1 = 3 | segunda: $2 \cdot \frac{1}{3}$ e $3 \cdot \frac{1}{3}$
\frac{3}{6,667} \approx 0,45 | divida pela maior
6 + 2 \cdot 0,45 = 6,9 \quad 2 + 3 \cdot 0,45 = 3,35 | terceira
\frac{3,35}{6,9} \approx 0,486 | divida de novo
\frac{2 + 3 \cdot 0,486}{6 + 2 \cdot 0,486} \approx \frac{3,457}{6,971} \approx 0,496 | quarta
```

Vai para $(1;\; 0,5)$, e o número que se divide, para **7**.

## Por que funciona

Parta o começo nas direções próprias: $\vec{v} = c_1\vec{v}_1 + c_2\vec{v}_2$. Depois de $k$ passos:

$$
\lambda_1^k\left(c_1\vec{v}_1 + c_2\left(\tfrac{\lambda_2}{\lambda_1}\right)^k\vec{v}_2\right)
$$

```conta
De onde vem
A^k\vec{v} = c_1\lambda_1^k\vec{v}_1 + c_2\lambda_2^k\vec{v}_2 | cada direção própria no seu ritmo
= \lambda_1^k\left(c_1\vec{v}_1 + c_2\frac{\lambda_2^k}{\lambda_1^k}\vec{v}_2\right) | o maior em evidência
\left(\frac{\lambda_2}{\lambda_1}\right)^k \to 0 | fração de módulo menor que 1, elevada a um número grande
```

```conta
No exemplo, partindo de $(1, 0)$
(1, 0) = \frac{2}{5}(2, 1) + \frac{1}{5}(1, -2) | $\frac{4 + 1}{5} = 1$ e $\frac{2 - 2}{5} = 0$
\left(\frac{2}{7}\right)^4 \approx 0,0067 | quanto sobrou do segundo pedaço depois de 4 passos
\frac{2}{5}(2, 1) + \frac{0,0067}{5}(1, -2) | a direção depois de 4 passos
\approx (0,8013; \; 0,3973) | some as casas
\frac{0,3973}{0,8013} \approx 0,496 | a mesma inclinação da quarta etapa
```

O segundo pedaço encolhe por $\frac{\lambda_2}{\lambda_1}$ a cada passo. Aqui, $\frac{2}{7} \approx 0,29$: rapidíssimo. Se fosse $0,99$, levaria centenas.

> [!nao] Sem ajustar o tamanho, estoura
>
> $7^{400}$ não cabe no computador. Divida a cada passo. Só interessa a direção.

> [!nao] Dois empatados
>
> Com autovalores $5$ e $-5$, ou um par complexo, não há “o maior”, e a seta fica pulando para sempre. É preciso separar os dois antes.

> [!sim] Leia o número com Rayleigh
>
> Em vez da maior coordenada, use o [quociente de Rayleigh](/conceitos/quociente-de-rayleigh). Em simétricas, dobra o número de casas certas.

## As variantes

| Quero | Aplique o método em |
| --- | --- |
| o **maior** | $A$ |
| o **menor** | $A^{-1}$ |
| o mais perto de $s$ | $(A - sI)^{-1}$ |

A segunda funciona porque os autovalores da inversa são $\frac{1}{\lambda}$: o menor vira o maior. A inversa não é calculada: resolve-se um sistema por passo, com uma [LU](/conceitos/decomposicao-lu) pronta. A terceira é uma lupa: aponte $s$ para onde os [discos de Gershgorin](/conceitos/circulos-de-gershgorin) indicam.

```conta
O menor autovalor do exemplo, pela inversa
A^{-1} = \frac{1}{14}\begin{pmatrix} 3 & -2 \\ -2 & 6 \end{pmatrix} | $\det = 14$; o $\frac{1}{14}$ não muda a direção, e pode sair
(0, 1) \;\to\; (-2, 6) \;\to\; (-0,333; \; 1) | primeiro passo, dividido por 6
(-3, \; 6,667) \;\to\; (-0,45; \; 1) | segundo: $-1 - 2 = -3$ e $0,667 + 6$
(-0,5; \; 1) | o destino: a direção $(1, -2)$, autovetor do **2**
```

## Onde brilha

Quando a matriz é **gigante** e quase toda feita de zeros. O método só precisa multiplicar matriz por vetor, nunca mexer na matriz. O [PageRank](/conceitos/pagerank-como-autovetor) do Google nasceu exatamente assim, com bilhões de linhas.

## Treine

**1.** Um passo, de $(1, 1)$, com $\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $A(1, 1) = (2, 5)$. Divida pela maior, 5: $(0,4;\; 1)$.
>
> Já vai para o segundo eixo, o do autovalor 5. No passo seguinte, $(0,16;\; 1)$.

**2.** Autovalores $10$ e $9$, ou $10$ e $1$. Qual converge mais rápido?

> [!resposta] Ver a resposta
>
> As razões são $\frac{9}{10} = 0,9$ e $\frac{1}{10} = 0,1$.
>
> $10$ e $1$: cada passo ganha uma casa decimal. Com $0,9$, são precisos uns 22 passos para cada casa.

**3.** Autovalores $2, 5, 9$. Para qual vai o método em $(A - 4I)^{-1}$?

> [!resposta] Ver a resposta
>
> Os autovalores de $(A - 4I)^{-1}$ são $\frac{1}{2 - 4} = -0,5$, $\frac{1}{5 - 4} = 1$ e $\frac{1}{9 - 4} = 0,2$.
>
> O maior em módulo é o $1$, que vem do $5$: o mais perto de 4.
