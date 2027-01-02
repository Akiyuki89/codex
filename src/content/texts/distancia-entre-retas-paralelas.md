> [!definicao]
>
> A **distância entre duas retas paralelas** $ax + by + c_1 = 0$ e $ax + by + c_2 = 0$ é

$$
d = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}}
$$

> [!analogia] A largura da rua
>
> Ninguém mede a rua atravessando na diagonal. Você vai **reto**, de uma calçada à outra. E tanto faz em que altura da rua você mede: como as calçadas são paralelas, a trena dá sempre o mesmo.

```figura
titulo: Em qualquer lugar, a mesma largura
plano: -2 7 -2 5.4
altura: igual
controle: p -1 4 1 0.25
leitura: distância = 2, onde quer que você meça
curva verde: 4-0.75*x
curva verde: 1.5-0.75*x
segmento lilas: p 1.5-0.75*p p+1.2 1.5-0.75*p+1.6
ponto ambar: p 1.5-0.75*p
ponto ambar: p+1.2 1.5-0.75*p+1.6
```

## Passo a passo

**$3x + 4y = 16$ e $6x + 8y = 12$.**

### 1. Iguale os coeficientes

a segunda dividida por 2: $3x + 4y = 6$

### 2. Diferença

$|16 - 6| = 10$

### 3. Divida

$d = \frac{10}{\sqrt{9 + 16}} = 2$

> [!nao] Iguale antes
>
> Usar $16 - 12$ direto dá $\frac{4}{5}$, errado. Os números $a$ e $b$ têm de ser os **mesmos** nas duas. É o erro de quase todo mundo.

## Sem decorar

Escolha um ponto fácil de uma e use a [distância de ponto a reta](/conceitos/distancia-de-ponto-a-reta).

```conta
Com um ponto de verdade
y = 0: \quad 3x = 6 \;\Rightarrow\; x = 2 | um ponto de $3x + 4y = 6$ é $(2, 0)$
d = \frac{|3 \cdot 2 + 4 \cdot 0 - 16|}{\sqrt{9 + 16}} | distância dele até $3x + 4y - 16 = 0$
d = \frac{|6 - 16|}{5} = \frac{10}{5} = 2 | a mesma resposta
```

A fórmula é essa conta, feita uma vez com letras:

```conta
De onde vem $|c_1 - c_2|$
ax_0 + by_0 + c_1 = 0 | $(x_0, y_0)$ é um ponto qualquer da primeira reta
ax_0 + by_0 = -c_1 | guarde esse valor
d = \frac{|ax_0 + by_0 + c_2|}{\sqrt{a^2 + b^2}} | distância dele até a segunda reta
d = \frac{|-c_1 + c_2|}{\sqrt{a^2 + b^2}} | troque pelo valor guardado: o ponto sumiu da conta
d = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}} | trocar a ordem só muda o sinal, e o módulo não liga para ele
```

## Com y = mx + n

$$
d = \frac{|n_1 - n_2|}{\sqrt{1 + m^2}}
$$

```conta
Da fórmula geral para esta
y = mx + n \;\Rightarrow\; mx - y + n = 0 | passe tudo para um lado
a = m \qquad b = -1 \qquad c = n | leia os coeficientes
\sqrt{a^2 + b^2} = \sqrt{m^2 + (-1)^2} = \sqrt{m^2 + 1} | o que vai embaixo
d = \frac{|n_1 - n_2|}{\sqrt{1 + m^2}} | em cima, a diferença dos $c$ é a diferença dos $n$
```

Entre $y = 2x + 7$ e $y = 2x - 3$: $\frac{|7 - (-3)|}{\sqrt{1 + 4}} = \frac{10}{\sqrt{5}} \approx 4,47$.

> [!nao] A diferença dos n não é a distância
>
> $n_1 - n_2$ é quanto uma está acima da outra, medido na **vertical**. Se as retas são inclinadas, a perpendicular é mais curta. Em $m = 1$, retas separadas por 1 na vertical estão a $0,71$.

## Construir a faixa

**Paralelas a $3x + 4y = 6$, à distância 3.**

```conta
Uma de cada lado
3x + 4y = k | toda paralela tem esta cara
\frac{|k - 6|}{5} = 3 | a distância entre $k$ e 6 tem de ser 3
|k - 6| = 15 | multiplique por 5
k = 21 \quad\text{ou}\quad k = -9 | $6 + 15$ e $6 - 15$
```

**A do meio** entre duas paralelas é a média dos termos sozinhos. Entre 16 e 6, é $\frac{16 + 6}{2} = 11$: a reta $3x + 4y = 11$. Ela fica a $\frac{5}{5} = 1$ de cada uma.

> [!sim] A faixa que separa
>
> Um classificador famoso, o SVM, procura a **faixa mais larga** que separa duas nuvens de pontos. As bordas são $\vec{w} \cdot \vec{x} = 1$ e $\vec{w} \cdot \vec{x} = -1$, e a largura, por esta fórmula, é $\frac{2}{|\vec{w}|}$. Alargar a faixa é diminuir $\vec{w}$.

A conta da largura: as bordas são $\vec{w} \cdot \vec{x} - 1 = 0$ e $\vec{w} \cdot \vec{x} + 1 = 0$. A diferença dos termos sozinhos é $|-1 - 1| = 2$, e o que vai embaixo é o tamanho de $\vec{w}$.

## Treine

**1.** Distância entre $y = 5$ e $y = -2$.

> [!resposta] Ver a resposta
>
> As duas são deitadas: $m = 0$.
>
> $$
> d = \frac{|5 - (-2)|}{\sqrt{1 + 0}} = 7
> $$
>
> **7**.

**2.** Entre $x - y = 0$ e $x - y = 4$.

> [!resposta] Ver a resposta
>
> $a = 1$, $b = -1$: embaixo vai $\sqrt{1 + 1} = \sqrt{2}$.
>
> $$
> d = \frac{|0 - 4|}{\sqrt{2}} = \frac{4}{\sqrt{2}} = \frac{4\sqrt{2}}{2}
> $$
>
> **$2\sqrt{2}$**, perto de 2,83.

**3.** Área de um quadrado com dois lados em $5x + 12y = 0$ e $5x + 12y = 39$.

> [!resposta] Ver a resposta
>
> O lado do quadrado é a distância: $\frac{|0 - 39|}{\sqrt{25 + 144}} = \frac{39}{13} = 3$.
>
> A área é $3^2$ = **9**.
