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

Vai para $(1;\; 0,5)$, e o número que se divide, para **7**.

## Por que funciona

Parta o começo nas direções próprias: $\vec{v} = c_1\vec{v}_1 + c_2\vec{v}_2$. Depois de $k$ passos:

$$
\lambda_1^k\left(c_1\vec{v}_1 + c_2\left(\tfrac{\lambda_2}{\lambda_1}\right)^k\vec{v}_2\right)
$$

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

## Onde brilha

Quando a matriz é **gigante** e quase toda feita de zeros. O método só precisa multiplicar matriz por vetor, nunca mexer na matriz. O [PageRank](/conceitos/pagerank-como-autovetor) do Google nasceu exatamente assim, com bilhões de linhas.

## Treine

**1.** Um passo, de $(1, 1)$, com $\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $(2, 5) \to (0,4;\; 1)$: já vai para o segundo eixo.

**2.** Autovalores $10$ e $9$, ou $10$ e $1$. Qual converge mais rápido?

> [!resposta] Ver a resposta
>
> $10$ e $1$: razão $0,1$.

**3.** Autovalores $2, 5, 9$. Para qual vai o método em $(A - 4I)^{-1}$?

> [!resposta] Ver a resposta
>
> $5$: o mais perto de 4.
