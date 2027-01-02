> [!definicao]
>
> A distância entre duas retas não paralelas, com pontos $A$ e $B$ e direções $\vec{u}$ e $\vec{v}$, é

$$
d = \frac{|\overrightarrow{AB} \cdot (\vec{u} \times \vec{v})|}{\lVert \vec{u} \times \vec{v} \rVert}
$$

> [!analogia] O fio de prumo do viaduto
>
> Amarre um fio entre o viaduto e a avenida. Deslize as duas pontas até o fio ficar o **mais curto** possível. Quando isso acontece, ele está em ângulo reto com o viaduto **e** com a avenida. Se estivesse torto em relação a um deles, daria para encurtar mais um pouco.

```figura
titulo: Deslize as pontas até encurtar o fio
plano: -4.4 4.6 -2.8 3.8
altura: igual
eixos: nenhum
controle: s -2.5 2.5 1.5 0.5
controle: t -2.5 2.5 -1.5 0.5
leitura: fio = {raiz(s^2+t^2+4)}   menor possível = 2
segmento3 verde: -2.8 0 0 2.8 0 0
segmento3 lilas: 0 -2.8 2 0 2.8 2
tracejado3 neutro: 0 0 0 0 0 2
segmento3 ambar: s 0 0 0 t 2
ponto3 ambar: s 0 0
ponto3 ambar: 0 t 2
```

## Passo a passo

**Reta 1: $(1 + t,\; 2 - t,\; 3t)$. Reta 2: $(2s,\; 1 + s,\; 4 + s)$.**

### 1. Pontos e ligação

$\overrightarrow{AB} = (-1, -1, 4)$

### 2. Produto vetorial

$\vec{u} \times \vec{v} = (-4, 5, 3)$

### 3. Escalar

$4 - 5 + 12 = 11$

### 4. Divida

$\frac{11}{\sqrt{50}} \approx 1,56$

```conta
Com todas as contas
A = (1, 2, 0) \quad B = (0, 1, 4) | os pontos de $t = 0$ e $s = 0$
\overrightarrow{AB} = (-1, -1, 4) | $B - A$
\vec{u} \times \vec{v} = (-1 - 3,\; -(1 - 6),\; 1 + 2) | $(1, -1, 3) \times (2, 1, 1)$
\vec{u} \times \vec{v} = (-4, 5, 3) | a direção do fio
\overrightarrow{AB} \cdot (-4, 5, 3) = 4 - 5 + 12 = 11 | o escalar
\sqrt{16 + 25 + 9} = \sqrt{50} \approx 7,07 | o tamanho do vetorial
d = \frac{11}{7,07} \approx 1,56 | divida
```

## Por que funciona

O produto vetorial é perpendicular às duas retas: é a **direção do fio**. A ligação $\overrightarrow{AB}$ costuma ser torta, mas a [sombra](/conceitos/projecao-de-um-vetor-em-outro) dela nessa direção é sempre a mesma, seja qual for o par de pontos. Andar ao longo de uma das retas não muda a sombra, porque é andar em ângulo reto com ela.

```conta
Por que o ponto escolhido não importa
\vec{n} = \vec{u} \times \vec{v} | perpendicular a $\vec{u}$ e a $\vec{v}$
A' = A + t\,\vec{u} \quad B' = B + s\,\vec{v} | dois outros pontos das retas
\overrightarrow{A'B'} = \overrightarrow{AB} + s\,\vec{v} - t\,\vec{u} | a nova ligação
\overrightarrow{A'B'} \cdot \vec{n} = \overrightarrow{AB} \cdot \vec{n} + s\,\vec{v} \cdot \vec{n} - t\,\vec{u} \cdot \vec{n} | distribua o escalar
\overrightarrow{A'B'} \cdot \vec{n} = \overrightarrow{AB} \cdot \vec{n} | os dois últimos são zero: ângulo reto
```

Teste com $t = 1$ e $s = 1$: os pontos são $(2, 1, 3)$ e $(2, 2, 5)$, a ligação é $(0, 1, 2)$, e $(0, 1, 2) \cdot (-4, 5, 3) = 5 + 6 = 11$. O mesmo 11.

Outra leitura: é o **volume** da caixa formada por $\overrightarrow{AB}$, $\vec{u}$ e $\vec{v}$, dividido pela **área** da base. Volume sobre área é altura.

> [!sim] Escolha os pontos mais fáceis
>
> Use $t = 0$ e $s = 0$. Se houver outro ponto com mais zeros, melhor ainda. O resultado não muda.

## O que o zero significa

Numerador zero: distância zero, as retas se **cruzam**. É o teste do [produto misto](/conceitos/produto-misto-e-volume).

> [!nao] E se forem paralelas?
>
> O produto vetorial é $\vec{0}$ e a fórmula divide zero por zero. Use a distância de um **ponto** de uma até a outra reta: $\frac{\lVert \overrightarrow{AB} \times \vec{u} \rVert}{\lVert \vec{u} \rVert}$.

```conta
Duas paralelas: $(t, 2t, 2t)$ e $(3 + s, 2s, 2s)$
\vec{u} = (1, 2, 2) | a direção comum
\overrightarrow{AB} = (3, 0, 0) | de $(0, 0, 0)$ a $(3, 0, 0)$
(3, 0, 0) \times (1, 2, 2) = (0, -6, 6) | o vetorial da ligação com a direção
\lVert (0, -6, 6) \rVert = \sqrt{72} \approx 8,49 | a área
d = \frac{8,49}{3} \approx 2,83 | dividida pela base, que mede 3
```

## Onde fica o fio?

A fórmula dá o comprimento, e não o lugar. Para achar as pontas, exija que a ligação entre um ponto de cada reta seja perpendicular às duas direções. São duas equações, com $t$ e $s$.

**Reta 1: eixo $x$, $(t, 0, 0)$. Reta 2: $(0, 1 + s, 2 + s)$.** A ligação é $(-t,\; 1 + s,\; 2 + s)$.

- Perpendicular a $(1, 0, 0)$: $-t = 0$, então $t = 0$.
- Perpendicular a $(0, 1, 1)$: $1 + s + 2 + s = 0$, então $s = -1,5$.

As pontas são $(0, 0, 0)$ e $(0;\; -0,5;\; 0,5)$. O fio mede $\sqrt{0,5} \approx 0,71$. Pela fórmula: $\frac{|(0, 1, 2) \cdot (0, -1, 1)|}{\sqrt{2}} = \frac{1}{\sqrt{2}}$. Igual.

## Outro caminho: um plano paralelo

Construa o plano que contém a reta 1 e é paralelo à reta 2: normal $\vec{u} \times \vec{v}$. A reta 2 paira a uma altura constante sobre ele. Meça a [distância de um ponto dela ao plano](/conceitos/distancia-de-ponto-a-plano). É a mesma conta, em dois passos conhecidos.

```conta
Conferir com o plano
-4x + 5y + 3z = d | o plano tem a normal $\vec{u} \times \vec{v}$
d = -4 \cdot 1 + 5 \cdot 2 + 0 = 6 | e contém o ponto $(1, 2, 0)$ da reta 1
-4 \cdot 0 + 5 \cdot 1 + 3 \cdot 4 - 6 = 11 | ponha $(0, 1, 4)$, da reta 2
\frac{11}{\sqrt{50}} \approx 1,56 | a mesma distância
```

## Onde aparece

Dois canos em um prédio precisam de 5 cm de folga. Duas rotas de avião precisam de 300 metros na vertical ou 9 km de lado. Os braços de dois robôs não podem se encostar. Em todos, a primeira pergunta é: **qual é o menor vão entre estas linhas?** Com segmentos em vez de retas, confere-se também se o ponto mais próximo está dentro de cada um.

## Treine

**1.** Eixo $x$ e a reta $(0, t, 5)$.

> [!resposta] Ver a resposta
>
> $\vec{u} \times \vec{v} = (1, 0, 0) \times (0, 1, 0) = (0, 0, 1)$.
>
> $\overrightarrow{AB} = (0, 0, 5)$, e o escalar dá 5.
>
> $\frac{5}{1} = 5$: uma no chão, outra a 5 de altura.

**2.** $(t, t, 0)$ e $(1, 0, s)$.

> [!resposta] Ver a resposta
>
> $\vec{u} \times \vec{v} = (1, 1, 0) \times (0, 0, 1) = (1, -1, 0)$, de tamanho $\sqrt{2}$.
>
> $\overrightarrow{AB} = (1, 0, 0)$, e o escalar dá 1.
>
> $\frac{1}{\sqrt{2}} \approx 0,71$.

**3.** Duas arestas reversas de um cubo de lado 4.

> [!resposta] Ver a resposta
>
> Uma no chão, $(t, 0, 0)$; outra no teto, $(0, s, 4)$.
>
> $(1, 0, 0) \times (0, 1, 0) = (0, 0, 1)$ e $(0, 0, 4) \cdot (0, 0, 1) = 4$.
>
> **4**: a perpendicular comum é outra aresta.
