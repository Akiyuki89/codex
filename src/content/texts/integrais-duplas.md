> [!definicao]
>
> A **integral dupla** soma $f(x, y)$ sobre uma **região** $R$ do plano. Se $f \ge 0$, o resultado é o **volume** entre o chão e a superfície:

$$
\iint_R f(x, y)\, dA
$$

> [!analogia] Quanto cabe no galpão
>
> O chão de um galpão é um retângulo, e o teto é ondulado. Quanto ar há dentro? Divida o chão em **lajotas**. Em cima de cada uma, há uma coluna de ar, com a altura do teto ali. Volume da coluna: área da lajota vezes altura. Some todas. Com lajotas cada vez menores, a soma fica exata.

```figura
titulo: De colunas grossas até o volume exato
plano: -3 3 -2.2 2.6
altura: igual
eixos: nenhum
passo: O teto sobre um chão quadrado.
superficie lilas: 1.6+0.25*x-0.18*y^2 -1.6 1.6 -1.6 1.6
poligono3 neutro: -1.6 -1.6 0 1.6 -1.6 0 1.6 1.6 0 -1.6 1.6 0
passo: Uma lajota e a coluna em cima dela.
poligono3 neutro: -1.6 -1.6 0 1.6 -1.6 0 1.6 1.6 0 -1.6 1.6 0
poligono3 ambar: 0.2 0.2 0 0.7 0.2 0 0.7 0.7 0 0.2 0.7 0
poligono3 verde: 0.7 0.2 0 0.7 0.7 0 0.7 0.7 1.65 0.7 0.2 1.65
poligono3 verde: 0.2 0.7 0 0.7 0.7 0 0.7 0.7 1.65 0.2 0.7 1.65
poligono3 verde: 0.2 0.2 1.65 0.7 0.2 1.65 0.7 0.7 1.65 0.2 0.7 1.65
passo: Todas as colunas, cada vez mais finas, enchem o galpão.
poligono3 neutro: -1.6 -1.6 0 1.6 -1.6 0 1.6 1.6 0 -1.6 1.6 0
superficie lilas: 1.6+0.25*x-0.18*y^2 -1.6 1.6 -1.6 1.6
superficie3 verde: 1.6 u v*(2-0.18*u^2) -1.6 1.6 0 1
superficie3 verde: u 1.6 v*(1.139+0.25*u) -1.6 1.6 0 1
```

## Ler o símbolo

| Pedaço | O que é |
| --- | --- |
| $\iint$ | some em **duas** direções |
| $R$ | a região do chão |
| $f(x, y)$ | altura da coluna |
| $dA$ | área da lajota, $dx\, dy$ |

## Calcular: uma dentro da outra

**$\iint_R (x + 2y)\, dA$, com $R$: $0 \le x \le 3$, $0 \le y \le 2$.**

$$
\int_0^3 \left(\int_0^2 (x + 2y)\, dy\right) dx
$$

### 1. Primeiro, a de dentro

Integre em $y$, com $x$ parado

### 2. Resultado

$\big[xy + y^2\big]_0^2 = 2x + 4$

### 3. Agora, a de fora

$\int_0^3 (2x + 4)\, dx$

### 4. Valor

$9 + 12 = 21$

O passo 1 é a ideia da [derivada parcial](/conceitos/derivadas-parciais), ao contrário: congele uma variável. A integral de dentro dá a **área de uma fatia** em pé. A de fora soma as fatias.

```figura
titulo: A integral de dentro é a área de uma fatia
plano: -3 3 -2.2 2.6
altura: igual
eixos: nenhum
controle: x -1.6 1.6 0.4 0.1
leitura: área da fatia em x = {x}: {3.2*(1.6+0.25*x)-0.12*4.096}
superficie neutro: 1.6+0.25*x-0.18*y^2 -1.6 1.6 -1.6 1.6
poligono3 neutro: -1.6 -1.6 0 1.6 -1.6 0 1.6 1.6 0 -1.6 1.6 0
superficie3 verde: x u v*(1.6+0.25*x-0.18*u^2) -1.6 1.6 0 1
```

## Propriedades

| Regra | Fórmula |
| --- | --- |
| soma | $\iint (f + g) = \iint f + \iint g$ |
| múltiplo | $\iint kf = k\iint f$ |
| emendar regiões | $\iint_{R_1 \cup R_2} = \iint_{R_1} + \iint_{R_2}$ |
| área | $\iint_R 1\, dA = \text{área de } R$ |
| média | $\frac{1}{\text{área}}\iint_R f\, dA$ |

São as [de uma variável](/conceitos/propriedades-das-integrais), uma dimensão acima. E, abaixo do chão, o volume conta **negativo**.

> [!sim] Quando a função se separa
>
> Em um retângulo, se $f(x, y) = g(x)h(y)$, a dupla vira um **produto** de duas simples: $\int_a^b g\, dx \cdot \int_c^d h\, dy$. $\iint x y^2\, dA$ em $[0, 2] \times [0, 3]$: $2 \cdot 9 = 18$.

> [!nao] Trocar os limites de lugar
>
> O $dy$ de dentro casa com os limites do $y$, **dentro**. Leia de dentro para fora, como parênteses.

> [!nao] Tirar o x da integral de dentro e esquecer
>
> Enquanto integra em $y$, o $x$ é constante, mas não some. No fim da primeira conta, sobra uma função de $x$.

## Indo mais fundo: a área do sino

Lembra que $\int e^{-x^2}\, dx$ não tem fórmula? Mas a área total embaixo do sino, de $-\infty$ a $\infty$, é conhecida **exatamente**, e a prova usa integral dupla. Chame a área de $I$. O quadrado dela é o volume embaixo de um sino em três dimensões:

$$
I^2 = \int e^{-x^2} dx \cdot \int e^{-y^2} dy = \iint e^{-(x^2 + y^2)}\, dA
$$

E esse volume, com [coordenadas polares](/conceitos/integrais-duplas-em-coordenadas-polares), sai em duas linhas: dá $\pi$. Então $I = \sqrt{\pi}$. Um problema impossível em uma dimensão fica fácil em **duas**. Subir uma dimensão para descomplicar parece absurdo, e é um dos truques mais bonitos da matemática. Lord Kelvin teria dito que matemático é quem acha isso tão óbvio quanto dois mais dois.

## Treine

**1.** $\iint 4\, dA$ em $[0, 5] \times [0, 2]$.

> [!resposta] Ver a resposta
>
> Uma caixa: $4 \cdot 10 = 40$.

**2.** $\int_0^1 \int_0^2 6x^2 y\, dy\, dx$

> [!resposta] Ver a resposta
>
> $\int_0^1 12x^2\, dx = 4$.

**3.** Valor médio de $x + 2y$ no exemplo do texto.

> [!resposta] Ver a resposta
>
> $\frac{21}{6} = 3,5$.
