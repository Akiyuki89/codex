> [!definicao]
>
> A **reflexão** em uma reta $m$, o espelho, leva cada ponto ao [simétrico](/conceitos/simetrico-em-relacao-a-uma-reta) dele. Os pontos de $m$ ficam parados.

> [!analogia] A tinta e a dobra
>
> Pingue tinta em uma folha, dobre ao meio, aperte, abra. A mancha tem uma cópia do outro lado do vinco. Cada pingo está em frente à cópia, à mesma distância. E a cópia de uma mão direita é uma mão **esquerda**.

```figura
titulo: Incline o espelho
plano: -5.6 5.6 -4.6 4.6
altura: igual
controle: a 0 180 60 5
leitura: espelho a {a}°, a figura muda para o ângulo 2·{a}° − o dela
poligono verde: 2 0.5 4.5 0.5 4.5 1.2 2.7 1.2 2.7 2 2 2
segmento neutro: -5*cos(a*pi/180) -5*sen(a*pi/180) 5*cos(a*pi/180) 5*sen(a*pi/180)
poligono lilas: 2*cos(2*a*pi/180)+0.5*sen(2*a*pi/180) 2*sen(2*a*pi/180)-0.5*cos(2*a*pi/180) 4.5*cos(2*a*pi/180)+0.5*sen(2*a*pi/180) 4.5*sen(2*a*pi/180)-0.5*cos(2*a*pi/180) 4.5*cos(2*a*pi/180)+1.2*sen(2*a*pi/180) 4.5*sen(2*a*pi/180)-1.2*cos(2*a*pi/180) 2.7*cos(2*a*pi/180)+1.2*sen(2*a*pi/180) 2.7*sen(2*a*pi/180)-1.2*cos(2*a*pi/180) 2.7*cos(2*a*pi/180)+2*sen(2*a*pi/180) 2.7*sen(2*a*pi/180)-2*cos(2*a*pi/180) 2*cos(2*a*pi/180)+2*sen(2*a*pi/180) 2*sen(2*a*pi/180)-2*cos(2*a*pi/180)
```

## As fáceis

| Espelho | $(x, y)$ vira |
| --- | --- |
| eixo $x$ | $(x, -y)$ |
| eixo $y$ | $(-x, y)$ |
| $y = x$ | $(y, x)$ |
| $y = -x$ | $(-y, -x)$ |
| $x = h$ | $(2h - x, y)$ |

## Espelho inclinado, pela origem

Se a reta faz um ângulo $\alpha$ com o eixo $x$:

$$
x' = x\cos 2\alpha + y\operatorname{sen}2\alpha \qquad y' = x\operatorname{sen}2\alpha - y\cos 2\alpha
$$

```conta
De onde vem
x = r\cos\beta \qquad y = r\operatorname{sen}\beta | o ponto está no ângulo $\beta$
\frac{\beta + \beta'}{2} = \alpha \;\Rightarrow\; \beta' = 2\alpha - \beta | o espelho é a **média** entre o ponto e a imagem
x' = r\cos(2\alpha - \beta) | mesma distância, ângulo novo
x' = r\cos 2\alpha\cos\beta + r\operatorname{sen}2\alpha\operatorname{sen}\beta | o cosseno da diferença
x' = x\cos 2\alpha + y\operatorname{sen}2\alpha | troque pelos $x$ e $y$ antigos
y' = r\operatorname{sen}(2\alpha - \beta) = x\operatorname{sen}2\alpha - y\cos 2\alpha | o seno da diferença
```

**Reflita $(5, 0)$ na reta $y = \frac{x}{2}$.**

### 1. O dobro do ângulo

$\tan\alpha = \frac{1}{2}$: $\cos 2\alpha = \frac{3}{5}$, $\operatorname{sen}2\alpha = \frac{4}{5}$

### 2. Substitua

$x' = 3$, $y' = 4$

### 3. Confira

tamanho 5 ✓, e o meio $(4, 2)$ está na reta ✓

```conta
As contas do exemplo
\text{cateto } 1,\; \text{cateto } 2,\; \allowbreak \text{hipotenusa } \sqrt{5} | o triângulo de $\tan\alpha = \frac{1}{2}$
\cos 2\alpha = \cos^2\alpha - \operatorname{sen}^2\alpha = \tfrac{4}{5} - \tfrac{1}{5} = \tfrac{3}{5} | o cosseno do dobro
\operatorname{sen}2\alpha = 2 \cdot \tfrac{1}{\sqrt{5}} \cdot \tfrac{2}{\sqrt{5}} = \tfrac{4}{5} | o seno do dobro
x' = 5 \cdot \tfrac{3}{5} + 0 \cdot \tfrac{4}{5} = 3 | ponha $(5, 0)$
y' = 5 \cdot \tfrac{4}{5} - 0 \cdot \tfrac{3}{5} = 4 | a imagem é $(3, 4)$
```

> [!nao] Por que o dobro?
>
> Um ponto no ângulo $\beta$ vai para o ângulo $2\alpha - \beta$: o espelho é a **média** entre os dois. Usar $\alpha$ em vez de $2\alpha$ dá uma matriz que nem reflexão é, a não ser por sorte.

Se a reta não passa pela origem, faça como na [rotação](/conceitos/rotacao-de-figuras): traga, reflita, devolva.

## Dois espelhos

- **Paralelos:** translação pelo dobro da distância.
- **Que se cruzam em ângulo $\alpha$:** rotação de $2\alpha$ em torno do cruzamento.

```conta
Por que dois espelhos giram
\beta \to 2\alpha_1 - \beta | o primeiro espelho, no ângulo $\alpha_1$
\to 2\alpha_2 - (2\alpha_1 - \beta) | o segundo, no ângulo $\alpha_2$
= \beta + 2(\alpha_2 - \alpha_1) | o $\beta$ voltou com sinal de mais: é giro, do **dobro** do ângulo
```

```conta
Com o eixo $x$ e depois a reta $y = x$
(5, 2) \to (5, -2) | espelho no eixo $x$
(5, -2) \to (-2, 5) | espelho em $y = x$: troque as letras
(5, 2) \to (-2, 5) | é a regra $(-y, x)$: giro de 90°, o dobro de 45°
```

O caleidoscópio tem espelhos a 60°: cada par gira 120°, e você vê 6 cópias. Um canto de espelhos a 90° gira **180°**: nele, você se vê como os outros o veem, sem troca de lados. E a luz que entra volta por onde veio. É o olho de gato da estrada, e o refletor que os astronautas deixaram na Lua.

```figura
titulo: O canto devolve a luz
plano: -0.8 7 -0.8 5
altura: igual
eixos: nenhum
controle: a 20 60 35 1
leitura: entra e sai na mesma direção, seja qual for o ângulo
segmento neutro: 0 0 7 0
segmento neutro: 0 0 0 5
seta verde: 3+2.6*cos(a*pi/180) 2.6*sen(a*pi/180) 3 0
seta lilas: 3 0 0 3*tan(a*pi/180)*1
seta ambar: 0 3*tan(a*pi/180) 1.6*cos(a*pi/180) 3*tan(a*pi/180)+1.6*sen(a*pi/180)
```

> [!sim] Espelho troca direita e esquerda, e não cima e baixo?
>
> Ele não troca nenhum dos dois. Troca **frente e trás**. A mão que você levanta à direita aparece à direita. É você que se imagina “entrando” no espelho e dando meia-volta.

## Um só basta para fazer tudo

Toda [isometria](/conceitos/isometrias) do plano é uma sequência de, no máximo, **três** espelhos. Os espelhos são os tijolos de todos os movimentos.

## Treine

**1.** $(4, -7)$ em $y = x$.

> [!resposta] Ver a resposta
>
> Em $y = x$, troque as duas letras: $(-7, 4)$.
>
> Confira o meio: $\left(-\frac{3}{2}, -\frac{3}{2}\right)$, que está em $y = x$.

**2.** $(1, 3)$ na reta $x = 5$.

> [!resposta] Ver a resposta
>
> $x' = 2h - x = 2 \cdot 5 - 1 = 9$; o $y$ não muda.
>
> $(9, 3)$.
>
> O meio é $(5, 3)$, no espelho.

**3.** Espelhos a 45° um do outro. O par gira quanto?

> [!resposta] Ver a resposta
>
> Dois espelhos giram o dobro do ângulo entre eles.
>
> $2 \cdot 45° = 90°$.
