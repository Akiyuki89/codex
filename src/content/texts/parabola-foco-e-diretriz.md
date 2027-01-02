> [!definicao]
>
> A **parábola** reúne os pontos que estão à **mesma distância** de um ponto, o **foco**, e de uma reta, a **diretriz**. Com vértice na origem e abrindo para cima:

$$
x^2 = 4p\,y
$$

O foco é $(0, p)$ e a diretriz é $y = -p$.

> [!analogia] O salva-vidas e a beira
>
> Um boato diz que o tubarão está atrás. Você quer ficar à mesma distância da **boia** e da **beira da praia**. Bem no meio, há um lugar. Andando para o lado, a boia fica mais longe, então você precisa se afastar da praia também. O caminho de todos os lugares “empatados” é uma parábola.

```figura
titulo: Até o foco e até a reta: sempre igual
plano: -6 6 -2.4 8.4
altura: igual
controle: x -5.5 5.5 3 0.5
leitura: até o foco: {raiz(x^2+(x^2/4-1)^2)}   até a reta: {x^2/4+1}
curva neutro: x^2/4
segmento lilas: -6 -1 6 -1 | diretriz @ -4.4 -1.6
segmento verde: 0 1 x x^2/4
segmento lilas: x x^2/4 x -1
ponto ambar: 0 1 | F @ -0.5 1.3
ponto neutro: x x^2/4
```

## Da regra à fórmula

Ponha o foco em $(0, p)$ e a diretriz em $y = -p$.

```conta
Distância ao foco igual à distância à reta
\sqrt{x^2 + (y - p)^2} = y + p | até o foco, por Pitágoras; até a reta deitada, a altura $y - (-p)$
x^2 + (y - p)^2 = (y + p)^2 | eleve os dois lados ao quadrado
x^2 + y^2 - 2py + p^2 = y^2 + 2py + p^2 | abra os dois quadrados
x^2 - 2py = 2py | $y^2$ e $p^2$ estão dos dois lados: cancelam
x^2 = 4py | passe o $-2py$ para a direita: é a equação
```

É a nossa velha parábola $y = \frac{1}{4p}x^2$. Confira com $p = 2$, isto é, $x^2 = 8y$, no ponto $(8, 8)$:

```conta
Medir as duas distâncias em $(8, 8)$
8^2 = 64 = 8 \cdot 8 | o ponto está na curva
\sqrt{(8 - 0)^2 + (8 - 2)^2} = \sqrt{64 + 36} = 10 | até o foco $(0, 2)$
8 - (-2) = 10 | até a diretriz $y = -2$: igual
```

## Achar o foco

**$y = \frac{1}{8}x^2$.**

### 1. Isole o x²

$x^2 = 8y$

### 2. Compare com 4p

$4p = 8$

### 3. Divida

$p = 2$

### 4. Leia

foco $(0, 2)$, diretriz $y = -2$

E a mais famosa de todas, $y = x^2$? $4p = 1$, então o foco está em $(0, \frac{1}{4})$: coladinho no vértice.

```conta
De onde vem $p = \frac{1}{4k}$
y = kx^2 \;\Rightarrow\; x^2 = \frac{1}{k}\,y | isole o $x^2$
4p = \frac{1}{k} | compare com $x^2 = 4py$
p = \frac{1}{4k} | divida por 4
k = 1 \;\Rightarrow\; p = \frac{1}{4} | em $y = x^2$, o foco está a um quarto do vértice
```

> [!sim] Número na frente grande, foco perto
>
> Em $y = kx^2$, $p = \frac{1}{4k}$. Parábola fechada tem o foco perto do fundo. Parábola aberta tem o foco longe.

## Quatro direções

| Equação | Abre para | Foco |
| --- | --- | --- |
| $x^2 = 4py$ | cima | $(0, p)$ |
| $x^2 = -4py$ | baixo | $(0, -p)$ |
| $y^2 = 4px$ | direita | $(p, 0)$ |
| $y^2 = -4px$ | esquerda | $(-p, 0)$ |

A letra **sem** quadrado diz o eixo em que ela abre. O foco fica sempre **dentro** da boca, e a diretriz, atrás.

> [!nao] O 4p não é o p
>
> Em $y^2 = 12x$, o foco **não** é $(12, 0)$. $4p = 12$, então $p = 3$ e o foco é $(3, 0)$.

## Montar

**Vértice na origem, foco em $(-5, 0)$.** Está à esquerda, então $y^2 = -4 \cdot 5\, x$: $y^2 = -20x$.

**Vértice na origem, passa por $(6, 3)$, abre para cima.**

```conta
Achar o $4p$ pelo ponto
x^2 = 4p\,y | abre para cima
6^2 = 4p \cdot 3 | o ponto tem de caber
4p = \frac{36}{3} = 12 | divida por 3
x^2 = 12y | a equação; o foco está em $(0, 3)$, porque $p = 3$
```

## Todas são a mesma

Elipses podem ser gordas ou achatadas. Parábolas, **não**: todas têm a mesma forma. A “aberta” é a “fechada” vista **de perto**. Dê zoom em $y = x^2$, perto do vértice, e você vê $y = 0,1x^2$. É só uma questão de escala, como acontece com os círculos.

```conta
O zoom de 10 vezes
X = 10x \qquad Y = 10y | aumente a figura 10 vezes nas duas direções
x = \frac{X}{10} \qquad y = \frac{Y}{10} | vire para tirar as letras antigas
\frac{Y}{10} = \frac{X^2}{100} | ponha em $y = x^2$
Y = \frac{X^2}{10} = 0,1X^2 | multiplique por 10: virou a parábola “aberta”
```

## A antena

A antena de TV é uma parábola girada. Tudo o que chega **de frente** bate nela e vai para o **mesmo ponto**: o foco. É lá que se põe o receptor, naquela haste na frente do prato. O motivo está em [reflexão das cônicas](/conceitos/propriedades-de-reflexao-das-conicas).

**Um prato tem 120 cm de boca e 20 cm de fundura. Onde vai o receptor?**

```conta
Onde pôr o receptor
(60, 20) | o fundo do prato na origem: a borda está a meia boca de lado e 20 de altura
60^2 = 4p \cdot 20 | a borda está na parábola $x^2 = 4py$
3600 = 80p | $4 \cdot 20 = 80$
p = 45 | divida: o receptor fica a **45 cm** do fundo
```

## Treine

**1.** Foco e diretriz de $x^2 = 20y$.

> [!resposta] Ver a resposta
>
> $4p = 20$, então $p = 5$.
>
> Abre para cima: foco **$(0, 5)$** e diretriz **$y = -5$**.

**2.** Foco de $y = -x^2$.

> [!resposta] Ver a resposta
>
> $x^2 = -y$, então $4p = 1$ e $p = \frac{1}{4}$.
>
> O sinal de menos: abre para baixo.
>
> Foco **$\left(0, -\frac{1}{4}\right)$**.

**3.** Foco $(3, 0)$ e diretriz $x = -3$. Qual é a equação?

> [!resposta] Ver a resposta
>
> O foco está à direita, a 3 do vértice: $p = 3$.
>
> $y^2 = 4px = 4 \cdot 3\,x$.
>
> **$y^2 = 12x$**.
