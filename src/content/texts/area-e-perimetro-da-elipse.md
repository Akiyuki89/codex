> [!definicao]
>
> Uma elipse de semieixos $a$ e $b$ tem

$$
A = \pi ab
$$

O perímetro só se calcula por **aproximação**.

> [!analogia] A foto esticada
>
> Pegue a foto de um círculo e estique 3 vezes na largura. Cada quadradinho virou um retângulo 3 vezes maior, então a **área** triplica: fácil. E a **borda**? As partes deitadas esticaram 3 vezes. As partes em pé, nada. As inclinadas, um tanto cada uma. Não há um número único para multiplicar.

```figura
titulo: Estique o círculo
plano: -5 5 -2.6 2.6
altura: igual
controle: a 1 4.5 3 0.25
leitura: área = π × {a} × 2 = {pi*a*2}
circulo neutro: 0 0 2
parametrica verde: a*cos(t) 2*sen(t) 0 6.2832
segmento lilas: 0 0 a 0 | a @ a/2 0.35
segmento ambar: 0 0 0 2 | b @ 0.3 1
```

## A área

### 1. Comece com o círculo de raio 1

área $\pi$

### 2. Estique a vezes na largura

$\pi a$

### 3. E b vezes na altura

$\pi ab$

É o [determinante](/conceitos/o-que-o-determinante-mede) de $\begin{pmatrix} a & 0 \\ 0 & b \end{pmatrix}$. Se $a = b = r$, volta $\pi r^2$ ✓.

**Mesa oval de 200 por 120 cm:** $\pi \cdot 100 \cdot 60 \approx 18.850$ cm², quase 1,9 m².

> [!nao] Semieixos, não eixos
>
> A largura inteira é $2a$. Usar 200 e 120 dá **quatro** vezes a área certa.

## Fatias e pedaços

O corte por um ângulo do parâmetro $t$, do centro, tem área $\frac{1}{2}ab\,t$ (em radianos): é o setor do círculo, esticado. Serve para saber quanto há em um tanque oval deitado, por exemplo: nível no meio é metade.

## O perímetro

A conta exata é a [integral](/conceitos/comprimento-de-arco)

$$
P = 4a\int_0^{\pi/2}\sqrt{1 - e^2\operatorname{sen}^2 t}\;dt
$$

com $e$ a [excentricidade](/conceitos/excentricidade). Está **provado** que ela não se escreve com as funções da escola. Ganhou nome próprio: integral **elíptica**.

O que se usa:

| Aproximação | Para $a = 5$, $b = 3$ |
| --- | --- |
| $\pi(a + b)$ | $25,13$ |
| $\pi\sqrt{2(a^2 + b^2)}$ | $25,91$ |
| Ramanujan | $25,527$ |
| valor certo | $25,527$ |

A de **Ramanujan**, de 1914:

$$
P \approx \pi\left[3(a + b) - \sqrt{(3a + b)(a + 3b)}\right]
$$

**$a = 5$, $b = 3$:** $\pi[24 - \sqrt{18 \cdot 14}] = \pi(24 - 15,875) \approx 25,527$.

Em elipses muito achatadas ela piora um pouco. Com $b = 0$, a “elipse” é um segmento percorrido duas vezes, $4a$, e a fórmula dá $3,98a$.

## Um engano comum

> [!nao] Mesma borda, outra área
>
> Aperte um aro de metal: o **perímetro** não muda, e a área **diminui**. O círculo é a forma que mais guarda área com a mesma borda. Um cano achatado leva menos água.

> [!sim] E a órbita da Terra?
>
> Com $e = 0,0167$, o perímetro difere do círculo de raio $a$ por 0,007%. São uns 65 mil quilômetros em 940 milhões. A Terra quase não percebe que é elipse.

## Treine

**1.** Área de $\frac{x^2}{25} + \frac{y^2}{4} = 1$.

> [!resposta] Ver a resposta
>
> $10\pi$.

**2.** Área de $4x^2 + 9y^2 = 36$.

> [!resposta] Ver a resposta
>
> $a = 3$, $b = 2$: $6\pi$.

**3.** Dobro da largura e metade da altura. A área muda?

> [!resposta] Ver a resposta
>
> **Não**: $2 \cdot \frac{1}{2} = 1$.
