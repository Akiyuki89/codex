> [!definicao]
>
> A **projeção** de $P$ em um plano (ou reta) é o ponto $F$ dele mais **perto** de $P$. O segmento $PF$ é perpendicular.

> [!analogia] A maçã que cai
>
> Solte a maçã. Ela cai reto e bate no chão em um ponto: é a projeção dela no chão. Nenhum outro ponto do chão está mais perto da maçã que aquele. Se o “chão” for inclinado, imagine que a gravidade também inclina: a maçã sempre cai **perpendicular** a ele.

Por que o segmento perpendicular é o mais curto? Por Pitágoras. Pegue qualquer outro ponto $Q$ do plano:

```conta
Nenhum outro ponto ganha
PQ^2 = PF^2 + FQ^2 | ângulo reto em $F$: $PF$ em pé, $FQ$ deitado
FQ^2 > 0 | $Q$ é outro ponto, então há distância
PQ^2 > PF^2 | $PQ$ é hipotenusa, sempre maior
```

```figura
titulo: Mova o ponto, a sombra acompanha
plano: -3.6 3.6 -2 3.8
altura: igual
eixos: nenhum
vista: 35 25
controle: a -1.5 1.5 0.8 0.25
controle: h 0.5 3 2 0.25
leitura: altura {h}: é a distância ao plano
superficie3 neutro: u v 0 -2 2 -2 2
tracejado3 lilas: a 0.6 0 a 0.6 h
ponto3 ambar: a 0.6 h
ponto3 verde: a 0.6 0
```

## No plano

$$
F = P - \frac{\vec{n} \cdot P - d}{|\vec{n}|^2}\,\vec{n} \qquad \text{para o plano } \vec{n} \cdot X = d
$$

```conta
De onde vem a fórmula do plano
F = P - t\,\vec{n} | desça pela normal um tanto $t$, ainda desconhecido
\vec{n} \cdot (P - t\,\vec{n}) = d | $F$ está no plano
\vec{n} \cdot P - t\,|\vec{n}|^2 = d | distribua: $\vec{n} \cdot \vec{n} = |\vec{n}|^2$
t = \frac{\vec{n} \cdot P - d}{|\vec{n}|^2} | isole o $t$ e ponha de volta
```

**$P(3, 4, 5)$ em $x + 2y + 2z = 3$.**

### 1. Quanto passa

$3 + 8 + 10 - 3 = 18$

### 2. Divida por |n|²

$\frac{18}{9} = 2$

### 3. Volte 2 normais

$F = (3, 4, 5) - 2(1, 2, 2) = (1, 0, 1)$

### 4. Confira

$1 + 0 + 2 = 3$ ✓

A distância é $|2(1, 2, 2)| = 6$.

```conta
Conferir com a fórmula da distância
\frac{|3 + 8 + 10 - 3|}{\sqrt{1 + 4 + 4}} | ponto no plano, sem sinal, sobre o tamanho do normal
= \frac{18}{3} = 6 | a mesma distância
```

## Na reta

$$
F = A + \frac{\overrightarrow{AP} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}\,\vec{v}
$$

```conta
De onde vem a fórmula da reta
F = A + t\,\vec{v} | $F$ está na reta
\overrightarrow{FP} = \overrightarrow{AP} - t\,\vec{v} | o que falta até $P$
(\overrightarrow{AP} - t\,\vec{v}) \cdot \vec{v} = 0 | é perpendicular à reta
\overrightarrow{AP} \cdot \vec{v} = t\,(\vec{v} \cdot \vec{v}) | distribua e passe
t = \frac{\overrightarrow{AP} \cdot \vec{v}}{\vec{v} \cdot \vec{v}} | divida: é a fração do passo 2
```

**$P(3, 4, 5)$ na reta por $A(1, 0, 0)$ com $\vec{v} = (1, 1, 1)$.**

### 1. De A até P

$(2, 4, 5)$

### 2. A fração

$\frac{11}{3}$

### 3. O ponto

$F = \left(\frac{14}{3}, \frac{11}{3}, \frac{11}{3}\right)$

### 4. Confira

$\overrightarrow{FP} \cdot \vec{v} = -\frac{5}{3} + \frac{1}{3} + \frac{4}{3} = 0$ ✓

```conta
As contas do exemplo
\overrightarrow{AP} = (3 - 1,\; 4 - 0,\; 5 - 0) = (2, 4, 5) | $P - A$
\overrightarrow{AP} \cdot \vec{v} = 2 + 4 + 5 = 11 | com $\vec{v} = (1, 1, 1)$
\vec{v} \cdot \vec{v} = 3 | o tamanho ao quadrado
F = (1, 0, 0) + \tfrac{11}{3}(1, 1, 1) | ponha na fórmula
F = \left(\tfrac{14}{3}, \tfrac{11}{3}, \tfrac{11}{3}\right) | $1 = \frac{3}{3}$
\overrightarrow{FP} = \left(-\tfrac{5}{3}, \tfrac{1}{3}, \tfrac{4}{3}\right) | o que falta: tamanho $\frac{\sqrt{42}}{3} \approx 2,16$
```

> [!nao] Não é tirar uma coordenada
>
> Projetar no plano $xy$ é zerar o $z$, sim. Mas só porque aquele plano está deitado. Em um plano inclinado, zerar coordenada dá um ponto que nem está nele.

## Projetar uma reta no plano

Projete **dois** pontos dela e ligue. Se a reta é perpendicular ao plano, os dois caem no mesmo lugar: a sombra de um poste ao meio-dia é um ponto.

Também dá para projetar só a direção: $\vec{v} - \frac{\vec{v} \cdot \vec{n}}{|\vec{n}|^2}\vec{n}$.

## A sombra inclinada

O sol não vem na perpendicular. A sombra de $P$ na direção $\vec{s}$ é onde a reta $P + t\vec{s}$ fura o plano:

$$
t = \frac{d - \vec{n} \cdot P}{\vec{n} \cdot \vec{s}}
$$

```conta
Sombra de $(1, 2, 6)$ no chão, com sol na direção $(1, 0, -2)$
(1 + t,\; 2,\; 6 - 2t) | siga o raio de sol a partir do ponto
6 - 2t = 0 \;\Rightarrow\; t = 3 | chão é $z = 0$
(4, 2, 0) | a sombra
t = \frac{0 - 6}{-2} = 3 | pela fórmula, com $\vec{n} = (0, 0, 1)$: igual
```

É a [interseção de reta e plano](/conceitos/reta-e-plano). A projeção a prumo é o caso $\vec{s} = \vec{n}$.

> [!sim] Andar encostado na parede
>
> No jogo, você empurra o personagem contra a parede na diagonal, e ele **desliza**. O programa tira do movimento a parte na direção do normal e deixa o resto: é a projeção no plano da parede, sessenta vezes por segundo.

```conta
Deslizar na parede
\vec{v} = (3, 2, 0) | o movimento pedido
\hat{n} = (1, 0, 0) | o normal da parede
\vec{v} \cdot \hat{n} = 3 | quanto ele empurra a parede
(3, 2, 0) - 3(1, 0, 0) = (0, 2, 0) | tire essa parte: sobra o deslize
```

## Treine

**1.** Projeção de $(4, 5, 6)$ no plano $z = 0$.

> [!resposta] Ver a resposta
>
> $\vec{n} = (0, 0, 1)$ e $d = 0$: passa $6$.
>
> $(4, 5, 6) - 6(0, 0, 1) = (4, 5, 0)$.

**2.** No eixo $x$?

> [!resposta] Ver a resposta
>
> $A$ é a origem e $\vec{v} = (1, 0, 0)$: $t = \frac{4}{1} = 4$.
>
> $F = 4(1, 0, 0) = (4, 0, 0)$.

**3.** Projeção da origem em $x + y + z = 6$.

> [!resposta] Ver a resposta
>
> $t = \frac{0 - 6}{3} = -2$.
>
> $F = (0, 0, 0) + 2(1, 1, 1) = (2, 2, 2)$.
>
> Confira: $2 + 2 + 2 = 6$.
