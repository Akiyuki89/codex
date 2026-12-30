> [!definicao]
>
> O **produto escalar** de dois vetores é a soma dos produtos das componentes:

$$
\vec{u} \cdot \vec{v} = ac + bd \qquad \text{para } \vec{u} = (a, b),\; \vec{v} = (c, d)
$$

O resultado é um **número**.

> [!analogia] Empurrar o carro enguiçado
>
> Você empurra por trás, na direção em que o carro vai: ajuda total. De lado, na porta: gasta força e não ajuda **nada**. Pela frente: atrapalha. O produto escalar mede quanto da sua força foi **a favor do movimento**. Positivo ajuda, zero é inútil, negativo freia.

```figura
titulo: Quanto as duas setas concordam?
plano: -4.4 4.4 -3.6 3.6
altura: igual
controle: g 0 180 50 1
leitura: ângulo {g}°   u · v = {12*cos(g*pi/180)}
arco neutro: 0 0 0.8 0 g
seta verde: 0 0 4 0 | u @ 3.6 -0.5
seta lilas: 0 0 3*cos(g*pi/180) 3*sen(g*pi/180) | v @ 3.4*cos(g*pi/180) 3.4*sen(g*pi/180)
tracejado neutro: 3*cos(g*pi/180) 3*sen(g*pi/180) 3*cos(g*pi/180) 0
segmento ambar: 0 0 3*cos(g*pi/180) 0
```

Leve o ângulo a 90° e veja o número bater em zero. Passe de 90° e ele fica negativo.

## Passo a passo

**$\vec{u} = (3, -2)$ e $\vec{v} = (4, 5)$.**

### 1. x com x

$3 \cdot 4 = 12$

### 2. y com y

$-2 \cdot 5 = -10$

### 3. Some

$12 - 10 = 2$

Deu $2$: positivo e pequeno. As setas concordam **um pouquinho**, quase em ângulo reto.

> [!nao] A resposta não é um par
>
> $(12, -10)$ está errado: falta somar. Produto **escalar** devolve um **escalar**.

## O que o sinal diz

| Resultado | Ângulo | Leitura |
| --- | --- | --- |
| positivo | menor que 90° | mesmo lado |
| **zero** | **90°** | perpendiculares |
| negativo | maior que 90° | lados contrários |

Só o sinal já resolve muita coisa. Um guarda de jogo enxerga você se o produto entre “para onde ele olha” e “a seta dele até você” for positivo. Se for negativo, você está nas costas dele.

## A outra fórmula

O mesmo número sai dos tamanhos e do ângulo:

$$
\vec{u} \cdot \vec{v} = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \cos\theta
$$

Uma fórmula usa **componentes**, a outra usa **geometria**. Que as duas deem igual é o que torna o produto escalar tão útil: você calcula com uma e entende com a outra.

Por exemplo, tamanhos 6 e 4 com 60° entre eles: $6 \cdot 4 \cdot 0,5 = 12$.

## Por que são iguais

O triângulo formado por $\vec{u}$, $\vec{v}$ e $\vec{u} - \vec{v}$ obedece à [lei dos cossenos](/conceitos/lei-dos-cossenos):

$$
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2 - 2\lVert \vec{u} \rVert\lVert \vec{v} \rVert\cos\theta
$$

Do outro lado, em componentes, $(a - c)^2 + (b - d)^2$ abre em $a^2 + b^2 + c^2 + d^2 - 2(ac + bd)$. Compare as duas linhas: sobra $ac + bd = \lVert \vec{u} \rVert\lVert \vec{v} \rVert\cos\theta$.

## Usos

- **Trabalho:** força $\cdot$ deslocamento. Puxar com 50 N a 60° por 10 metros realiza $50 \cdot 10 \cdot 0,5 = 250$ joules.
- **Compras:** preços $(4, 7)$ e quantidades $(3, 2)$. O total é $4 \cdot 3 + 7 \cdot 2 = 26$. **O caixa do mercado faz produto escalar.**
- **Luz em 3D:** a claridade de uma face é o produto entre a direção da luz e a direção para a qual a face olha.

> [!sim] A leitura do mercado vale para tudo
>
> “Multiplica cada par e soma” é uma **soma com pesos**. Média de notas, rede neural e nota de crédito são produtos escalares com listas compridas.

## Treine

**1.** $(2, 7) \cdot (3, -1)$.

> [!resposta] Ver a resposta
>
> $6 - 7 = -1$.

**2.** $(5, 2) \cdot (-4, 10)$. O que isso significa?

> [!resposta] Ver a resposta
>
> $-20 + 20 = 0$. São **perpendiculares**.

**3.** Módulos 5 e 8, ângulo de 120°.

> [!resposta] Ver a resposta
>
> $5 \cdot 8 \cdot (-0,5) = -20$.
