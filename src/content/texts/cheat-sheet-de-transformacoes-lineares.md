> [!definicao]
>
> Uma página de **consulta** com a matriz de cada movimento e os testes do submódulo.

> [!analogia] O controle remoto
>
> Cada botão faz uma coisa: girar, aumentar, espelhar, mover. Você não precisa lembrar como o botão funciona por dentro, só qual é qual. E apertar dois em sequência é multiplicar.

```figura
titulo: Quatro movimentos na mesma figura
plano: -3.4 4.4 -2.4 3.6
altura: igual
passo: Rotação de 40°.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 1.532 1.286 0.889 2.052 -0.643 0.766
passo: Reflexão no eixo y.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 -2 0 -2 1 0 1
passo: Cisalhamento com k = 1.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 2 0 3 1 1 1
passo: Projeção na reta y = x: tudo vira um segmento.
poligono neutro: 0 0 2 0 2 1 0 1
segmento neutro: -2 -2 3.4 3.4
segmento ambar: 0 0 1.5 1.5
```

## As matrizes

| Movimento | Matriz |
| --- | --- |
| [escala](/conceitos/escala-e-reflexao) | $\begin{pmatrix} s_x & 0 \\ 0 & s_y \end{pmatrix}$ |
| espelho no eixo $x$ | $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ |
| espelho em $y = x$ | $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ |
| [cisalhamento](/conceitos/cisalhamento) | $\begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}$ |
| [projeção](/conceitos/projecao-como-matriz) em $\vec{u}$ | $\frac{\vec{u}\,\vec{u}^{\,T}}{\vec{u}^{\,T}\vec{u}}$ |

[Giro](/conceitos/rotacao-com-matrizes) de $\theta$:

$$
\begin{pmatrix} \cos\theta & -\operatorname{sen}\theta \\ \operatorname{sen}\theta & \cos\theta \end{pmatrix}
$$

Espelho em reta de ângulo $\theta$:

$$
\begin{pmatrix} \cos 2\theta & \operatorname{sen} 2\theta \\ \operatorname{sen} 2\theta & -\cos 2\theta \end{pmatrix}
$$

## O determinante de cada um

| Movimento | $\det$ | Volta |
| --- | --- | --- |
| escala | $s_xs_y$ | $\frac{1}{s_x}, \frac{1}{s_y}$ |
| giro | $1$ | $-\theta$ |
| espelho | $-1$ | ele mesmo |
| cisalhamento | $1$ | $-k$ |
| projeção | $0$ | não há |

## É linear?

$$
T(a\vec{u} + b\vec{v}) = a\,T(\vec{u}) + b\,T(\vec{v})
$$

- **Sim:** só letras vezes números.
- **[Não](/conceitos/o-que-e-uma-transformacao-linear):** constante solta, quadrado, produto de letras, módulo.
- Com constante: é [afim](/conceitos/transformacoes-afins), $A\vec{x} + \vec{b}$.

## A matriz

[Coluna $j$](/conceitos/matriz-de-uma-transformacao) $= T(\vec{e}_j)$. Tamanho: **saída × entrada**.

## Núcleo e imagem

$$
\dim N(T) + \dim \text{Im}(T) = \dim(\text{entrada})
$$

| Tipo | Teste |
| --- | --- |
| [injetora](/conceitos/isomorfismos) | núcleo só com $\vec{0}$ |
| sobrejetora | imagem é tudo |
| isomorfismo | as duas |

## Encadear e trocar de base

- $B$ [depois](/conceitos/compor-e-desfazer-transformacoes) $A$: matriz $AB$.
- Desfazer: $(AB)^{-1} = B^{-1}A^{-1}$.
- Em torno de $C$: tire $C$, transforme, some $C$.
- Em outra base: [$P^{-1}AP$](/conceitos/matrizes-semelhantes). Não mudam $\det$, traço, posto e autovalores.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> Quase todos são de ordem ou de lugar.

- Pôr os destinos nas linhas, e não nas colunas.
- Trocar o lugar do menos na rotação.
- Escrever as matrizes na ordem em que se fala.
- Girar em torno da origem quando se queria outro centro.
- Chamar $2x + 3$ de linear.

## Treine

**1.** Que movimento é $\begin{pmatrix} 0 & -1 \\ -1 & 0 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> $(1, 0) \to (0, -1)$ e $(0, 1) \to (-1, 0)$: espelho em $y = -x$.

**2.** Dobre tudo e depois gire 90°. Matriz?

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 0 & -2 \\ 2 & 0 \end{pmatrix}$.

**3.** $T: \mathbb{R}^4 \to \mathbb{R}^2$ sobrejetora. Dimensão do núcleo?

> [!resposta] Ver a resposta
>
> $2$.
