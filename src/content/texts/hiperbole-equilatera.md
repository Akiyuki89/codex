> [!definicao]
>
> Uma hipérbole é **equilátera** quando as [assíntotas](/conceitos/assintotas-da-hiperbole) são **perpendiculares**, o que acontece com $a = b$:

$$
x^2 - y^2 = a^2
$$

Girada de 45°, com as assíntotas nos eixos, ela é $xy = k$.

> [!analogia] A pizza dividida
>
> 12 fatias. Com 2 pessoas, 6 para cada. Com 3, 4. Com 12, 1. Pessoas vezes fatias dá sempre **12**. Chame gente demais e cada um ganha quase nada, mas nunca zero. Pouca gente, e a parte de cada um dispara. O gráfico disso é uma hipérbole.

```figura
titulo: O retângulo muda, a área não
plano: -1 9 -1 9
altura: igual
controle: p 1 8 2 0.5
leitura: {p} × {8/p} = 8
curva verde: 8/x 0.7 9
poligono lilas: 0 0 p 0 p 8/p 0 8/p
ponto ambar: p 8/p
```

## As duas caras

| Equação | Assíntotas | Vértices |
| --- | --- | --- |
| $x^2 - y^2 = a^2$ | $y = \pm x$ | $(\pm a, 0)$ |
| $xy = k$ | os eixos | $\pm(\sqrt{k}, \sqrt{k})$ |

A ligação entre as duas é $a^2 = 2k$.

Ela sai da [rotação](/conceitos/rotacao-de-eixos) de 45°:

```conta
De $xy = k$ para $u^2 - v^2 = a^2$
x = \frac{u - v}{\sqrt{2}} \qquad y = \frac{u + v}{\sqrt{2}} | os eixos novos, $u$ e $v$, estão inclinados 45°
xy = \frac{(u - v)(u + v)}{2} | multiplique; $\sqrt{2} \cdot \sqrt{2} = 2$
xy = \frac{u^2 - v^2}{2} | produto da diferença pela soma
\frac{u^2 - v^2}{2} = k | a curva é $xy = k$
u^2 - v^2 = 2k | multiplique por 2: compare com $x^2 - y^2 = a^2$
a^2 = 2k | os números da direita têm de ser iguais
```

E por que $a = b$ deixa as assíntotas perpendiculares? As inclinações são $\frac{b}{a}$ e $-\frac{b}{a}$, e o produto delas é $-\frac{b^2}{a^2}$. Ele vale $-1$ quando $a^2 = b^2$.

## Passo a passo

**Vértices e focos de $xy = 8$.**

### 1. Vértices

na reta $y = x$: $x^2 = 8$, em $(2\sqrt{2}, 2\sqrt{2})$

### 2. a

distância à origem: $a = 4$

### 3. c

$c = a\sqrt{2} = 4\sqrt{2}$

### 4. Focos

na mesma reta: $(4, 4)$ e $(-4, -4)$

A diferença das distâncias aos focos dá $2a = 8$ em qualquer ponto ✓. A [excentricidade](/conceitos/excentricidade) é sempre $\sqrt{2}$: todas as equiláteras têm a **mesma forma**, só mudam de tamanho, como os círculos.

## Uma tangente curiosa

A reta tangente a $xy = k$ em $(p, \frac{k}{p})$ corta os eixos em $2p$ e em $\frac{2k}{p}$.

```conta
Achar os dois cortes
y = \frac{k}{x} \;\Rightarrow\; y' = -\frac{k}{x^2} | a derivada dá a inclinação
y - \frac{k}{p} = -\frac{k}{p^2}(x - p) | a tangente em $x = p$
y = 0: \quad -\frac{k}{p} = -\frac{k}{p^2}(x - p) | no eixo $x$
p = x - p \;\Rightarrow\; x = 2p | multiplique por $-\frac{p^2}{k}$ e some $p$
x = 0: \quad y = \frac{k}{p} + \frac{k}{p} = \frac{2k}{p} | no eixo $y$: $-\frac{k}{p^2} \cdot (-p) = \frac{k}{p}$
```

Com $xy = 12$ em $(2, 6)$: os cortes são $4$ e $12$. O meio entre $(4, 0)$ e $(0, 12)$ é $(2, 6)$, o ponto de contato. A área é $\frac{4 \cdot 12}{2} = 24 = 2 \cdot 12$.

- O ponto de contato é o **meio** do pedaço entre os eixos.
- O triângulo que ela forma com os eixos tem área $\frac{1}{2} \cdot 2p \cdot \frac{2k}{p} = 2k$: **sempre a mesma**.

```figura
titulo: A tangente corta sempre a mesma área
plano: -1 9 -1 9
altura: igual
controle: p 1 4 2 0.25
leitura: triângulo: {2*p} × {8/p} ÷ 2 = 8
curva verde: 4/x 0.4 9
poligono ambar: 0 0 2*p 0 0 8/p
ponto lilas: p 4/p
```

## k negativo, e as deslocadas

$xy = -6$ fica no segundo e no quarto quadrantes. E $y = \frac{ax + b}{cx + d}$ é sempre uma equilátera fora do lugar. Por exemplo, $y = \frac{2x + 1}{x - 1}$:

```conta
Descobrir o centro da curva
\frac{2x + 1}{x - 1} = \frac{2(x - 1) + 3}{x - 1} | escreva $2x + 1$ como $2x - 2 + 3$
= 2 + \frac{3}{x - 1} | separe as duas frações: na primeira, $x - 1$ cancela
y - 2 = \frac{3}{x - 1} | passe o 2
(x - 1)(y - 2) = 3 | multiplique: é $XY = 3$, com o centro em $(1, 2)$
```

As assíntotas são $x = 1$ e $y = 2$.

> [!nao] Inverso não é “diminui”
>
> $y = 10 - x$ também diminui quando $x$ cresce, e é uma **reta**. Inversamente proporcional exige **produto** constante. Teste: dobrou um, o outro caiu exatamente à metade?

## Onde ela aparece

- Velocidade e tempo em uma mesma viagem.
- Pressão e volume de um gás a temperatura fixa (lei de Boyle).
- Largura e altura de retângulos de mesma área.
- Custo fixo dividido por unidades produzidas.

> [!sim] A área debaixo dela é o logaritmo
>
> De $1$ a $b$, a área sob $y = \frac{1}{x}$ é $\ln b$. Foi olhando para essa hipérbole que se percebeu, no século 17, o que hoje é o [logaritmo natural](/conceitos/funcao-logaritmica).

## Treine

**1.** Vértices de $xy = 25$.

> [!resposta] Ver a resposta
>
> Os vértices estão na reta $y = x$: $x \cdot x = 25$.
>
> $x = \pm 5$.
>
> **$(5, 5)$ e $(-5, -5)$**.

**2.** $x^2 - y^2 = 18$ girada vira $xy = $ quanto?

> [!resposta] Ver a resposta
>
> $a^2 = 18$, e a ligação é $a^2 = 2k$.
>
> $k = \frac{18}{2} = 9$.
>
> $xy = $ **9**.

**3.** 6 pedreiros levam 10 dias. E 4?

> [!resposta] Ver a resposta
>
> Pedreiros vezes dias é constante: $6 \cdot 10 = 60$.
>
> $4 \cdot d = 60$, então $d = \frac{60}{4}$.
>
> **15 dias.**
