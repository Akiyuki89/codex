> [!definicao]
>
> O produto vetorial **distribui** na soma como uma multiplicação, mas é **anticomutativo** e **não** é associativo:

$$
\vec{v} \times \vec{u} = -(\vec{u} \times \vec{v}) \qquad \vec{v} \times \vec{v} = \vec{0}
$$

> [!analogia] Meia e sapato
>
> Meia e depois sapato: pronto para sair. Sapato e depois meia: algo deu errado. Na vida, muita coisa depende da **ordem**. A multiplicação de números é que é a exceção, comportada demais. O produto vetorial é da vida real: troque a ordem e o resultado vira do avesso.

```figura
titulo: Troque a ordem e a seta vira
plano: -3.6 4.4 -3.4 3.4
altura: igual
eixos: nenhum
poligono3 neutro: -1 -1 0 3 -1 0 3 3 0 -1 3 0
passo: u × v: de u para v, o polegar aponta para cima.
seta3 verde: 0 0 0 2 0 0 | u
seta3 lilas: 0 0 0 0 2 0 | v
seta3 ambar: 0 0 0 0 0 2.6 | u × v
passo: v × u: de v para u, aponta para baixo.
seta3 verde: 0 0 0 2 0 0 | u
seta3 lilas: 0 0 0 0 2 0 | v
seta3 erro: 0 0 0 0 0 -2.6 | v × u
```

## As que valem

| Nome | Regra |
| --- | --- |
| troca de sinal | $\vec{v} \times \vec{u} = -\,\vec{u} \times \vec{v}$ |
| consigo mesmo | $\vec{v} \times \vec{v} = \vec{0}$ |
| número sai | $(k\vec{u}) \times \vec{v} = k(\vec{u} \times \vec{v})$ |
| com o nulo | $\vec{v} \times \vec{0} = \vec{0}$ |

E a distributiva, com a ordem **preservada**:

$$
\vec{u} \times (\vec{v} + \vec{w}) = \vec{u} \times \vec{v} + \vec{u} \times \vec{w}
$$

## A roda dos três eixos

```figura
titulo: No sentido da roda, positivo
plano: -3 3 -2.4 2.6
altura: igual
eixos: nenhum
circulo neutro: 0 0 1.5
ponto verde: 0 1.5 | i @ 0 2.1
ponto lilas: 1.3 -0.75 | j @ 1.8 -1.1
ponto ambar: -1.3 -0.75 | k @ -1.8 -1.1
seta neutro: 0.95 1.16 1.05 1.07
seta neutro: 0.1 -1.5 -0.05 -1.5
seta neutro: -1.48 0.2 -1.45 0.38
```

$$
\vec{i} \times \vec{j} = \vec{k} \qquad \vec{j} \times \vec{k} = \vec{i} \qquad \vec{k} \times \vec{i} = \vec{j}
$$

Ande no sentido das setas: o resultado é o próximo, com sinal **mais**. Ande contra: sinal **menos**. $\vec{k} \times \vec{j} = -\vec{i}$.

Com a roda e a distributiva, dá para calcular qualquer produto sem a fórmula:

$$
(2\vec{i} + \vec{j}) \times \vec{k} = 2(\vec{i} \times \vec{k}) + \vec{j} \times \vec{k} = -2\vec{j} + \vec{i}
$$

## Os parênteses mudam tudo

$(\vec{i} \times \vec{i}) \times \vec{j} = \vec{0} \times \vec{j} = \vec{0}$.

$\vec{i} \times (\vec{i} \times \vec{j}) = \vec{i} \times \vec{k} = -\vec{j}$.

Mesmas letras, mesma ordem, respostas diferentes. Escrever $\vec{u} \times \vec{v} \times \vec{w}$ sem parênteses **não significa nada**.

> [!nao] Quatro hábitos para largar
>
> Trocar a ordem sem trocar o sinal. Mexer nos parênteses. Cancelar um vetor dos dois lados. E “elevar ao quadrado”, porque $\vec{v} \times \vec{v}$ é sempre zero.

## Usar as regras

**$\vec{u} \times \vec{v} = (1, 2, 3)$. Quanto é $(\vec{u} + \vec{v}) \times (\vec{u} - \vec{v})$?**

### 1. Distribua

$\vec{u} \times \vec{u} - \vec{u} \times \vec{v} + \vec{v} \times \vec{u} - \vec{v} \times \vec{v}$

### 2. Zere os repetidos

$-\vec{u} \times \vec{v} + \vec{v} \times \vec{u}$

### 3. Troque a ordem

$-2(\vec{u} \times \vec{v})$

### 4. Ponha o valor

$(-2, -4, -6)$

Com números, $(a + b)(a - b)$ dava $a^2 - b^2$. Aqui, os quadrados morrem e os do meio **se somam**. É o avesso.

## Duas identidades úteis

**Produto triplo**, o “bac menos cab”:

$$
\vec{u} \times (\vec{v} \times \vec{w}) = \vec{v}(\vec{u} \cdot \vec{w}) - \vec{w}(\vec{u} \cdot \vec{v})
$$

**De Lagrange**, que junta os dois produtos:

$$
\lVert \vec{u} \times \vec{v} \rVert^2 + (\vec{u} \cdot \vec{v})^2 = \lVert \vec{u} \rVert^2 \lVert \vec{v} \rVert^2
$$

É $\operatorname{sen}^2 + \cos^2 = 1$ com os tamanhos multiplicados. O que um produto não vê, o outro vê.

## Treine

**1.** $\vec{u} \times \vec{v} = (2, 0, -5)$. Quanto é $\vec{v} \times (3\vec{u})$?

> [!resposta] Ver a resposta
>
> $-3\,(2, 0, -5) = (-6, 0, 15)$.

**2.** $\vec{j} \times \vec{i}$.

> [!resposta] Ver a resposta
>
> $-\vec{k}$.

**3.** Módulos 3 e 4, $\vec{u} \cdot \vec{v} = 0$. Tamanho do produto vetorial?

> [!resposta] Ver a resposta
>
> $12$: perpendiculares, seno 1.
