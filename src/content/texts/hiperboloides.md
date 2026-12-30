> [!definicao]
>
> Os **hiperboloides** têm três quadrados com sinais misturados, igual a 1:

$$
\text{uma folha: } \frac{x^2}{a^2} + \frac{y^2}{b^2} - \frac{z^2}{c^2} = 1 \qquad \text{duas folhas: } \frac{z^2}{c^2} - \frac{x^2}{a^2} - \frac{y^2}{b^2} = 1
$$

> [!analogia] O feixe de espaguete torcido
>
> Segure um maço de espaguete em pé com as duas mãos e **torça**. No meio ele aperta, em cima e embaixo ele abre: uma cintura. Cada fio continua **reto**, e o conjunto é curvo. É a torre de resfriamento das usinas, e também o banquinho de vime.

```figura
titulo: O número da direita muda a figura
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
passo: Um sinal de menos: uma folha só, com cintura.
superficie3 verde: raiz(0.6+v^2)*cos(u) raiz(0.6+v^2)*sen(u) v 0 2*pi -1.9 1.9
curva3 ambar: 0.775*cos(t) 0.775*sen(t) 0 0 2*pi
passo: Com zero à direita, a cintura fecha: é o cone.
superficie3 neutro: v*cos(u) v*sen(u) v 0 2*pi -2 2
passo: Dois sinais de menos: rompeu em duas folhas.
superficie3 lilas: v*cos(u) v*sen(u) raiz(0.5+v^2) 0 2*pi 0 1.8
superficie3 lilas: v*cos(u) v*sen(u) -raiz(0.5+v^2) 0 2*pi 0 1.8
```

## Uma ou duas?

Com tudo arrumado e **1 à direita**, conte os sinais de menos:

| Menos | Figura |
| --- | --- |
| nenhum | elipsoide |
| **um** | hiperboloide de **uma** folha |
| **dois** | hiperboloide de **duas** folhas |
| três | nada |

Decore assim: o número de menos é o número de folhas.

## Ler um

**$x^2 + y^2 - 4z^2 = 4$.**

### 1. Divida por 4

$\frac{x^2}{4} + \frac{y^2}{4} - z^2 = 1$

### 2. Conte os menos

Um: **uma folha**

### 3. O diferente

é o $z$: eixo em pé

### 4. A cintura

$z = 0$: círculo de raio 2

Subindo, o círculo cresce: em $z = 3$, $x^2 + y^2 = 40$, raio $\approx 6,3$.

## Os cortes

- **Uma folha:** corte deitado dá círculo ou elipse, **em qualquer altura**. Corte em pé pelo eixo dá uma hipérbole.
- **Duas folhas:** em $\frac{z^2}{4} - x^2 - y^2 = 1$, um corte em $z = 1$ dá $x^2 + y^2 = -\frac{3}{4}$. Nada. Só há figura para $|z| \geq 2$: é o **vão** entre as folhas.

> [!nao] Olhe o lado direito antes de contar
>
> $x^2 + y^2 - z^2 = -1$ tem um menos só, mas à direita há $-1$. Troque todos os sinais: $z^2 - x^2 - y^2 = 1$. São **dois** menos: duas folhas.

## O cone no meio

Pense em $x^2 + y^2 - z^2 = k$ e vá baixando o $k$. Positivo: torre com cintura. A cintura aperta… em $k = 0$ vira um ponto, e a figura é um [cone](/conceitos/cilindros-e-cones). Passando para negativo, **arrebenta**: duas tigelas, uma para cada lado. O cone também é o “molde” dos dois: longe do centro, ambos se aproximam dele, como a hipérbole das [assíntotas](/conceitos/assintotas-da-hiperbole).

## Feito de retas

Por **cada ponto** do hiperboloide de uma folha passam **duas** retas inteiras, contidas nele. Uma família inclina para um lado, a outra, para o outro. Em $x^2 + y^2 - z^2 = 1$, a reta $(1, t, t)$ está toda na superfície: $1 + t^2 - t^2 = 1$.

Por isso se constrói uma torre curva com barras retas de aço: ela é leve, resistente e barata. E engrenagens com essa forma transmitem giro entre eixos [reversos](/conceitos/duas-retas-no-espaco).

> [!atencao] Superfície regrada
>
> É o nome de toda superfície varrida por uma reta que se move. Plano, cilindro, cone, sela e hiperboloide de uma folha são regradas. Esfera, não: experimente encostar uma régua em uma laranja.

## Treine

**1.** $x^2 - y^2 + z^2 = 1$: que figura, em que eixo?

> [!resposta] Ver a resposta
>
> Uma folha, em torno do eixo **$y$**.

**2.** $x^2 - y^2 - z^2 = 1$?

> [!resposta] Ver a resposta
>
> Duas folhas, abrindo no eixo **$x$**.

**3.** Raio da cintura de $x^2 + y^2 - 9z^2 = 25$.

> [!resposta] Ver a resposta
>
> $5$.
