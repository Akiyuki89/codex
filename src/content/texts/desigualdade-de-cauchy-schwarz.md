> [!definicao]
>
> Para quaisquer vetores $\vec{u}$ e $\vec{v}$:

$$
|\vec{u} \cdot \vec{v}| \leq \lVert \vec{u} \rVert \lVert \vec{v} \rVert \qquad\text{(Cauchy-Schwarz)}
$$

$$
\lVert \vec{u} + \vec{v} \rVert \leq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert \qquad\text{(triangular)}
$$

> [!analogia] O atalho e a sombra
>
> Ir direto nunca é mais longo que passar na padaria antes. Só **empata** se a padaria estiver no caminho. Essa é a triangular. A outra: com o sol a pino, a sombra de uma vara nunca é maior que a vara. Só empata se a vara estiver **deitada**. Você já sabia os dois teoremas; faltava o nome.

```figura
titulo: Os dois lados e o atalho
plano: -2.6 7.6 -1.8 4
altura: igual
controle: g 0 180 70 1
leitura: caminho 4 + 3 = 7   atalho = {raiz(25+24*cos(g*pi/180))}
seta verde: 0 0 4 0 | 4 @ 3 -0.6
seta lilas: 4 0 4+3*cos(g*pi/180) 3*sen(g*pi/180) | 3 @ 4.5+1.5*cos(g*pi/180) 0.5+1.5*sen(g*pi/180)
seta ambar: 0 0 4+3*cos(g*pi/180) 3*sen(g*pi/180)
```

Com 0°, o atalho mede 7: empate. Com 180°, mede 1. No meio, sempre menos que 7.

## Conferir com números

**$\vec{u} = (3, 4)$ e $\vec{v} = (5, 12)$.**

### 1. Produto escalar

$15 + 48 = 63$

### 2. Produto dos tamanhos

$5 \cdot 13 = 65$

### 3. Compare

$63 \leq 65$

### 4. A soma mede

$\lVert (8, 16) \rVert \approx 17,9 \leq 18$

Bem perto do empate, porque as duas setas quase apontam para o mesmo lado.

## Por que Cauchy-Schwarz é verdade

Pela fórmula do ângulo, $\vec{u} \cdot \vec{v} = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \cos\theta$. O cosseno nunca passa de 1. Pronto.

Mas há uma prova que não usa desenho nenhum. Ela parte de algo que ninguém discute, um quadrado nunca é negativo:

$$
(ad - bc)^2 \geq 0
$$

Abra os dois lados que queremos comparar:

```conta
O produto dos tamanhos menos o escalar
(a^2 + b^2)(c^2 + d^2) = a^2c^2 + a^2d^2 + b^2c^2 + b^2d^2 | cada um vezes cada um
(ac + bd)^2 = a^2c^2 + 2abcd + b^2d^2 | o quadrado de uma soma
\text{diferença} = a^2d^2 + b^2c^2 - 2abcd | subtraia: $a^2c^2$ e $b^2d^2$ se cancelam
\text{diferença} = (ad - bc)^2 \ge 0 | é um quadrado perfeito, e quadrado nunca é negativo
(ac + bd)^2 \le (a^2 + b^2)(c^2 + d^2) | diferença nunca negativa: o primeiro é menor ou igual ao segundo
```

```conta
Tirar a raiz
(\vec{u}\cdot\vec{v})^2 \le \lVert\vec{u}\rVert^2\,\lVert\vec{v}\rVert^2 | a mesma linha, escrita com vetores
|\vec{u}\cdot\vec{v}| \le \lVert\vec{u}\rVert\,\lVert\vec{v}\rVert | a raiz de um quadrado é o número sem sinal
```

Com $(3, 4)$ e $(5, 12)$: $63^2 = 3969$ e $65^2 = 4225$. A diferença é $256$, que é $(3 \cdot 12 - 4 \cdot 5)^2 = 16^2$. Confere.

O empate acontece quando $ad - bc = 0$: vetores [paralelos](/conceitos/vetores-paralelos-e-perpendiculares).

## A triangular vem dela

Eleve ao quadrado e troque o termo do meio por algo maior:

```conta
De Cauchy-Schwarz para a triangular
\lVert\vec{u}+\vec{v}\rVert^2 = \lVert\vec{u}\rVert^2 + 2\,\vec{u}\cdot\vec{v} + \lVert\vec{v}\rVert^2 | o quadrado da soma
\le \lVert\vec{u}\rVert^2 + 2\,\lVert\vec{u}\rVert\lVert\vec{v}\rVert + \lVert\vec{v}\rVert^2 | por Cauchy-Schwarz, $\vec{u}\cdot\vec{v}$ não passa do produto dos tamanhos
= \left(\lVert\vec{u}\rVert + \lVert\vec{v}\rVert\right)^2 | é o quadrado de uma soma de dois números
\lVert\vec{u}+\vec{v}\rVert \le \lVert\vec{u}\rVert + \lVert\vec{v}\rVert | tire a raiz: os dois lados são positivos
```

Com os números de cima: $\lVert(8, 16)\rVert^2 = 64 + 256 = 320$, e $(5 + 13)^2 = 324$. Como $320 \leq 324$, a raiz também obedece. Uma desigualdade é filha da outra.

> [!atencao] O outro limite
>
> A soma também não pode ser pequena demais. Com tamanhos 7 e 3, ela mede no mínimo $7 - 3 = 4$ e no máximo $10$. Nenhum ângulo escapa desse intervalo.

## Usar

**Existe triângulo de lados 2, 3 e 6?** O caminho por dois lados seria $2 + 3 = 5$, menor que o atalho de 6. **Impossível.** Os dois pedaços não se alcançam.

**Qual é o maior valor de $3x + 4y$ em cima do círculo $x^2 + y^2 = 1$?**

```conta
Um máximo por produto escalar
3x + 4y = (3, 4) \cdot (x, y) | a expressão é um produto escalar disfarçado
\le \lVert(3, 4)\rVert \cdot \lVert(x, y)\rVert | Cauchy-Schwarz
= 5 \cdot 1 = 5 | $\sqrt{9+16} = 5$, e no círculo o tamanho de $(x, y)$ é 1
(x, y) = \frac{(3, 4)}{5} = (0,6;\; 0,8) | o empate pede mesma direção: o unitário de $(3, 4)$
3 \cdot 0,6 + 4 \cdot 0,8 = 1,8 + 3,2 = 5 | confira: o máximo **é atingido**
```

Um problema de máximo resolvido **sem derivada**.

> [!nao] É menor ou igual, não menor
>
> Quem escreve $<$ esquece o empate. E no empate mora a informação: ele diz que as setas estão alinhadas.

## Indo mais fundo

A fórmula do ângulo só faz sentido se a fração ficar entre $-1$ e $1$. Quem garante? **Cauchy-Schwarz.** No plano parece luxo, porque dá para medir com transferidor. Mas com listas de mil números não há transferidor, e o ângulo é **definido** por essa fração. Sem a desigualdade, o arco cosseno não existiria. A prova com quadrados é a que sobrevive a qualquer quantidade de dimensões, e é por isso que ela vale mais que o desenho.

## Treine

**1.** $\lVert \vec{u} \rVert = 4$ e $\lVert \vec{v} \rVert = 6$. Pode $\vec{u} \cdot \vec{v} = 30$?

> [!resposta] Ver a resposta
>
> O produto escalar não passa do produto dos tamanhos: $4 \cdot 6 = 24$.
>
> $30 > 24$: **não** pode.

**2.** Entre que valores fica $\lVert \vec{u} + \vec{v} \rVert$, nesse caso?

> [!resposta] Ver a resposta
>
> O máximo é com as setas no mesmo sentido: $4 + 6 = 10$.
>
> O mínimo é com elas opostas: $6 - 4 = 2$.
>
> Fica entre **2 e 10**.

**3.** Qual é o maior valor de $5x + 12y$ no círculo de raio 2?

> [!resposta] Ver a resposta
>
> $5x + 12y = (5, 12) \cdot (x, y)$.
>
> $\lVert(5, 12)\rVert = \sqrt{25 + 144} = 13$, e no círculo $\lVert(x, y)\rVert = 2$.
>
> O máximo é $13 \cdot 2$ = **26**.
