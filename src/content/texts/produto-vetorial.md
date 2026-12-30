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
> $(0, 0, 1) = \vec{k}$.

**2.** $(1, 2, 3) \times (4, 5, 6)$.

> [!resposta] Ver a resposta
>
> $(12 - 15,\; -(6 - 12),\; 5 - 8) = (-3, 6, -3)$.

**3.** $(2, -1, 4) \times (-4, 2, -8)$.

> [!resposta] Ver a resposta
>
> O segundo é $-2$ vezes o primeiro: paralelos, dá $(0, 0, 0)$.
