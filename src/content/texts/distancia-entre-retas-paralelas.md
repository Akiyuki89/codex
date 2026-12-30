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

Escolha um ponto fácil de uma e use a [distância de ponto a reta](/conceitos/distancia-de-ponto-a-reta). De $3x + 4y = 6$, o ponto $(2, 0)$. Até a outra: $\frac{|6 - 16|}{5} = 2$ ✓. A fórmula é só isso feito uma vez para sempre.

## Com y = mx + n

$$
d = \frac{|n_1 - n_2|}{\sqrt{1 + m^2}}
$$

> [!nao] A diferença dos n não é a distância
>
> $n_1 - n_2$ é quanto uma está acima da outra, medido na **vertical**. Se as retas são inclinadas, a perpendicular é mais curta. Em $m = 1$, retas separadas por 1 na vertical estão a $0,71$.

## Construir a faixa

**Paralelas a $3x + 4y = 6$, à distância 3.** $\frac{|k - 6|}{5} = 3$, então $k = 21$ ou $k = -9$. Uma de cada lado.

**A do meio** entre duas paralelas é a média dos $c$: entre 16 e 6, $3x + 4y = 11$.

> [!sim] A faixa que separa
>
> Um classificador famoso, o SVM, procura a **faixa mais larga** que separa duas nuvens de pontos. As bordas são $\vec{w} \cdot \vec{x} = 1$ e $\vec{w} \cdot \vec{x} = -1$, e a largura, por esta fórmula, é $\frac{2}{|\vec{w}|}$. Alargar a faixa é diminuir $\vec{w}$.

## Treine

**1.** Distância entre $y = 5$ e $y = -2$.

> [!resposta] Ver a resposta
>
> $7$.

**2.** Entre $x - y = 0$ e $x - y = 4$.

> [!resposta] Ver a resposta
>
> $\frac{4}{\sqrt{2}} = 2\sqrt{2}$.

**3.** Área de um quadrado com dois lados em $5x + 12y = 0$ e $5x + 12y = 39$.

> [!resposta] Ver a resposta
>
> Lado $\frac{39}{13} = 3$: área $9$.
