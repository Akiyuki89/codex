> [!definicao]
>
> **Teorema dos eixos principais.** A curva $\vec{x}^{\,T}A\vec{x} = 1$ tem os eixos nas direções dos **autovetores** de $A$. Nessas direções, a equação é

$$
\lambda_1y_1^2 + \lambda_2y_2^2 = 1
$$

> [!analogia] Endireitar o quadro na parede
>
> O quadro está torto e tudo nele parece complicado. Você não muda a pintura: inclina a **cabeça**. O termo $xy$ é o quadro torto. Os autovetores dizem quanto inclinar a cabeça.

```figura
titulo: O termo xy inclina e estica
plano: -2.4 2.4 -2 2
altura: igual
controle: b 0 1.8 1 0.1
leitura: x² + {b}xy + y² = 1   semieixos {1/raiz(1-b/2)} e {1/raiz(1+b/2)}
nivel verde: x^2+b*x*y+y^2 1
segmento ambar: 0 0 0.70711/raiz(1-b/2) -0.70711/raiz(1-b/2)
segmento lilas: 0 0 0.70711/raiz(1+b/2) 0.70711/raiz(1+b/2)
```

## Passo a passo

**$6x^2 + 4xy + 3y^2 = 14$.**

### 1. A matriz

$\begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$

### 2. Autovalores

$7$ e $2$: mesmos sinais, **elipse**

### 3. Nos eixos novos

$7y_1^2 + 2y_2^2 = 14$, ou $\frac{y_1^2}{2} + \frac{y_2^2}{7} = 1$

### 4. Semieixos e direções

$\sqrt{2}$ na direção $(2, 1)$; $\sqrt{7}$ na direção $(1, -2)$

O método da [rotação de eixos](/conceitos/rotacao-de-eixos) chega ao mesmo lugar com ângulos. Este vale em **qualquer** dimensão.

> [!nao] Autovalor grande, eixo curto
>
> O semieixo é $\frac{1}{\sqrt{\lambda}}$ (com 1 do outro lado). Onde a tigela é mais íngreme, chega-se à altura 1 mais **cedo**.

## Que curva é?

| Autovalores | $\det A$ | Curva |
| --- | --- | --- |
| mesmo sinal | $> 0$ | elipse |
| sinais trocados | $< 0$ | hipérbole |
| um é zero | $= 0$ | parábola ou retas |

O velho teste $b^2 - 4ac$ é $-4\det A$. É o mesmo teste, de roupa trocada.

## No espaço

Uma [quádrica](/conceitos/reconhecer-uma-quadrica) $\vec{x}^{\,T}A\vec{x} = 1$, com $A$ de tamanho 3: conte os sinais.

| Sinais | Superfície |
| --- | --- |
| $+ + +$ | elipsoide |
| $+ + -$ | hiperboloide de uma folha |
| $+ - -$ | hiperboloide de duas folhas |
| $+ + 0$ | cilindro elíptico |
| $+ - 0$ | cilindro hiperbólico |
| $- - -$ | nada: vazio |

**$x^2 + y^2 + z^2 + 4yz = 1$:** a matriz tem autovalores $1$, $3$ e $-1$. Sinais $+ + -$: uma folha, com o eixo na direção do $-1$, que é $(0, 1, -1)$.

## Com termos de primeiro grau

$\vec{x}^{\,T}A\vec{x} + \vec{b} \cdot \vec{x} + c = 0$. Primeiro ache o **centro**: $2A\vec{h} = -\vec{b}$. Mude a origem para lá, e os termos simples somem. Depois gire. Se $A$ não tem inversa, não há centro: é o caso da parábola.

> [!sim] Elipses de verdade
>
> Um gráfico de altura por peso forma uma nuvem **inclinada**. A elipse que a abraça tem eixos nos autovetores da matriz de covariância. É a [PCA](/conceitos/pca): o eixo comprido é “tamanho da pessoa”, o curto é “magro ou não”.

## Treine

**1.** $2xy = 1$: que curva, e que eixos?

> [!resposta] Ver a resposta
>
> Autovalores $\pm 1$: **hipérbole**, eixos nas diagonais.

**2.** $5x^2 + 8xy + 5y^2 = 9$: semieixos.

> [!resposta] Ver a resposta
>
> Autovalores 9 e 1: semieixos $1$ e $3$.

**3.** Sinais $+ + +$, com autovalores $1, 4, 25$. Semieixos?

> [!resposta] Ver a resposta
>
> $1$, $\frac{1}{2}$, $\frac{1}{5}$.
