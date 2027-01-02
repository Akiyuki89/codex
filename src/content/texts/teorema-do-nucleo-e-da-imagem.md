> [!definicao]
>
> Para $T: V \to W$ linear, com $V$ de dimensão finita:

$$
\dim N(T) + \dim \text{Im}(T) = \dim V
$$

> [!analogia] As malas no aeroporto
>
> Embarcaram 8 malas. Chegaram 5 na esteira. Quantas se perderam? Três, e não é preciso procurar uma por uma. O número de malas que cabem no aeroporto de chegada **não entra** na conta. O teorema é o balanço das dimensões.

```figura
titulo: Do espaço para o plano, para a reta, para o ponto
plano: -3.6 4 -2.4 3.4
altura: igual
eixos: nenhum
passo: T esmaga nada: núcleo 0, imagem 3.
eixos3 neutro: 2.8 2.8 2.6
poligono3 verde: 0 0 0 1.6 0 0 1.6 1.6 0 0 1.6 0
poligono3 verde: 0 0 1.6 1.6 0 1.6 1.6 1.6 1.6 0 1.6 1.6
segmento3 verde: 0 0 0 0 0 1.6
segmento3 verde: 1.6 0 0 1.6 0 1.6
segmento3 verde: 1.6 1.6 0 1.6 1.6 1.6
segmento3 verde: 0 1.6 0 0 1.6 1.6
passo: Esmaga uma direção: núcleo 1, imagem 2.
eixos3 neutro: 2.8 2.8 2.6
poligono3 verde: 0 0 0 1.6 0 0 1.6 1.6 0 0 1.6 0
segmento3 erro: 0 0 0 0 0 1.6
passo: Esmaga duas: núcleo 2, imagem 1.
eixos3 neutro: 2.8 2.8 2.6
segmento3 verde: 0 0 0 0 1.6 0
segmento3 erro: 0 0 0 0 0 1.6
segmento3 erro: 0 0 0 1.6 0 0
passo: Esmaga tudo: núcleo 3, imagem 0.
eixos3 neutro: 2.8 2.8 2.6
ponto3 verde: 0 0 0
segmento3 erro: 0 0 0 0 0 1.6
segmento3 erro: 0 0 0 1.6 0 0
segmento3 erro: 0 0 0 0 1.6 0
```

## A ideia da prova

Pegue uma base do núcleo, digamos $\vec{n}_1, \vec{n}_2$, e **complete** até uma base de $V$, com $\vec{v}_1, \vec{v}_2, \vec{v}_3$. Os dois primeiros viram zero. Os três últimos vão para vetores que geram a imagem e são independentes: se uma mistura deles desse zero, ela estaria no núcleo, e já teria sido contada. Logo, $5 = 2 + 3$.

```conta
Por que os três últimos geram a imagem
\vec{v} = a\vec{n}_1 + b\vec{n}_2 + c\vec{v}_1 + d\vec{v}_2 + e\vec{v}_3 | um vetor qualquer, na base de $V$
T(\vec{n}_1) = \vec{0} \quad T(\vec{n}_2) = \vec{0} | os dois do núcleo somem
T(\vec{v}) = c\,T(\vec{v}_1) + d\,T(\vec{v}_2) + e\,T(\vec{v}_3) | toda saída é mistura destes três
```

```conta
Por que eles são independentes
c\,T(\vec{v}_1) + d\,T(\vec{v}_2) + e\,T(\vec{v}_3) = \vec{0} | suponha uma mistura que dá zero
T(c\vec{v}_1 + d\vec{v}_2 + e\vec{v}_3) = \vec{0} | junte tudo dentro de $T$
c\vec{v}_1 + d\vec{v}_2 + e\vec{v}_3 = a\vec{n}_1 + b\vec{n}_2 | está no núcleo, então é mistura da base dele
c = d = e = 0 | os cinco são independentes: só a receita zero serve
\dim \text{Im} = 3 \quad \dim N = 2 \quad 2 + 3 = 5 | três na imagem e dois no núcleo
```

Uma conta concreta, com $T(x, y, z) = (x + y + z, \; 2x + 2y + 2z)$:

```conta
Contar os dois lados
x + y + z = 0 | o núcleo: a segunda equação é o dobro da primeira
(-1, 1, 0) \quad (-1, 0, 1) | duas letras livres: $\dim N = 2$
T(x, y, z) = (x + y + z)(1, 2) | a saída é sempre múltiplo de $(1, 2)$: $\dim \text{Im} = 1$
2 + 1 = 3 | a dimensão da **entrada**
```

É o [teorema do posto](/conceitos/teorema-do-posto-e-da-nulidade), dito sem matriz.

## Usar

**$T: \mathbb{R}^6 \to \mathbb{R}^4$ alcança todo o $\mathbb{R}^4$. Qual é o núcleo?**

### 1. Imagem

$\dim = 4$

### 2. Subtraia

$6 - 4 = 2$

### 3. Resposta

Um **plano** inteiro vira zero

## O que é impossível

| De | Para | Impossível |
| --- | --- | --- |
| dimensão maior | menor | não perder nada |
| dimensão menor | maior | alcançar tudo |
| 3 | 2 | núcleo só com o zero |
| 2 | 3 | imagem igual ao espaço |

```conta
Por que 3 não cabe em 2
\dim \text{Im} \leq 2 | a imagem mora dentro da saída, que tem dimensão 2
\dim N = 3 - \dim \text{Im} | o teorema, com entrada 3
\dim N \geq 3 - 2 = 1 | tirando no máximo 2, sobra pelo menos 1
```

Do outro lado, $T: \mathbb{R}^2 \to \mathbb{R}^3$ tem $\dim \text{Im} = 2 - \dim N \leq 2$: nunca chega a 3.

> [!nao] A entrada é que manda
>
> A soma dá a dimensão de $V$, a **entrada**. Trocar por $W$ é o deslize clássico.

## Entre dimensões iguais, um vale o outro

Se $\dim V = \dim W = n$:

- núcleo só com o zero $\Rightarrow$ imagem de dimensão $n$: alcança tudo;
- alcança tudo $\Rightarrow$ núcleo de dimensão 0.

Prove um e ganhe o outro. É por isso que a lista da [matriz inversível](/conceitos/teorema-da-matriz-inversivel) tem tantas frases equivalentes.

## Um exemplo que mostra a força

**Existe polinômio de grau até 2 passando por três pontos dados, com $x$ diferentes?** Defina $T(p) = (p(x_1), p(x_2), p(x_3))$, de $P_2$ para $\mathbb{R}^3$. As dimensões são iguais: 3 e 3.

Núcleo: um polinômio de grau até 2 com **três raízes** só pode ser o zero. Logo, o núcleo é só o zero, e portanto $T$ **alcança tudo**. Sempre existe a parábola, e é única. Nenhuma conta foi feita.

```conta
Ver a promessa cumprida: $(0, 1)$, $(1, 3)$, $(2, 9)$
p(0) = a = 1 | em $p(x) = a + bx + cx^2$, ponha $x = 0$
p(1) = 1 + b + c = 3 | ponha $x = 1$: então $b + c = 2$
p(2) = 1 + 2b + 4c = 9 | ponha $x = 2$: então $2b + 4c = 8$
2b + 4c - 2(b + c) = 8 - 4 | tire o dobro da anterior: $2c = 4$
c = 2 \quad b = 2 - 2 = 0 | uma resposta, e nenhuma outra
p(x) = 1 + 2x^2 | confira: $p(1) = 3$ e $p(2) = 9$
```

> [!sim] O truque para levar
>
> Provar que algo **existe** costuma ser difícil. Provar que o núcleo é zero costuma ser fácil. Com dimensões iguais, o segundo garante o primeiro.

## Em funções, cuidado

Em dimensão **infinita** a troca falha. A derivada, em todos os polinômios, alcança tudo (todo polinômio tem primitiva) e mesmo assim perde as constantes.

Por exemplo, $x^2$ é alcançado, pois $\left(\frac{x^3}{3}\right)' = x^2$. Mas $\left(\frac{x^3}{3} + 5\right)' = x^2$ também: dois polinômios diferentes, a mesma derivada.

## Treine

**1.** $T: \mathbb{R}^5 \to \mathbb{R}^5$ com núcleo de dimensão 2. Dimensão da imagem?

> [!resposta] Ver a resposta
>
> $\dim N + \dim \text{Im} = 5$, a dimensão da entrada.
>
> $\dim \text{Im} = 5 - 2 = 3$.

**2.** $T: \mathbb{R}^2 \to \mathbb{R}^7$ pode ter imagem de dimensão 3?

> [!resposta] Ver a resposta
>
> $\dim \text{Im} = 2 - \dim N$, e o menor núcleo tem dimensão 0.
>
> No máximo, $2 - 0 = 2$. **Não** pode.

**3.** A derivada, de $P_4$ para $P_4$: núcleo e imagem?

> [!resposta] Ver a resposta
>
> $P_4$ tem dimensão 5: a base é $1, x, x^2, x^3, x^4$.
>
> Núcleo: as constantes, de dimensão 1.
>
> Imagem: dimensão $5 - 1 = 4$. É $P_3$, gerado pelas derivadas $1, 2x, 3x^2, 4x^3$.
