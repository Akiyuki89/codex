> [!definicao]
>
> O **valor médio** de $f$ em $[a, b]$ é a integral dividida pelo comprimento. O **teorema** diz que uma função contínua **atinge** esse valor em algum $c$ do intervalo:

$$
\verde{f(c)} = \frac{1}{b - a}\int_a^b f(x)\, dx
$$

> [!analogia] Nivelar a areia
>
> Uma caixa de vidro estreita tem areia com um morro de um lado e um vale do outro. Chacoalhe até ficar **plana**. A quantidade de areia não mudou, só a forma. A altura em que ela parou é o valor médio. E, antes de chacoalhar, a superfície cruzava essa altura em algum lugar.

```figura
titulo: A mesma área, agora plana
plano: -0.4 5.4 -0.5 5
altura: 270
passo: A área embaixo da curva, de 0 a 5.
curva verde: 2.2+1.6*sen(1.3*x) 0 5
area verde: 2.2+1.6*sen(1.3*x) 0 5
passo: Nivele: um retângulo com a mesma área.
curva verde: 2.2+1.6*sen(1.3*x) 0 5
retangulo lilas: 0 0 5 2.206
texto lilas: 4.3 1 | média
passo: Onde a curva cruza essa altura estão os pontos c.
curva verde: 2.2+1.6*sen(1.3*x) 0 5
segmento lilas: 0 2.206 5 2.206
ponto ambar: 2.414 2.206 | c @ 2.75 2.7
```

## De onde vem

A média comum soma os valores e divide pela quantidade. Com infinitos valores, a **integral** faz o papel da soma, e o **comprimento**, o da quantidade:

$$
\frac{f(x_1) + \ldots + f(x_n)}{n} = \frac{1}{b - a}\sum f(x_k)\,\Delta x \;\to\; \frac{1}{b - a}\int_a^b f(x)\, dx
$$

## Usar

**A temperatura de uma tarde foi $T(t) = 20 + 6t - t^2$ graus, de $t = 0$ a $t = 6$ horas. Qual foi a média?**

### 1. Integre

$\left[20t + 3t^2 - \frac{t^3}{3}\right]_0^6 = 120 + 108 - 72$

### 2. Resultado

$156$ grau-horas

### 3. Divida

$\frac{156}{6} = 26$

### 4. Responda

Média de **26 °C**

Nas pontas fazia 20 °C, e no pico, 29. A média das pontas seria 20. Longe da verdade.

**Em que hora fez exatamente 26?** $6t - t^2 = 6$ dá $t = 3 \pm \sqrt{3}$: perto de 1,27 e 4,73. O teorema prometia ao menos um.

## Por que é verdade

A média está entre o menor valor $m$ e o maior $M$. Uma função contínua passa por **tudo** o que há entre eles, pelo [valor intermediário](/conceitos/teorema-do-valor-intermediario). Logo, passa pela média.

> [!nao] Média das pontas
>
> $\frac{f(a) + f(b)}{2}$ só funciona em **retas**. Uma função pode começar e terminar em zero e passar o caminho todo lá em cima.

> [!atencao] Precisa ser contínua
>
> Um degrau que vale 0 na primeira metade e 10 na segunda tem média 5 e **nunca** vale 5.

## O outro teorema do valor médio

Os dois são o mesmo, em línguas diferentes. Se $F$ é a antiderivada de $f$:

$$
f(c) = \frac{F(b) - F(a)}{b - a}
$$

À esquerda, $F'(c)$. É o [teorema do valor médio](/conceitos/teorema-do-valor-medio) para $F$. Em português: a média da velocidade é a distância dividida pelo tempo.

## Indo mais fundo: 127 ou 180 volts?

A tensão da tomada é uma onda: $V(t) = 180\operatorname{sen}(\omega t)$, em volts. A média em uma volta completa é **zero**: metade positiva, metade negativa. Mas a lâmpada acende. Zero não é um bom resumo.

O que aquece a lâmpada depende do **quadrado** da tensão. Então tire a média do quadrado e, no fim, a raiz:

$$
V_{\text{eficaz}} = \sqrt{\frac{1}{T}\int_0^T V(t)^2\, dt} = \frac{180}{\sqrt{2}} \approx 127
$$

A média de $\operatorname{sen}^2$ em uma volta é $\frac{1}{2}$, e daí vem o $\sqrt{2}$. Quando a etiqueta diz **127 V**, é essa média especial. O pico, na verdade, passa de **180**. Ela se chama média quadrática, ou RMS, e aparece em som, em eletricidade e no desvio-padrão da estatística, sempre que positivos e negativos não podem se cancelar.

## Treine

**1.** Valor médio de $f(x) = x^2$ em $[0, 3]$.

> [!resposta] Ver a resposta
>
> $\frac{1}{3} \cdot 9 = 3$.

**2.** Em que $c$ ele é atingido?

> [!resposta] Ver a resposta
>
> $c^2 = 3$: $c = \sqrt{3} \approx 1,73$.

**3.** Valor médio de $\operatorname{sen} x$ em $[0, \pi]$.

> [!resposta] Ver a resposta
>
> $\frac{2}{\pi} \approx 0,64$.
