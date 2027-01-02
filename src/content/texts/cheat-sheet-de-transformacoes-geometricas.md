> [!definicao]
>
> Uma página para consultar. Tudo com sentido **anti-horário** e $y$ para **cima**.

> [!analogia] A caixa de ferramentas
>
> Chave de fenda para parafuso, martelo para prego. Aqui está cada ferramenta com a etiqueta. O manual de cada uma é o artigo dela.

```figura
titulo: As quatro que não deformam, e a que amplia
plano: -7 8 -4.6 5.4
altura: igual
eixos: nenhum
passo: Translação.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 2.4 0 2.4
poligono verde: 4 1.5 6 1.5 6 2.3 4.8 2.3 4.8 3.9 4 3.9
passo: Rotação de 90° em torno do ponto.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 2.4 0 2.4
poligono verde: 0 0 0 2 -0.8 2 -0.8 0.8 -2.4 0.8 -2.4 0
ponto ambar: 0 0
passo: Reflexão na linha.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 2.4 0 2.4
poligono verde: -1 0 -3 0 -3 0.8 -1.8 0.8 -1.8 2.4 -1 2.4
segmento ambar: -0.5 -2 -0.5 4
passo: Homotetia de razão 2.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 2.4 0 2.4
poligono verde: 0 0 4 0 4 1.6 1.6 1.6 1.6 4.8 0 4.8
ponto ambar: 0 0
```

## Fórmulas de bolso

| Movimento | $(x, y)$ vira |
| --- | --- |
| [translação](/conceitos/translacao-de-figuras) | $(x + h, y + k)$ |
| [giro](/conceitos/rotacao-de-figuras) de 90° | $(-y, x)$ |
| giro de 180° | $(-x, -y)$ |
| giro de $-90°$ | $(y, -x)$ |
| [espelho](/conceitos/reflexao-de-figuras) no eixo $x$ | $(x, -y)$ |
| espelho no eixo $y$ | $(-x, y)$ |
| espelho em $y = x$ | $(y, x)$ |
| [homotetia](/conceitos/homotetia) | $(kx, ky)$ |

## As matrizes

Giro e espelho em uma reta de ângulo $\alpha$:

$$
\begin{pmatrix} \cos\theta & -\operatorname{sen}\theta \\ \operatorname{sen}\theta & \cos\theta \end{pmatrix}
$$

$$
\begin{pmatrix} \cos 2\alpha & \operatorname{sen}2\alpha \\ \operatorname{sen}2\alpha & -\cos 2\alpha \end{pmatrix}
$$

**Em torno de $C$:** $P' = C + M(P - C)$.

## O que cada uma conserva

| | Distância | Ângulo | Sentido |
| --- | --- | --- | --- |
| translação, giro | ✓ | ✓ | ✓ |
| espelho, [deslizamento](/conceitos/reflexao-com-deslizamento) | ✓ | ✓ | vira |
| homotetia | $\times k$ | ✓ | ✓ |
| [inversão](/conceitos/inversao-em-uma-circunferencia) | não | ✓ | vira |

## Juntar dois movimentos

| Dois… | Dão |
| --- | --- |
| espelhos paralelos | translação, $2d$ |
| espelhos a $\alpha$ | giro, $2\alpha$ |
| giros de mesmo centro | giro, soma |
| giros que somam 360° | translação |
| homotetias | homotetia, $k_1k_2$ |

## Que movimento foi?

### 1. Mudou de tamanho?

[semelhança](/conceitos/semelhancas-do-plano): divida os lados e ache $k$

### 2. Virou do avesso?

espelho ou deslizamento

### 3. Não virou

lados paralelos, translação; senão, giro

## Mover uma curva

Troque $(x, y)$ pelo ponto de **antes**:

- 3 à direita: $x \to x - 3$;
- giro de 90°: $x \to y$, $y \to -x$;
- ampliar por 2: $x \to \frac{x}{2}$, $y \to \frac{y}{2}$.

> [!nao] O sinal parece trocado, e está certo
>
> Você pergunta à curva velha se o ponto, **levado de volta**, estava nela. Na dúvida, teste com um ponto conhecido, como o vértice.

## Outras lentes

- [Complexos](/conceitos/geometria-com-numeros-complexos): somar arrasta, multiplicar gira e amplia.
- [Baricêntricas](/conceitos/coordenadas-baricentricas): pesos nos cantos, com soma 1.
- [Simetrias](/conceitos/simetrias-de-uma-figura): polígono regular de $n$ lados tem $2n$.
- [Mosaicos](/conceitos/mosaicos): em cada encontro, 360°.

## Treine

**1.** $(5, 2)$ girado 90° e depois refletido no eixo $x$.

> [!resposta] Ver a resposta
>
> Giro de 90°: $(-y, x)$, então $(5, 2) \to (-2, 5)$.
>
> Eixo $x$: troque o sinal do $y$.
>
> $(-2, 5) \to (-2, -5)$.

**2.** $y = x^2$ girada de 90°.

> [!resposta] Ver a resposta
>
> Troque pelo ponto de antes: $x \to y$ e $y \to -x$.
>
> $-x = y^2$, ou $x = -y^2$: abre para a esquerda.

**3.** Homotetia de razão 3 em um círculo de área 2.

> [!resposta] Ver a resposta
>
> A área multiplica por $k^2 = 9$.
>
> $2 \cdot 9 = 18$.
