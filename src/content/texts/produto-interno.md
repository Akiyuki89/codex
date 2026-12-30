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

Ninguém enxerga quatro dimensões. A conta não precisa.

## Com pesos

Às vezes uma casa vale mais que outra. Na nota final, a prova pesa 3 e o trabalho pesa 1:

$$
\langle \vec{u}, \vec{v} \rangle = 3u_1v_1 + u_2v_2
$$

Também é um produto interno, legítimo. Nele, “perpendicular” e “tamanho” mudam de significado: $(1, 0)$ passa a medir $\sqrt{3}$.

> [!nao] Peso negativo ou zero estraga
>
> Com $\langle \vec{u}, \vec{v} \rangle = u_1v_1 - u_2v_2$, o vetor $(1, 1)$ teria tamanho **zero** sem ser o zero. Deixa de ser produto interno. (A física da relatividade usa exatamente essa conta, e lá o “tamanho zero” é a luz.)

## Em outros espaços

- **[Funções](/conceitos/produto-interno-de-funcoes):** $\int f(x)g(x)\,dx$. A soma virou integral.
- **[Matrizes](/conceitos/espaco-das-matrizes):** multiplique casa com casa e some tudo.
- **Polinômios:** some $p \cdot q$ em alguns pontos escolhidos.

Em todos, valem [as mesmas regras](/conceitos/propriedades-do-produto-interno), e portanto as mesmas consequências: Pitágoras, projeção, Cauchy-Schwarz.

## Escrito com matriz

$\langle \vec{u}, \vec{v} \rangle = \vec{u}^{\,T}\vec{v}$. Com pesos, entra uma matriz no meio: $\vec{u}^{\,T}W\vec{v}$. Para dar certo, $W$ tem de ser simétrica e [positiva definida](/conceitos/matrizes-positivas-definidas).

> [!atencao] Notações
>
> $\langle \vec{u}, \vec{v} \rangle$, $\vec{u} \cdot \vec{v}$ e $\vec{u}^{\,T}\vec{v}$ são a mesma coisa em $\mathbb{R}^n$. Os colchetes angulares avisam que o espaço pode ser outro.

## Treine

**1.** $\langle (1, -1, 2, 0), (4, 1, 1, 9) \rangle$.

> [!resposta] Ver a resposta
>
> $4 - 1 + 2 + 0 = 5$.

**2.** Tamanho de $(1, 1, 1, 1)$.

> [!resposta] Ver a resposta
>
> $\sqrt{4} = 2$.

**3.** Com o produto $3u_1v_1 + u_2v_2$, $(1, 3)$ e $(1, -1)$ são perpendiculares?

> [!resposta] Ver a resposta
>
> $3 - 3 = 0$: **sim**, nesse espaço. No comum, não.
