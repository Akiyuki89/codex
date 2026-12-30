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

Ponha o foco em $(0, p)$ e a diretriz em $y = -p$. Iguale as distâncias, ao quadrado:

$$
x^2 + (y - p)^2 = (y + p)^2
$$

Abra. Somem $y^2$ e $p^2$, e sobra $x^2 = 4py$. É a nossa velha parábola $y = \frac{1}{4p}x^2$.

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

**Vértice na origem, passa por $(6, 3)$, abre para cima.** $36 = 4p \cdot 3$, então $4p = 12$: $x^2 = 12y$.

## Todas são a mesma

Elipses podem ser gordas ou achatadas. Parábolas, **não**: todas têm a mesma forma. A “aberta” é a “fechada” vista **de perto**. Dê zoom em $y = x^2$, perto do vértice, e você vê $y = 0,1x^2$. É só uma questão de escala, como acontece com os círculos.

## A antena

A antena de TV é uma parábola girada. Tudo o que chega **de frente** bate nela e vai para o **mesmo ponto**: o foco. É lá que se põe o receptor, naquela haste na frente do prato. O motivo está em [reflexão das cônicas](/conceitos/propriedades-de-reflexao-das-conicas).

**Um prato tem 120 cm de boca e 20 cm de fundura. Onde vai o receptor?** A borda está em $(60, 20)$: $3600 = 4p \cdot 20$, então $p = 45$. A **45 cm** do fundo.

## Treine

**1.** Foco e diretriz de $x^2 = 20y$.

> [!resposta] Ver a resposta
>
> $p = 5$: foco $(0, 5)$, diretriz $y = -5$.

**2.** Foco de $y = -x^2$.

> [!resposta] Ver a resposta
>
> $x^2 = -y$, $p = \frac{1}{4}$: $(0, -\frac{1}{4})$.

**3.** Foco $(3, 0)$ e diretriz $x = -3$. Qual é a equação?

> [!resposta] Ver a resposta
>
> $y^2 = 12x$.
