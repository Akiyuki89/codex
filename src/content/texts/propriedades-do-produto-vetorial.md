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

Todas saem da fórmula. Troque $\vec{u}$ e $\vec{v}$ de lugar e olhe a primeira componente:

```conta
Por que a ordem troca o sinal
\vec{u} \times \vec{v}: \quad bf - ce | com $\vec{u} = (a, b, c)$ e $\vec{v} = (d, e, f)$
\vec{v} \times \vec{u}: \quad ec - fb | as letras de $\vec{u}$ e $\vec{v}$ trocaram de lugar
ec - fb = -(bf - ce) | os mesmos dois produtos, subtraídos ao contrário
\vec{v} \times \vec{u} = -(\vec{u} \times \vec{v}) | nas outras duas acontece o mesmo
```

```conta
Por que $\vec{v} \times \vec{v} = \vec{0}$
\vec{v} \times \vec{v} = -(\vec{v} \times \vec{v}) | trocar a ordem troca o sinal, e aqui nada mudou
2(\vec{v} \times \vec{v}) = \vec{0} | passe para o outro lado
\vec{v} \times \vec{v} = \vec{0} | o único vetor igual ao próprio oposto
```

E a distributiva, com a ordem **preservada**:

$$
\vec{u} \times (\vec{v} + \vec{w}) = \vec{u} \times \vec{v} + \vec{u} \times \vec{w}
$$

```conta
A distributiva com números
\vec{u} = (1, 2, 0),\; \vec{v} = (0, 1, 1),\; \vec{w} = (2, 0, 1) | três setas de exemplo
\vec{v} + \vec{w} = (2, 1, 2) | some antes
(1, 2, 0) \times (2, 1, 2) = (4, -2, -3) | e multiplique
\vec{u} \times \vec{v} = (2, -1, 1) | agora em separado
\vec{u} \times \vec{w} = (2, -1, -4) | o segundo pedaço
(2, -1, 1) + (2, -1, -4) = (4, -2, -3) | some: **igual**
```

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

```conta
$(2, 1, 0) \times (0, 0, 1)$ pela roda
(2\vec{i} + \vec{j}) \times \vec{k} | escreva com as três setas
= 2(\vec{i} \times \vec{k}) + \vec{j} \times \vec{k} | distribua; o 2 sai para fora
\vec{i} \times \vec{k} = -\vec{j} | contra a roda: sinal menos
\vec{j} \times \vec{k} = \vec{i} | no sentido da roda: sinal mais
= -2\vec{j} + \vec{i} = (1, -2, 0) | junte
```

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

Veja as duas com $\vec{u} = (1, 2, -1)$, $\vec{v} = (3, 0, 2)$ e $\vec{w} = (1, 1, 4)$:

```conta
O “bac menos cab” com números
\vec{v} \times \vec{w} = (-2, -10, 3) | primeiro o que está nos parênteses
\vec{u} \times (-2, -10, 3) = (-4, -1, -6) | o lado esquerdo está pronto
\vec{u} \cdot \vec{w} = 1 + 2 - 4 = -1 | o número que multiplica $\vec{v}$
\vec{u} \cdot \vec{v} = 3 + 0 - 2 = 1 | o número que multiplica $\vec{w}$
-1(3, 0, 2) - 1(1, 1, 4) | o lado direito
= (-4, -1, -6) | **igual**
```

```conta
Lagrange com números
\vec{u} \times \vec{v} = (4, -5, -6) | o produto vetorial
16 + 25 + 36 = 77 | o tamanho dele, ao quadrado
77 + 1^2 = 78 | some o escalar ao quadrado
6 \cdot 13 = 78 | $\lVert \vec{u} \rVert^2 = 1+4+1$ e $\lVert \vec{v} \rVert^2 = 9+0+4$: **igual**
```

## Treine

**1.** $\vec{u} \times \vec{v} = (2, 0, -5)$. Quanto é $\vec{v} \times (3\vec{u})$?

> [!resposta] Ver a resposta
>
> O 3 sai para fora: $3(\vec{v} \times \vec{u})$.
>
> Trocar a ordem troca o sinal: $-3(\vec{u} \times \vec{v})$.
>
> $-3\,(2, 0, -5) = (-6, 0, 15)$.

**2.** $\vec{j} \times \vec{i}$.

> [!resposta] Ver a resposta
>
> Na roda, $\vec{i} \times \vec{j} = \vec{k}$.
>
> A ordem está trocada, então o sinal muda: $-\vec{k}$.

**3.** Módulos 3 e 4, $\vec{u} \cdot \vec{v} = 0$. Tamanho do produto vetorial?

> [!resposta] Ver a resposta
>
> Escalar zero quer dizer 90°, e $\operatorname{sen} 90° = 1$.
>
> $3 \cdot 4 \cdot 1 = 12$.
>
> Por Lagrange: $9 \cdot 16 - 0^2 = 144$, e $\sqrt{144} = 12$.
