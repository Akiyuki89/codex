> [!definicao]
>
> As **assíntotas** de $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$ são as retas

$$
y = \frac{b}{a}x \qquad\text{e}\qquad y = -\frac{b}{a}x
$$

A curva se aproxima delas cada vez mais, sem chegar.

> [!analogia] Andar metade do que falta
>
> Você está a 1 metro da parede. Anda metade do que falta: sobram 50 cm. Metade de novo: 25. Depois 12, 6, 3. Você nunca encosta, mas de longe ninguém percebe que não encostou. A hipérbole faz isso com as assíntotas: lá fora, curva e reta são praticamente a mesma coisa.

```figura
titulo: O desenho em três traços
plano: -11 11 -8.6 8.6
altura: igual
passo: Um retângulo que vai de −3 a 3 e de −4 a 4.
retangulo neutro: -3 -4 6 8
passo: As diagonais, prolongadas: são as assíntotas.
retangulo neutro: -3 -4 6 8
segmento lilas: -6.6 -8.8 6.6 8.8
segmento lilas: -6.6 8.8 6.6 -8.8
passo: Saia dos vértices e encoste nas retas sem tocar.
retangulo neutro: -3 -4 6 8
segmento lilas: -6.6 -8.8 6.6 8.8
segmento lilas: -6.6 8.8 6.6 -8.8
parametrica verde: 3*raiz(1+t^2/16) t -9 9
parametrica verde: -3*raiz(1+t^2/16) t -9 9
ponto ambar: 3 0
ponto ambar: -3 0
```

## A receita do retângulo

**$\frac{x^2}{9} - \frac{y^2}{16} = 1$.**

### 1. Raízes

$a = 3$ e $b = 4$

### 2. Retângulo

de $\pm 3$ por $\pm 4$

### 3. Diagonais

$y = \pm\frac{4}{3}x$

### 4. Curva

sai de $(\pm 3, 0)$

É para isso que serve o $b$: na hipérbole, nenhum ponto da curva fica à altura $b$ no eixo $y$. Ele só mede o **retângulo**.

## Por que elas aparecem

Isole o $y$:

```conta
Da equação para o $y$ sozinho
\frac{y^2}{b^2} = \frac{x^2}{a^2} - 1 | passe o termo do $y$ para um lado e o 1 para o outro
y^2 = \frac{b^2}{a^2}\left(x^2 - a^2\right) | multiplique por $b^2$; $1 = \frac{a^2}{a^2}$
y^2 = \frac{b^2}{a^2}\,x^2\left(1 - \frac{a^2}{x^2}\right) | ponha $x^2$ em evidência
y = \pm\frac{b}{a}\,x\,\sqrt{1 - \frac{a^2}{x^2}} | tire a raiz
```

Quando $x$ é enorme, $\frac{a^2}{x^2}$ é quase zero e a raiz é quase 1. Sobra $y \approx \pm\frac{b}{a}x$. Em números, com $a = 3$ e $b = 4$:

| $x$ | Curva | Reta | Falta |
| --- | --- | --- | --- |
| $5$ | $5,33$ | $6,67$ | $1,33$ |
| $30$ | $39,80$ | $40$ | $0,20$ |
| $300$ | $399,98$ | $400$ | $0,02$ |

Uma das linhas, com a conta:

```conta
A curva e a reta em $x = 30$
y = \frac{4}{3} \cdot 30 \cdot \sqrt{1 - \frac{9}{900}} | a curva, com $a = 3$ e $b = 4$
= 40 \cdot \sqrt{0,99} | $\frac{9}{900} = 0,01$
\approx 40 \cdot 0,995 = 39,80 | quase 40
\frac{4}{3} \cdot 30 = 40 | a reta: falta só 0,20
```

## O truque do zero

Troque o **1** por **0** na equação:

```conta
Trocar o 1 por 0
\frac{x^2}{9} - \frac{y^2}{16} = 0 | a mesma equação, com zero do outro lado
\frac{y^2}{16} = \frac{x^2}{9} | passe o termo do $y$
y^2 = \frac{16}{9}x^2 | multiplique por 16
y = \pm\frac{4}{3}x | tire a raiz: as duas assíntotas
```

Faz sentido: longe do centro os dois termos são gigantes, e 1 ou 0 não faz diferença.

> [!sim] Funciona para as duas aberturas
>
> Em $\frac{y^2}{16} - \frac{x^2}{9} = 1$, o truque dá as **mesmas** retas. As duas hipérboles dividem as assíntotas: uma ocupa os lados, a outra ocupa em cima e embaixo. Chamam-se **conjugadas**.

> [!nao] Qual em cima da fração?
>
> Decorar “$b$ sobre $a$” falha quando ela abre para cima. Use o truque do zero, ou lembre que inclinação é **sempre** o que está com o $y$ sobre o que está com o $x$.

## A hipérbole equilátera

Com $a = b$, o retângulo vira um quadrado e as assíntotas são $y = \pm x$, em **ângulo reto**. A curva $y = \frac{1}{x}$ é uma delas, girada: suas assíntotas são os próprios eixos.

## Descobrir a equação pelas assíntotas

**Assíntotas $y = \pm\frac{1}{2}x$ e vértices $(\pm 6, 0)$.**

```conta
Das assíntotas para a equação
a = 6 | os vértices estão em $(\pm 6, 0)$
\frac{b}{a} = \frac{1}{2} | a inclinação da assíntota
b = \frac{6}{2} = 3 | multiplique por $a$
\frac{x^2}{36} - \frac{y^2}{9} = 1 | $a^2 = 36$ e $b^2 = 9$
```

> [!atencao] Só as assíntotas não bastam
>
> Infinitas hipérboles têm as mesmas assíntotas: umas mais perto do canto, outras mais longe. É preciso um ponto ou um vértice para escolher.

## Treine

**1.** Assíntotas de $\frac{x^2}{25} - \frac{y^2}{4} = 1$.

> [!resposta] Ver a resposta
>
> Troque o 1 por 0: $\frac{y^2}{4} = \frac{x^2}{25}$, então $y^2 = \frac{4}{25}x^2$.
>
> Tire a raiz: **$y = \pm\frac{2}{5}x$**.

**2.** Assíntotas de $\frac{y^2}{9} - x^2 = 1$.

> [!resposta] Ver a resposta
>
> $\frac{y^2}{9} - x^2 = 0$, então $y^2 = 9x^2$.
>
> **$y = \pm 3x$**.

**3.** $x^2 - y^2 = 7$ é equilátera?

> [!resposta] Ver a resposta
>
> Divida por 7: $\frac{x^2}{7} - \frac{y^2}{7} = 1$, então $a = b = \sqrt{7}$.
>
> As assíntotas são $y = \pm x$, e $1 \cdot (-1) = -1$: ângulo reto.
>
> **Sim.**
