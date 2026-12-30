> [!definicao]
>
> Ao trocar $(x, y)$ por $(u, v)$, a área muda de escala. O fator é o **jacobiano**, em módulo:

$$
dx\, dy = \left\lvert \ambar{J} \right\rvert du\, dv \qquad\qquad J = \frac{\partial x}{\partial u}\frac{\partial y}{\partial v} - \frac{\partial x}{\partial v}\frac{\partial y}{\partial u}
$$

> [!analogia] A estampa na camiseta
>
> Uma estampa quadrada em uma camiseta. Vista a camiseta: a estampa **estica**, mais na barriga e menos no ombro. A mesma quantidade de tinta agora cobre uma área maior. Para saber quanta área cada quadradinho passou a cobrir, é preciso o fator de esticamento **naquele lugar**. É o jacobiano.

```figura
titulo: Um quadradinho vira um paralelogramo
plano: -0.6 6.6 -0.6 4.6
altura: igual
marcas: 1 1
passo: No mundo (u, v): um quadrado de área 1.
retangulo verde: 0 0 1 1 | área 1
passo: Troca: x = 2u + v e y = u + 3v. O quadrado se deforma.
retangulo neutro: 0 0 1 1
poligono lilas: 0 0 2 1 3 4 1 3 | área 5
seta ambar: 0 0 2 1
seta ambar: 0 0 1 3
passo: J = 2·3 − 1·1 = 5. Toda área fica cinco vezes maior.
poligono lilas: 0 0 2 1 3 4 1 3 | área 5
retangulo neutro: 0 0 1 1
texto ambar: 4.9 3 | × 5
```

## Calcular

Monte a tabela das parciais e faça “diagonal menos diagonal”, o **determinante**:

$$
J = \begin{vmatrix} x_u & x_v \\ y_u & y_v \end{vmatrix} = x_u y_v - x_v y_u
$$

**Polares:** $x = r\cos\theta$, $y = r\operatorname{sen}\theta$.

### 1. Parciais em r

$\cos\theta$ e $\operatorname{sen}\theta$

### 2. Parciais em θ

$-r\operatorname{sen}\theta$ e $r\cos\theta$

### 3. Determinante

$\cos\theta \cdot r\cos\theta + r\operatorname{sen}\theta \cdot \operatorname{sen}\theta$

### 4. Resultado

$r(\cos^2\theta + \operatorname{sen}^2\theta) = r$

O $r$ das [polares](/conceitos/integrais-duplas-em-coordenadas-polares), agora sem desenho nenhum.

## A fórmula

$$
\iint_R f(x, y)\, dx\, dy = \iint_S f\big(x(u, v),\, y(u, v)\big)\, \lvert J \rvert\, du\, dv
$$

Três trocas: a **função**, a **região** e o **elemento de área**. Em uma variável, é a [substituição](/conceitos/integracao-por-substituicao), e o jacobiano é o $\frac{dx}{du}$.

## Endireitar uma região

**$\iint_R (x + y)\, dA$, no losango de lados $x + y = 0$, $x + y = 2$, $x - y = 0$, $x - y = 2$.**

Os lados já dizem a troca: $u = x + y$ e $v = x - y$.

```figura
titulo: O losango vira um quadrado
plano: -0.7 5.8 -1.5 2.6
altura: igual
eixos: nenhum
passo: Em (x, y): um losango. Limites chatos.
poligono lilas: 0 0 1 -1 2 0 1 1 | losango
passo: Em (u, v): um quadrado, de 0 a 2.
poligono neutro: 0 0 1 -1 2 0 1 1
seta ambar: 2.2 0.2 3.1 0.2
retangulo verde: 3.4 -0.9 2 2 | quadrado
```

- Isole: $x = \frac{u + v}{2}$, $y = \frac{u - v}{2}$.
- $J = \frac{1}{2} \cdot \left(-\frac{1}{2}\right) - \frac{1}{2} \cdot \frac{1}{2} = -\frac{1}{2}$. Módulo: $\frac{1}{2}$.

$$
\int_0^2\int_0^2 u \cdot \frac{1}{2}\, du\, dv = \frac{1}{2} \cdot 2 \cdot 2 = 2
$$

> [!sim] Atalho do inverso
>
> Em vez de isolar $x$ e $y$, calcule o jacobiano ao contrário, de $u$ e $v$: $1 \cdot (-1) - 1 \cdot 1 = -2$. O que você quer é o **inverso** dele: $\left\lvert \frac{1}{-2} \right\rvert = \frac{1}{2}$.

> [!nao] Esquecer o módulo
>
> Área não é negativa. O sinal de menos só diz que a troca virou a figura no **espelho**.

> [!nao] Usar o jacobiano de cabeça para baixo
>
> Teste com um caso simples: se $u$ varre um pedaço maior que o de $x$, o fator tem de ser **menor** que 1.

## Em três dimensões

O determinante é 3 por 3. Para as [esféricas](/conceitos/coordenadas-cilindricas-e-esfericas), dá $\rho^2\operatorname{sen}\varphi$.

## A elipse, de graça

$x = au$ e $y = bv$ transformam o disco $u^2 + v^2 \le 1$ na elipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} \le 1$. $J = ab$. Área: $\pi \cdot ab$. Em uma linha.

## Quando J = 0

A troca **amassa** o chão: uma área vira linha ou ponto, e não dá para desfazer. Nas polares, isso ocorre em $r = 0$: todos os ângulos caem no mesmo ponto. Se é só em um ponto ou em uma linha, a integral não se importa.

## Indo mais fundo: a máquina de gerar rostos

Uma família de IAs que cria imagens, a dos **fluxos normalizadores**, funciona assim. Comece com ruído sorteado de uma curva do sino, que é fácil de entender. Aplique uma sequência de transformações que **esticam e dobram** o espaço, até que o ruído tenha a forma dos dados reais, como fotos de rostos.

Para treiná-la, é preciso saber quão provável é cada imagem. Quando o espaço estica, a probabilidade se **dilui**, como tinta em uma bexiga que enche. O fator é o jacobiano. O desafio é que um determinante de um milhão por um milhão é impossível de calcular. Por isso, os engenheiros desenham as transformações para que a tabela tenha **zeros** em metade dela. Aí o determinante é só o produto da diagonal. Uma ideia de Cálculo 3 ditou a forma da máquina.

## Treine

**1.** Jacobiano de $x = 3u$, $y = 2v$.

> [!resposta] Ver a resposta
>
> 6.

**2.** Jacobiano de $x = u^2$, $y = uv$.

> [!resposta] Ver a resposta
>
> $2u \cdot u - 0 \cdot v = 2u^2$.

**3.** Que troca usar para a região entre $xy = 1$, $xy = 4$, $y = x$ e $y = 3x$?

> [!resposta] Ver a resposta
>
> $u = xy$ e $v = \frac{y}{x}$: vira o retângulo $1 \le u \le 4$, $1 \le v \le 3$.
