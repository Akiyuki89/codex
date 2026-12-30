> [!definicao]
>
> Uma **isometria** é uma transformação do plano que **conserva distâncias**: para quaisquer pontos $P$ e $Q$,

$$
P'Q' = PQ
$$

> [!analogia] O recorte de papelão
>
> Recorte um bicho de papelão. Você pode arrastar, girar, até virar do avesso. Ele não estica: continua o mesmo bicho. Isometria é tudo o que dá para fazer com papelão. Com massinha, você faria mais, e não seria isometria.

```figura
titulo: Mesma forma, outro lugar
plano: -1 11 -1 6
altura: igual
passo: A figura original.
poligono verde: 0 0 3 0 3 1 1 1 1 4 0 4
passo: Arrastada.
poligono neutro: 0 0 3 0 3 1 1 1 1 4 0 4
poligono verde: 4 1 7 1 7 2 5 2 5 5 4 5
passo: Girada.
poligono neutro: 0 0 3 0 3 1 1 1 1 4 0 4
poligono verde: 9 1 9 4 8 4 8 2 5 2 5 1
passo: Virada no espelho. A ponta do L aponta para o outro lado.
poligono neutro: 0 0 3 0 3 1 1 1 1 4 0 4
poligono lilas: 8 0 5 0 5 1 7 1 7 4 8 4
```

## Só a distância já basta

Pediu-se tão pouco, e vem tudo junto:

- **ângulos:** um triângulo com os três lados iguais tem os três ângulos iguais;
- **retas:** três pontos alinhados têm $AB + BC = AC$, e continuam;
- **áreas, paralelas, círculos:** idem.

Duas figuras são **congruentes** quando uma isometria leva uma na outra. É a definição séria de “iguais” em geometria.

## Em coordenadas

Toda isometria do plano tem a forma

$$
x' = ax \mp by + h \qquad y' = bx \pm ay + k
$$

com $a^2 + b^2 = 1$.

Uma [matriz ortogonal](/conceitos/matrizes-ortogonais) e um deslocamento.

## É isometria? Passo a passo

**$x' = 0,6x - 0,8y + 5$ e $y' = 0,8x + 0,6y$.**

### 1. Colunas de tamanho 1

$0,36 + 0,64 = 1$ ✓, as duas

### 2. Perpendiculares

$-0,48 + 0,48 = 0$ ✓

### 3. O determinante

$0,36 + 0,64 = 1$: não vira do avesso

### 4. Conclusão

sim: um **giro** com deslocamento

> [!nao] Área igual não basta
>
> $x' = 2x$, $y' = \frac{y}{2}$ conserva a área e **deforma** tudo. Conservar distância é mais forte.

## Diretas e inversas

| Tipo | $\det$ | Efeito |
| --- | --- | --- |
| **direta** | $1$ | desliza sobre a mesa |
| **inversa** | $-1$ | precisa tirar da mesa e virar |

A sua mão direita não vira esquerda por mais que você a gire. No espelho, vira.

## Três pontos bastam

Se você sabe para onde vão três pontos não alinhados, sabe para onde vai **tudo**. Um ponto qualquer é marcado pelas distâncias aos três, e as distâncias não mudam. É por isso que um tripé localiza uma câmera e que três marcadores bastam para um programa seguir uma peça.

> [!sim] E elas se encadeiam
>
> Uma isometria depois de outra é uma isometria, e toda isometria tem volta. Um conjunto assim se chama **grupo**, e é a ideia por trás das [simetrias](/conceitos/simetrias-de-uma-figura).

## Treine

**1.** $(x, y) \to (y, x)$ é isometria? Direta?

> [!resposta] Ver a resposta
>
> **Sim**, e inversa: é um espelho.

**2.** $(x, y) \to (3x, 3y)$?

> [!resposta] Ver a resposta
>
> **Não**: triplica distâncias. É uma [homotetia](/conceitos/homotetia).

**3.** Uma isometria leva um círculo de raio 4 em quê?

> [!resposta] Ver a resposta
>
> Em um círculo de raio 4.
