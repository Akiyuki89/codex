> [!definicao]
>
> O **produto interno** pega dois vetores e devolve **um número** que mede o quanto eles concordam. Em $\mathbb{R}^n$, o usual é o [produto escalar](/conceitos/produto-escalar):

$$
\langle \vec{u}, \vec{v} \rangle = u_1v_1 + u_2v_2 + \dots + u_nv_n
$$

> [!analogia] O teste de afinidade
>
> Você e um amigo dão nota de $-5$ a $5$ para dez filmes. Multiplique as notas, filme por filme, e some. Os dois adoraram: $5 \cdot 5$, soma muito. Os dois detestaram: $(-5)(-5)$, soma **também**. Um adorou e o outro detestou: tira. O total diz se vocês combinam. É um produto interno em um espaço de dez dimensões.

```figura
titulo: Concordam, tanto faz, discordam
plano: -4.4 4.4 -2.4 4
altura: igual
controle: g 0 180 40 5
leitura: ângulo {g}°   produto interno = {9*cos(g*pi/180)}
seta verde: 0 0 3 0 | u
seta lilas: 0 0 3*cos(g*pi/180) 3*sen(g*pi/180) | v
segmento ambar: 0 0 3*cos(g*pi/180) 0
tracejado neutro: 3*cos(g*pi/180) 3*sen(g*pi/180) 3*cos(g*pi/180) 0
```

## O que muda em relação ao produto escalar?

A conta, em $\mathbb{R}^n$, nada. Muda o **alcance**: a mesma ideia passa a valer para espaços sem desenho. O pulo do gato é que lá **não há** transferidor. Então se inverte a definição: o ângulo passa a ser **calculado** a partir do produto interno.

| Medida | Fórmula |
| --- | --- |
| tamanho | $\lVert \vec{v} \rVert = \sqrt{\langle \vec{v}, \vec{v} \rangle}$ |
| distância | $\lVert \vec{u} - \vec{v} \rVert$ |
| ângulo | $\cos\theta = \frac{\langle \vec{u}, \vec{v} \rangle}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}$ |

No plano, onde o transferidor existe, as duas medidas do ângulo têm de dar o mesmo. A prova usa a [lei dos cossenos](/conceitos/lei-dos-cossenos):

```conta
Por que o produto interno enxerga o ângulo
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 - 2\lVert \vec{u} \rVert\lVert \vec{v} \rVert\cos\theta | lei dos cossenos no triângulo de lados $\vec{u}$, $\vec{v}$ e $\vec{u} - \vec{v}$
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 - 2\langle \vec{u}, \vec{v} \rangle | abrindo $(u_1 - v_1)^2 + (u_2 - v_2)^2$
\langle \vec{u}, \vec{v} \rangle = \lVert \vec{u} \rVert\lVert \vec{v} \rVert\cos\theta | compare as duas linhas
\cos\theta = \frac{\langle \vec{u}, \vec{v} \rangle}{\lVert \vec{u} \rVert\lVert \vec{v} \rVert} | divida pelos tamanhos
```

## Em quatro dimensões

**$\vec{u} = (1, 2, 0, 2)$ e $\vec{v} = (3, 0, 4, 0)$.**

### 1. Produto interno

$3 + 0 + 0 + 0 = 3$

### 2. Tamanhos

$\sqrt{9} = 3$ e $\sqrt{25} = 5$

### 3. Cosseno

$\frac{3}{15} = 0,2$

### 4. Ângulo

Cerca de $78°$

---

```conta
As contas, casa por casa
1 \cdot 3 + 2 \cdot 0 + 0 \cdot 4 + 2 \cdot 0 = 3 | o produto interno: multiplique casa com casa e some
1^2 + 2^2 + 0^2 + 2^2 = 9 | $\vec{u}$ com ele mesmo: tamanho $\sqrt{9} = 3$
3^2 + 0^2 + 4^2 + 0^2 = 25 | $\vec{v}$ com ele mesmo: tamanho $\sqrt{25} = 5$
\cos\theta = \frac{3}{3 \cdot 5} = \frac{1}{5} = 0,2 | divida pelos dois tamanhos
\theta \approx 78,5° | o ângulo de cosseno 0,2
(1 - 3)^2 + 2^2 + (-4)^2 + 2^2 = 28 | e a distância ao quadrado
9 + 25 - 2 \cdot 3 = 28 | confere com $\lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 - 2\langle \vec{u}, \vec{v} \rangle$
```

Ninguém enxerga quatro dimensões. A conta não precisa.

## Com pesos

Às vezes uma casa vale mais que outra. Na nota final, a prova pesa 3 e o trabalho pesa 1:

$$
\langle \vec{u}, \vec{v} \rangle = 3u_1v_1 + u_2v_2
$$

Também é um produto interno, legítimo. Nele, “perpendicular” e “tamanho” mudam de significado: $(1, 0)$ passa a medir $\sqrt{3}$.

```conta
Dois vetores medidos dos dois jeitos
\vec{u} = (1, 2) \quad \vec{v} = (2, -1) | os mesmos vetores nas duas medidas
1 \cdot 2 + 2 \cdot (-1) = 0 | produto comum: perpendiculares
3 \cdot 1 \cdot 2 + 2 \cdot (-1) = 4 | produto com pesos: **não** são perpendiculares
\sqrt{1 + 4} = \sqrt{5} | tamanho de $\vec{u}$ no comum
\sqrt{3 \cdot 1 + 4} = \sqrt{7} | tamanho de $\vec{u}$ com pesos
```

> [!nao] Peso negativo ou zero estraga
>
> Com $\langle \vec{u}, \vec{v} \rangle = u_1v_1 - u_2v_2$, o vetor $(1, 1)$ teria tamanho **zero** sem ser o zero. Deixa de ser produto interno. (A física da relatividade usa exatamente essa conta, e lá o “tamanho zero” é a luz.)

## Em outros espaços

- **[Funções](/conceitos/produto-interno-de-funcoes):** $\int f(x)g(x)\,dx$. A soma virou integral.
- **[Matrizes](/conceitos/espaco-das-matrizes):** multiplique casa com casa e some tudo.
- **Polinômios:** some $p \cdot q$ em alguns pontos escolhidos.

```conta
Uma conta em cada espaço
\int_0^1 x \cdot x^2\,dx = \int_0^1 x^3\,dx = \frac{1}{4} | funções $x$ e $x^2$, de 0 a 1
1 \cdot 2 + 3 \cdot 0 + 0 \cdot 5 + (-1) \cdot 4 = -2 | as matrizes abaixo, casa com casa
p(0)q(0) + p(1)q(1) + p(2)q(2) | polinômios $p = x$ e $q = x^2$, nos pontos 0, 1 e 2
= 0 \cdot 0 + 1 \cdot 1 + 2 \cdot 4 = 9 | os valores nos três pontos
```

As matrizes da segunda linha são $\begin{pmatrix} 1 & 3 \\ 0 & -1 \end{pmatrix}$ e $\begin{pmatrix} 2 & 0 \\ 5 & 4 \end{pmatrix}$.

Em todos, valem [as mesmas regras](/conceitos/propriedades-do-produto-interno), e portanto as mesmas consequências: Pitágoras, projeção, Cauchy-Schwarz.

## Escrito com matriz

$\langle \vec{u}, \vec{v} \rangle = \vec{u}^{\,T}\vec{v}$. Com pesos, entra uma matriz no meio: $\vec{u}^{\,T}W\vec{v}$. Para dar certo, $W$ tem de ser simétrica e [positiva definida](/conceitos/matrizes-positivas-definidas).

```conta
Os pesos 3 e 1 dentro de $W$
W\vec{v} = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} v_1 \\ v_2 \end{pmatrix} = \begin{pmatrix} 3v_1 \\ v_2 \end{pmatrix} | a matriz aplica o peso em cada casa
\vec{u}^{\,T}(W\vec{v}) = u_1 \cdot 3v_1 + u_2 \cdot v_2 | linha vezes coluna
= 3u_1v_1 + u_2v_2 | o produto com pesos de cima
```

> [!atencao] Notações
>
> $\langle \vec{u}, \vec{v} \rangle$, $\vec{u} \cdot \vec{v}$ e $\vec{u}^{\,T}\vec{v}$ são a mesma coisa em $\mathbb{R}^n$. Os colchetes angulares avisam que o espaço pode ser outro.

## Treine

**1.** $\langle (1, -1, 2, 0), (4, 1, 1, 9) \rangle$.

> [!resposta] Ver a resposta
>
> Casa com casa: $1 \cdot 4$, $(-1) \cdot 1$, $2 \cdot 1$ e $0 \cdot 9$.
>
> $4 - 1 + 2 + 0 = 5$.

**2.** Tamanho de $(1, 1, 1, 1)$.

> [!resposta] Ver a resposta
>
> O vetor com ele mesmo: $1 + 1 + 1 + 1 = 4$.
>
> Tamanho: $\sqrt{4} = 2$.

**3.** Com o produto $3u_1v_1 + u_2v_2$, $(1, 3)$ e $(1, -1)$ são perpendiculares?

> [!resposta] Ver a resposta
>
> $3 \cdot 1 \cdot 1 + 3 \cdot (-1) = 3 - 3 = 0$: **sim**, nesse espaço.
>
> No comum, $1 \cdot 1 + 3 \cdot (-1) = -2$: não.
