> [!definicao]
>
> O **produto vetorial** de $\vec{u} = (a, b, c)$ e $\vec{v} = (d, e, f)$ é o vetor

$$
\vec{u} \times \vec{v} = (bf - ce,\;\; cd - af,\;\; ae - bd)
$$

Ele é **perpendicular** a $\vec{u}$ e a $\vec{v}$.

> [!analogia] O mastro da barraca
>
> Estique duas cordas no chão, para lados diferentes. O mastro que sobe reto, sem pender para nenhuma, está em ângulo reto com as **duas**. Só há uma direção assim. O produto vetorial recebe as cordas e entrega o mastro.

```figura
titulo: A terceira seta sai em pé
plano: -3.6 4.4 -2.6 4.4
altura: igual
eixos: nenhum
controle: g 10 170 70 5
leitura: ângulo {g}°   tamanho do produto = {4*sen(g*pi/180)}
poligono3 neutro: -1 -1 0 3 -1 0 3 3 0 -1 3 0
seta3 verde: 0 0 0 2 0 0 | u
seta3 lilas: 0 0 0 2*cos(g*pi/180) 2*sen(g*pi/180) 0 | v
seta3 ambar: 0 0 0 0 0 4*sen(g*pi/180) | u × v
```

Com as duas cordas abertas a 90°, o mastro é mais alto. Quando elas quase se juntam, ele quase some.

## De onde vem a fórmula

Procuramos uma seta $(x, y, z)$ em ângulo reto com as duas. Ângulo reto é [produto escalar](/conceitos/produto-escalar) zero. Isso dá duas equações:

```conta
Procurar a seta perpendicular às duas
ax + by + cz = 0 | ângulo reto com $\vec{u} = (a, b, c)$
dx + ey + fz = 0 | ângulo reto com $\vec{v} = (d, e, f)$
aex + bey + cez = 0 | a primeira vezes $e$
bdx + bey + bfz = 0 | a segunda vezes $b$
(ae - bd)x + (ce - bf)z = 0 | subtraia: o $y$ some
(ae - bd)x = (bf - ce)z | passe o $z$ para o outro lado
x = bf - ce \quad\text{e}\quad z = ae - bd | com esta escolha, os dois lados ficam iguais
```

Falta o $y$. Faça a mesma coisa, agora sumindo com o $x$:

```conta
Achar o $y$
adx + bdy + cdz = 0 | a primeira vezes $d$
adx + aey + afz = 0 | a segunda vezes $a$
(bd - ae)y + (cd - af)z = 0 | subtraia: o $x$ some
(ae - bd)y = (cd - af)z | arrume os sinais
y = cd - af | porque $z = ae - bd$
```

As três juntas são a fórmula: $(bf - ce,\; cd - af,\; ae - bd)$. Qualquer múltiplo dela também seria perpendicular. Esta escolha é especial porque o **tamanho** dela é uma área, como você verá abaixo.

## Como calcular sem decorar

Escreva um em cima do outro. Para cada componente, **tampe** a coluna dela e faça a conta em xis com o que sobrou.

**$\vec{u} = (2, 1, 3)$ e $\vec{v} = (1, 4, 2)$.**

### 1. Tampe o x

$1 \cdot 2 - 3 \cdot 4 = -10$

### 2. Tampe o y e troque o sinal

$-(2 \cdot 2 - 3 \cdot 1) = -1$

### 3. Tampe o z

$2 \cdot 4 - 1 \cdot 1 = 7$

### 4. Junte

$\vec{u} \times \vec{v} = (-10, -1, 7)$

> [!nao] O do meio troca de sinal
>
> É o erro campeão. Primeiro e terceiro ficam como saem; o segundo leva um **menos** na frente.

Com a fórmula direta sai o mesmo. Aqui $a = 2$, $b = 1$, $c = 3$, $d = 1$, $e = 4$, $f = 2$:

```conta
Conferir pela fórmula
bf - ce = 1 \cdot 2 - 3 \cdot 4 = -10 | a primeira
cd - af = 3 \cdot 1 - 2 \cdot 2 = -1 | a do meio: a ordem já traz o sinal trocado
ae - bd = 2 \cdot 4 - 1 \cdot 1 = 7 | a terceira
\vec{u} \times \vec{v} = (-10, -1, 7) | igual
```

## Sempre confira

$(-10, -1, 7) \cdot (2, 1, 3) = -20 - 1 + 21 = 0$. E $(-10, -1, 7) \cdot (1, 4, 2) = -10 - 4 + 14 = 0$. Perpendicular aos dois. Se algum não desse zero, haveria erro. **Dez segundos que valem a questão.**

## Para que lado ele aponta?

Há duas direções perpendiculares: para cima e para baixo. A escolha é a **regra da mão direita**: aponte os dedos para $\vec{u}$ e feche a mão na direção de $\vec{v}$. O **polegar** mostra o produto.

É o gesto de apertar um parafuso: girando de $\vec{u}$ para $\vec{v}$, o parafuso anda no sentido do produto.

Por isso a ordem importa. Trocar os dois vira o resultado de ponta-cabeça:

$$
\vec{v} \times \vec{u} = -(\vec{u} \times \vec{v})
$$

## O tamanho também fala

$$
\lVert \vec{u} \times \vec{v} \rVert = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \operatorname{sen}\theta
$$

É a **área** do paralelogramo que as duas setas formam. Vetores paralelos não formam área nenhuma, e o produto é $\vec{0}$.

De onde vem esse seno? Da conta dos tamanhos ao quadrado. Abrindo os quadrados das três componentes e comparando, termo a termo, vale sempre:

$$
\lVert \vec{u} \times \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 \lVert \vec{v} \rVert^2 - (\vec{u} \cdot \vec{v})^2
$$

```conta
Do quadrado ao seno
= \lVert \vec{u} \rVert^2 \lVert \vec{v} \rVert^2 - \lVert \vec{u} \rVert^2 \lVert \vec{v} \rVert^2 \cos^2\theta | troque $\vec{u} \cdot \vec{v}$ por tamanhos vezes cosseno
= \lVert \vec{u} \rVert^2 \lVert \vec{v} \rVert^2 (1 - \cos^2\theta) | os tamanhos se repetem: ponha em evidência
= \lVert \vec{u} \rVert^2 \lVert \vec{v} \rVert^2 \operatorname{sen}^2\theta | $1 - \cos^2\theta$ é $\operatorname{sen}^2\theta$
\lVert \vec{u} \times \vec{v} \rVert = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \operatorname{sen}\theta | tire a raiz
```

Confira no exemplo $\vec{u} = (2, 1, 3)$ e $\vec{v} = (1, 4, 2)$:

```conta
Os dois lados, com números
(-10)^2 + (-1)^2 + 7^2 = 150 | o produto vetorial, ao quadrado
\lVert \vec{u} \rVert^2 = 4 + 1 + 9 = 14 | o primeiro tamanho
\lVert \vec{v} \rVert^2 = 1 + 16 + 4 = 21 | o segundo
\vec{u} \cdot \vec{v} = 2 + 4 + 6 = 12 | o escalar
14 \cdot 21 - 12^2 = 294 - 144 = 150 | o mesmo 150
```

| | Escalar | Vetorial |
| --- | --- | --- |
| Devolve | número | vetor |
| Usa | cosseno | seno |
| Zero quando | perpendiculares | paralelos |
| Existe | sempre | em 3D |

## Para que serve

- **[Plano](/conceitos/equacao-do-plano):** duas setas dentro dele dão a seta que o fura em pé.
- **[Área](/conceitos/area-com-produto-vetorial)** de um triângulo solto no espaço.
- **Torque:** a chave inglesa é um braço, a força é outro. O produto aponta para onde o parafuso anda.
- **Luz em jogos:** cada triângulo da tela precisa saber para onde está virado. Dois lados, um produto vetorial.

> [!atencao] E em 2D?
>
> Ponha zero no terceiro: $(a, b, 0) \times (c, d, 0) = (0, 0, ad - bc)$. É a **conta em xis** que você usa desde os [três pontos alinhados](/conceitos/tres-pontos-alinhados). Ela era um produto vetorial visto de cima.

## Treine

**1.** $\vec{i} \times \vec{j}$, isto é, $(1, 0, 0) \times (0, 1, 0)$.

> [!resposta] Ver a resposta
>
> Tampe o $x$: $0 \cdot 0 - 0 \cdot 1 = 0$.
>
> Tampe o $y$: $-(1 \cdot 0 - 0 \cdot 0) = 0$.
>
> Tampe o $z$: $1 \cdot 1 - 0 \cdot 0 = 1$.
>
> $(0, 0, 1) = \vec{k}$.

**2.** $(1, 2, 3) \times (4, 5, 6)$.

> [!resposta] Ver a resposta
>
> Tampe o $x$: $2 \cdot 6 - 3 \cdot 5 = -3$.
>
> Tampe o $y$: $-(1 \cdot 6 - 3 \cdot 4) = 6$.
>
> Tampe o $z$: $1 \cdot 5 - 2 \cdot 4 = -3$.
>
> $(-3, 6, -3)$. Confira: $-3 + 12 - 9 = 0$.

**3.** $(2, -1, 4) \times (-4, 2, -8)$.

> [!resposta] Ver a resposta
>
> O segundo é $-2$ vezes o primeiro: são paralelos.
>
> Na conta: $(-1)(-8) - 4 \cdot 2 = 0$; $-(2(-8) - 4(-4)) = 0$; $2 \cdot 2 - (-1)(-4) = 0$.
>
> $(0, 0, 0)$.
