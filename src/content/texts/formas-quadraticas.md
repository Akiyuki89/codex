> [!definicao]
>
> Uma **forma quadrática** é uma expressão em que todo termo tem grau 2:

$$
q(x, y) = ax^2 + bxy + cy^2
$$

$$
= \begin{pmatrix} x & y \end{pmatrix}\begin{pmatrix} a & \frac{b}{2} \\ \frac{b}{2} & c \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix}
$$

Em geral, $q(\vec{x}) = \vec{x}^{\,T}A\vec{x}$, com $A$ [simétrica](/conceitos/teorema-espectral).

> [!analogia] A bolinha na superfície
>
> Ponha uma bolinha na origem. Em uma **tigela**, ela fica. Em um **morro**, rola para qualquer lado. Em uma **sela** de cavalo, fica quieta de um lado e cai do outro. A forma quadrática é o desenho do terreno em volta desse ponto, e a pergunta é sempre: para onde a bolinha vai?

```figura
titulo: Tigela, morro ou sela
plano: -3.8 3.8 -3.4 3.8
altura: igual
eixos: nenhum
vista: 35 25
controle: p -1 1 1 0.1
controle: r -1 1 0.6 0.1
leitura: autovalores {p} e {r}
superficie3 verde: u v 0.45*(p*u^2+r*v^2) -2 2 -2 2
```

## Da expressão para a matriz

**$q = 3x^2 + 4xy + 6y^2$.**

### 1. Quadrados na diagonal

$3$ e $6$

### 2. Metade do cruzado de cada lado

$4xy$: $2$ e $2$

### 3. A matriz

$\begin{pmatrix} 3 & 2 \\ 2 & 6 \end{pmatrix}$

### 4. Confira em (1, 1)

$3 + 4 + 6 = 13$, e a soma das casas também é 13 ✓

> [!nao] Esquecer de dividir por 2
>
> Pôr $4$ nas duas casas daria $8xy$. O produto cruzado aparece **duas vezes** na conta, $xy$ e $yx$.

Com três letras é igual: em $x^2 + 5z^2 - 6xz + 2yz$, o par $xz$ põe $-3$ em duas casas, e o par $yz$ põe $1$.

## Eixos escondidos

Pelo teorema espectral, $A = QDQ^T$. Chame $\vec{y} = Q^T\vec{x}$, as coordenadas nos eixos próprios. O produto cruzado **some**:

$$
q = \lambda_1y_1^2 + \lambda_2y_2^2
$$

No exemplo, os autovalores são 7 e 2: olhando do ângulo certo, é $7y_1^2 + 2y_2^2$. Uma tigela, mais íngreme de um lado.

## Os formatos

| Autovalores | Nome | Desenho |
| --- | --- | --- |
| todos $> 0$ | [positiva definida](/conceitos/matrizes-positivas-definidas) | tigela |
| todos $< 0$ | negativa definida | morro |
| dos dois sinais | indefinida | sela |
| $\geq 0$, com zero | semidefinida | calha |

> [!nao] Coeficientes positivos enganam
>
> $x^2 + 4xy + y^2$ só tem sinais de mais, e é uma **sela**: em $(1, -1)$ vale $1 - 4 + 1 = -2$. Autovalores: 3 e $-1$.

## Completar quadrados também serve

$x^2 + 4xy + 7y^2 = (x + 2y)^2 + 3y^2$. Dois quadrados com sinal de mais: positiva. Já $x^2 + 4xy + y^2 = (x + 2y)^2 - 3y^2$: um de cada, sela.

O número de positivos e negativos é sempre o mesmo, não importa **como** você complete os quadrados. É a lei da inércia de Sylvester.

## Onde aparece

- **[Hessiana](/conceitos/teste-da-hessiana):** perto de um ponto crítico, toda função parece uma forma quadrática. Tigela é mínimo.
- **Energia:** $\frac{1}{2}mv^2$, e $\frac{1}{2}kx^2$ da mola.
- **Risco:** em finanças, o risco de uma carteira é $\vec{w}^{\,T}\Sigma\vec{w}$.
- **[Cônicas](/conceitos/conicas-com-autovalores):** $q = 1$ é uma elipse ou uma hipérbole.

## Treine

**1.** Matriz de $x^2 - 6xy + 2y^2$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & -3 \\ -3 & 2 \end{pmatrix}$.

**2.** Expressão de $\begin{pmatrix} 5 & 1 \\ 1 & -2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $5x^2 + 2xy - 2y^2$.

**3.** $2xy$: que formato?

> [!resposta] Ver a resposta
>
> Autovalores $\pm 1$: **sela**.
