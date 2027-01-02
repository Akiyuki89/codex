> [!definicao]
>
> A **astroide** de tamanho $a$ é a curva

$$
x^{2/3} + y^{2/3} = a^{2/3}
$$

ou, com parâmetro, $x = a\cos^3 t$ e $y = a\operatorname{sen}^3 t$.

> [!analogia] A escada que escorrega
>
> Uma escada apoiada na parede começa a escorregar. Tire uma foto por segundo e ponha todas uma sobre a outra. As escadas são retas, e o espaço que elas **não** cobrem tem a borda curva. Essa borda é um quarto de astroide.

```figura
titulo: Escorregue a escada
plano: -0.6 5.6 -0.6 5.6
altura: igual
controle: g 1 89 50 2
leitura: a ponta no chão está a {5*cos(g*pi/180)}, a da parede a {5*sen(g*pi/180)}. A escada mede sempre 5
parametrica verde: 5*cos(t)^3 5*sen(t)^3 0 1.5708
segmento neutro: 4.924 0 0 0.868
segmento neutro: 4.33 0 0 2.5
segmento neutro: 2.5 0 0 4.33
segmento neutro: 0.868 0 0 4.924
segmento lilas: 5*cos(g*pi/180) 0 0 5*sen(g*pi/180)
ponto ambar: 5*cos(g*pi/180)^3 5*sen(g*pi/180)^3
```

Por que a escada encosta nela? Ache a reta tangente e veja onde ela corta os eixos:

```conta
A tangente é a escada
x' = -3a\cos^2 t\operatorname{sen}t \qquad y' = 3a\operatorname{sen}^2 t\cos t | derive as duas
\frac{y'}{x'} = -\frac{\operatorname{sen}t}{\cos t} | a inclinação da tangente
y - a\operatorname{sen}^3 t = -\frac{\operatorname{sen}t}{\cos t}(x - a\cos^3 t) | a reta pelo ponto
y = 0: \quad x = a\cos^3 t + a\operatorname{sen}^2 t\cos t | onde ela corta o chão
x = a\cos t(\cos^2 t + \operatorname{sen}^2 t) = a\cos t | o parêntese vale 1
x = 0: \quad y = a\operatorname{sen}t | na parede, a mesma conta
\sqrt{a^2\cos^2 t + a^2\operatorname{sen}^2 t} = a | a distância entre os dois cortes: **sempre** $a$
```

O pedaço da tangente entre o chão e a parede tem sempre o mesmo tamanho. É a escada, em todas as posições.

## Ir de uma forma à outra

### 1. Eleve a dois terços

$x^{2/3} = a^{2/3}\cos^2 t$ e $y^{2/3} = a^{2/3}\operatorname{sen}^2 t$

### 2. Some

$a^{2/3}(\cos^2 t + \operatorname{sen}^2 t) = a^{2/3}$ ✓

Pontos fáceis: $(a, 0)$, $(0, a)$, e em $t = 45°$, $\left(\frac{a\sqrt{2}}{4}, \frac{a\sqrt{2}}{4}\right)$: só $0,35a$ para cada lado.

```conta
O ponto do meio, com $a = 4$
x = 4\cos^3 45° = 4 \cdot \left(\tfrac{\sqrt{2}}{2}\right)^3 | $\cos 45° = \frac{\sqrt{2}}{2}$
x = 4 \cdot \frac{2\sqrt{2}}{8} = \sqrt{2} \approx 1,41 | $(\sqrt{2})^3 = 2\sqrt{2}$
x^{2/3} = 2^{1/3} \approx 1,26 | agora confira na outra forma
1,26 + 1,26 = 2,52 \approx 4^{2/3} | os dois lados: **bate**
```

> [!nao] O expoente faz a curva entrar
>
> Com expoente 2, círculo. Com 1, losango. Com $\frac{2}{3}$, a curva **afunda** para dentro. Quanto menor o expoente, mais espinhuda.

```figura
titulo: O expoente escolhe a forma
plano: -1.7 1.7 -1.4 1.4
altura: igual
controle: p 0.5 6 0.6667 0.0834
leitura: |x|^p + |y|^p = 1, com p = {p}
nivel verde: abs(x)^p+abs(y)^p 1
```

## É também uma roda na roda

É a [hipocicloide](/conceitos/epicicloides-e-hipocicloides) de $\frac{R}{r} = 4$.

```conta
A prova
R = a \qquad r = \frac{a}{4} | a roda de dentro é 4 vezes menor
R - r = \frac{3a}{4} \qquad \frac{R - r}{r} = 3 | os números da hipocicloide
x = \frac{3a}{4}\cos t + \frac{a}{4}\cos 3t | ponha na fórmula por dentro
\cos 3t = 4\cos^3 t - 3\cos t | o cosseno do triplo
x = \frac{3a}{4}\cos t + a\cos^3 t - \frac{3a}{4}\cos t | substitua e distribua o $\frac{a}{4}$
x = a\cos^3 t | os dois iguais se cancelam: é a astroide
```

## Medidas

| | |
| --- | --- |
| perímetro | $6a$ |
| área | $\frac{3}{8}\pi a^2$ |

A área é $\frac{3}{8}$ da do círculo em volta. O perímetro, sem $\pi$, é quase igual ao do círculo: $6a$ contra $6,28a$.

```conta
O perímetro
(x')^2 + (y')^2 = 9a^2\cos^2 t\operatorname{sen}^2 t(\cos^2 t + \operatorname{sen}^2 t) | os quadrados das derivadas, com o fator comum
\text{passo} = 3a\cos t\operatorname{sen}t\,dt | a raiz, no primeiro quarto
\int_0^{\pi/2}3a\cos t\operatorname{sen}t\,dt = \left[\frac{3a\operatorname{sen}^2 t}{2}\right]_0^{\pi/2} | a derivada de $\operatorname{sen}^2 t$ é $2\operatorname{sen}t\cos t$
= \frac{3a}{2} | um quarto da curva
4 \cdot \frac{3a}{2} = 6a | os quatro quartos
```

```conta
A área
4\int y\,dx = 4\int_0^{\pi/2}a\operatorname{sen}^3 t \cdot 3a\cos^2 t\operatorname{sen}t\,dt | quatro vezes a área de um quarto
= 12a^2\int_0^{\pi/2}\operatorname{sen}^4 t\cos^2 t\,dt | junte os senos
\int_0^{\pi/2}\operatorname{sen}^4 t\cos^2 t\,dt = \frac{\pi}{32} | uma integral de tabela
12a^2 \cdot \frac{\pi}{32} = \frac{3}{8}\pi a^2 | simplifique por 4
```

## A escada no corredor

Levar uma escada por um **canto** entre dois corredores de larguras $p$ e $q$: qual a maior que passa? Ela varre uma astroide, e o canto da parede não pode ficar dentro. A resposta:

$$
L = \left(p^{2/3} + q^{2/3}\right)^{3/2}
$$

```conta
De onde vem
L(\alpha) = \frac{p}{\cos\alpha} + \frac{q}{\operatorname{sen}\alpha} | a escada que encosta no canto e nas duas paredes, no ângulo $\alpha$
L' = \frac{p\operatorname{sen}\alpha}{\cos^2\alpha} - \frac{q\cos\alpha}{\operatorname{sen}^2\alpha} = 0 | o aperto é onde $L$ é **menor**
\tan^3\alpha = \frac{q}{p} \;\Rightarrow\; \tan\alpha = \frac{q^{1/3}}{p^{1/3}} | junte senos de um lado e cossenos do outro
\cos\alpha = \frac{p^{1/3}}{h} \quad \operatorname{sen}\alpha = \frac{q^{1/3}}{h} | triângulo com esses catetos: $h^2 = p^{2/3} + q^{2/3}$
L = h\,p^{2/3} + h\,q^{2/3} = h \cdot h^2 = h^3 | ponha de volta: $p : p^{1/3} = p^{2/3}$
L = \left(p^{2/3} + q^{2/3}\right)^{3/2} | porque $h$ é a raiz do parêntese
```

**Corredores de 1 m e 1 m:** $(1 + 1)^{3/2} = 2^{3/2} \approx 2,83$ m, deitada.

**De 1 m e 8 m:** $8^{2/3} = 4$, então $(1 + 4)^{1,5} = 5\sqrt{5} \approx 11,2$ m. Confira pelo ângulo: $\tan\alpha = 2$ dá $\frac{1}{\cos\alpha} = \sqrt{5}$ e $\frac{8}{\operatorname{sen}\alpha} = 4\sqrt{5}$, que somam $5\sqrt{5}$.

> [!sim] Portas de ônibus
>
> A porta que dobra ao abrir tem as pontas guiadas por trilhos, como a escada. O degrau só precisa ficar fora da curva que ela varre: bem menos espaço que uma porta comum, que varre um quarto de círculo.

## Treine

**1.** Ponto da astroide de $a = 8$ com $x = 1$, no primeiro quadrante.

> [!resposta] Ver a resposta
>
> $8^{2/3} = (\sqrt[3]{8})^2 = 4$ e $1^{2/3} = 1$.
>
> $1 + y^{2/3} = 4$, então $y^{2/3} = 3$.
>
> $y = 3^{3/2} = 3\sqrt{3} \approx 5,2$.

**2.** Perímetro da astroide de $a = 5$.

> [!resposta] Ver a resposta
>
> O perímetro é $6a = 6 \cdot 5 = 30$.

**3.** Maior escada pelo canto de corredores de 8 e 27 (em decímetros).

> [!resposta] Ver a resposta
>
> $8^{2/3} = 4$ e $27^{2/3} = 9$.
>
> $L = (4 + 9)^{3/2} = 13\sqrt{13}$.
>
> $\approx 46,9$ decímetros, ou 4,69 m.
