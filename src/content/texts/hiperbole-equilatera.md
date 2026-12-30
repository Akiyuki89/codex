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

Faça $x = \frac{u - v}{\sqrt{2}}$, $y = \frac{u + v}{\sqrt{2}}$, a [rotação](/conceitos/rotacao-de-eixos) de 45°. Então $xy = \frac{u^2 - v^2}{2}$, e $xy = k$ vira $u^2 - v^2 = 2k$ ✓.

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

$xy = -6$ fica no segundo e no quarto quadrantes. E $y = \frac{ax + b}{cx + d}$ é sempre uma equilátera fora do lugar. $y = \frac{2x + 1}{x - 1}$ é $2 + \frac{3}{x - 1}$: assíntotas $x = 1$ e $y = 2$.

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
> $(5, 5)$ e $(-5, -5)$.

**2.** $x^2 - y^2 = 18$ girada vira $xy = $ quanto?

> [!resposta] Ver a resposta
>
> $9$.

**3.** 6 pedreiros levam 10 dias. E 4?

> [!resposta] Ver a resposta
>
> $60 = 4 \cdot 15$: **15** dias.
