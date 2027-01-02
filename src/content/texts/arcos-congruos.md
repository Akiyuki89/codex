> [!definicao]
>
> Dois ângulos são **côngruos** quando param no **mesmo ponto** do círculo. A diferença entre eles é um número inteiro de **voltas**: $360°$, $720°$, $1080°$…

> [!analogia] A pista de corrida
>
> Dois corredores estão lado a lado na mesma marca da pista. Um deu 1 volta, e o outro, 5. Pela **foto**, não dá para saber quem correu mais: a posição é a mesma. O seno e o cosseno só veem a foto. Eles não contam voltas.

```figura
titulo: 30°, 390° e −330° param no mesmo lugar
plano: -1.7 1.7 -1.35 1.35
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
ponto ambar: cos(pi/6) 0.5
segmento neutro: 0 0 cos(pi/6) 0.5
passo: 30°: um pedacinho de giro.
arco verde: 0 0 0.4 0 30 | 30° @ 0.68 0.16
passo: 390°: uma volta inteira e mais 30.
parametrica lilas: (0.3+0.03*t)*cos(t) (0.3+0.03*t)*sen(t) 0 2*pi+pi/6
texto lilas: -0.75 0.2 | 390°
passo: −330°: quase uma volta, no sentido do relógio.
arco ambar: 0 0 0.55 30 360 | −330° @ -0.1 -0.28
```

## Escrever todos de uma vez

$$
\theta + 360° \cdot k \qquad (k = \ldots, -2, -1, 0, 1, 2, \ldots)
$$

O $k$ é **quantas voltas** a mais, ou a menos. Em radianos, a volta é $2\pi$:

$$
\theta + 2\pi k
$$

```conta
Os primeiros da família do $30°$
k = 1: \; 30° + 360° = 390° | uma volta a mais
k = 2: \; 30° + 720° = 750° | duas a mais
k = -1: \; 30° - 360° = -330° | uma a menos
\operatorname{sen} 30° = \operatorname{sen} 390° = \operatorname{sen}(-330°) = 0,5 | o ponto é o mesmo, e o seno também
```

Como todos param no mesmo ponto, as medidas são iguais:

$$
\operatorname{sen}(\theta + 360°k) = \operatorname{sen} \theta \qquad \cos(\theta + 360°k) = \cos \theta
$$

## Reduzir à primeira volta

Diante de um ângulo grande, jogue fora as voltas inteiras. O que interessa é o [resto](/conceitos/piso-teto-e-resto) da divisão por 360.

**Onde para $1000°$?**

### 1. Divida

$1000 \div 360 \approx 2,8$: cabem 2 voltas. $360 \cdot 2 = 720$ e $1000 - 720 = 280$, ou seja, $1000 = 360 \cdot 2 + 280$.

### 2. Descarte as voltas

Foram 2 voltas completas.

### 3. Fique com o resto

$280°$

### 4. Conclua

$\operatorname{sen} 1000° = \operatorname{sen} 280°$

Esse ângulo entre $0°$ e $360°$ se chama **primeira determinação positiva**. Nome comprido para “onde você parou”.

## Com ângulos negativos

Some voltas até ficar positivo.

$$
-50° + 360° = 310° \qquad\qquad -800° + 3 \cdot 360° = -800° + 1080° = 280°
$$

Com duas voltas, $-800° + 720° = -80°$ ainda é negativo. Por isso são três.

> [!nao] Tirar o sinal não é reduzir
>
> $-50°$ **não** para no mesmo lugar que $50°$. Um está embaixo, e o outro, em cima. Some $360°$.

## Com radianos

A volta é $2\pi$. Com frações, escreva a volta com o mesmo denominador. Onde para $\frac{17\pi}{4}$?

```conta
Reduzir $\frac{17\pi}{4}$
2\pi = \frac{8\pi}{4} | uma volta, com o mesmo denominador
17 = 8 \cdot 2 + 1 | quantos 8 cabem em 17, e o que sobra
\frac{17\pi}{4} = 2 \cdot \frac{8\pi}{4} + \frac{\pi}{4} | duas voltas e mais $\frac{\pi}{4}$
\frac{17\pi}{4} \to \frac{\pi}{4} = 45° | descarte as voltas
```

> [!atencao] Cuidado com número ímpar de π
>
> $5\pi$ são duas voltas e **meia**: para em $\pi$, na esquerda. Já $6\pi$ são três voltas certas: para em $0$.

## Saber se dois são côngruos

Subtraia. Se der um múltiplo de $360°$, são.

- $1120°$ e $400°$: $1120° - 400° = 720° = 2 \cdot 360°$. **Sim**, com 2 voltas de diferença.
- $500°$ e $240°$: $500° - 240° = 260°$, que não chega a uma volta. **Não.**

## Indo mais fundo: a tangente se repete antes

O seno e o cosseno precisam da volta **inteira** para se repetir. A tangente repete a cada **meia volta**:

$$
\tg(\theta + 180°) = \tg \theta
$$

O motivo está no desenho. Meia volta leva o ponto para o lado oposto do círculo, sobre a **mesma linha reta**. As duas medidas trocam de sinal, e na divisão menos com menos dá mais:

$$
\frac{-\operatorname{sen} \theta}{-\cos \theta} = \frac{\operatorname{sen} \theta}{\cos \theta}
$$

Com $30°$ e $210°$: $\tg 210° = \frac{-\frac{1}{2}}{-\frac{\sqrt{3}}{2}} = \frac{1}{\sqrt{3}} = \tg 30° \approx 0,58$.

Por isso, nas equações com tangente, soma-se $180°k$, e não $360°k$.

## Treine

**1.** Reduza $1845°$ à primeira volta e calcule a tangente.

> [!resposta] Ver a resposta
>
> $1845 \div 360 \approx 5,1$: cinco voltas, $360 \cdot 5 = 1800$.
>
> Sobram $1845 - 1800 = 45$.
>
> $\tg 1845° = \tg 45°$ = **1**.

**2.** Quanto vale $\cos(-1080°)$?

> [!resposta] Ver a resposta
>
> Some voltas: $-1080° + 3 \cdot 360° = -1080° + 1080° = 0°$.
>
> $\cos(-1080°) = \cos 0°$ = **1**.

**3.** Um ponteiro girou $\frac{31\pi}{6}$. Em que ângulo da primeira volta parou?

> [!resposta] Ver a resposta
>
> Uma volta é $2\pi = \frac{12\pi}{6}$. Em 31 cabem dois 12: $31 = 12 \cdot 2 + 7$.
>
> Sobram $\frac{7\pi}{6}$.
>
> Em graus: $\frac{7 \cdot 180°}{6}$ = **$210°$**.
