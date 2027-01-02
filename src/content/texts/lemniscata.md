> [!definicao]
>
> A **lemniscata de Bernoulli** é o conjunto dos pontos em que o **produto** das distâncias aos focos $(\pm c, 0)$ vale $c^2$. Em [polares](/conceitos/coordenadas-polares), com $a = c\sqrt{2}$:

$$
r^2 = a^2\cos 2\theta
$$

> [!analogia] Duas fogueiras
>
> Em volta de uma fogueira, as linhas de mesmo calor são círculos. Acenda duas, afastadas. Perto de cada uma, círculos. Muito longe, um oval em volta das duas. E entre um caso e outro há **uma** linha que faz a passagem: um oito deitado.

```figura
titulo: Do ovo ao oito, e a dois
plano: -4 4 -2.6 2.6
altura: igual
controle: k 0.6 2.4 1 0.1
leitura: distâncias multiplicadas = {2.56*k}. Em 2,56, a lemniscata
nivel verde: ((x-1.6)^2+y^2)*((x+1.6)^2+y^2) (2.56*k)^2
ponto ambar: -1.6 0
ponto ambar: 1.6 0
```

São as **ovais de Cassini**. Na elipse, soma. Na hipérbole, diferença. No círculo de Apolônio, divisão. Aqui, multiplicação.

## Da regra à equação

### 1. O produto

$[(x - c)^2 + y^2] \cdot [(x + c)^2 + y^2] = c^4$

### 2. Expanda

$(x^2 + y^2)^2 = 2c^2(x^2 - y^2)$

### 3. Em polares

$r^4 = 2c^2r^2\cos 2\theta$

### 4. Simplifique

$r^2 = a^2\cos 2\theta$, com $a^2 = 2c^2$

O passo 2 é o mais trabalhoso. Chame $s = x^2 + y^2 + c^2$:

```conta
Expandir sem se perder
(x - c)^2 + y^2 = s - 2cx | abra o quadrado: só o do meio tem $x$ sozinho
(x + c)^2 + y^2 = s + 2cx | o outro, com o sinal trocado
(s - 2cx)(s + 2cx) = s^2 - 4c^2x^2 | produto da soma pela diferença
s^2 = (x^2 + y^2)^2 + 2c^2(x^2 + y^2) + c^4 | abra o $s$, separando o $c^2$
(x^2 + y^2)^2 + 2c^2(x^2 + y^2) + c^4 - 4c^2x^2 = c^4 | o produto vale $c^4$, e os dois $c^4$ cancelam
(x^2 + y^2)^2 = 4c^2x^2 - 2c^2x^2 - 2c^2y^2 | passe o resto para a direita
(x^2 + y^2)^2 = 2c^2(x^2 - y^2) | junte
```

```conta
Para polares
x^2 + y^2 = r^2 | a distância ao centro, ao quadrado
x^2 - y^2 = r^2(\cos^2\theta - \operatorname{sen}^2\theta) = r^2\cos 2\theta | com $x = r\cos\theta$ e $y = r\operatorname{sen}\theta$
r^4 = 2c^2r^2\cos 2\theta | ponha na equação
r^2 = 2c^2\cos 2\theta | divida por $r^2$
```

> [!nao] Só onde o cosseno é positivo
>
> $r^2$ não pode ser negativo. Entre 45° e 135° não há curva nenhuma. Por isso o oito é deitado, preso entre as retas $y = \pm x$.

## Desenhar

Pontas em $(\pm a, 0)$. Em 30°, $r = a\sqrt{\frac{1}{2}} \approx 0,71a$. Em 45°, zero: passa pela origem, e **cruza a si mesma** em ângulo reto.

```conta
Conferir o produto das distâncias, com $c = 1$
a = \sqrt{2} \approx 1,414 | $a = c\sqrt{2}$
(1,414;\; 0): \quad 0,414 \cdot 2,414 \approx 1 | a ponta: distâncias até $(1, 0)$ e $(-1, 0)$
\theta = 30°: \quad r^2 = 2 \cdot \tfrac{1}{2} = 1 | $\cos 60° = \frac{1}{2}$
(0,866;\; 0,5) | o ponto
0,518 \cdot 1,932 \approx 1 | o mesmo produto: $c^2$
```

Com parâmetro, para o computador:

$$
x = \frac{a\cos t}{1 + \operatorname{sen}^2 t} \qquad y = \frac{a\operatorname{sen}t\cos t}{1 + \operatorname{sen}^2 t}
$$

## Área e comprimento

A área de cada laço é $\frac{a^2}{2}$; as duas juntas, $a^2$: um **quadrado** de lado $a$. Uma curva redonda com área sem $\pi$.

```conta
A área de um laço
\frac{1}{2}\int_{-45°}^{45°}r^2\,d\theta = \frac{1}{2}\int_{-\pi/4}^{\pi/4}a^2\cos 2\theta\,d\theta | o laço da direita vai de $-45°$ a $45°$
= \frac{a^2}{2}\left[\frac{\operatorname{sen}2\theta}{2}\right]_{-\pi/4}^{\pi/4} | a antiderivada
= \frac{a^2}{2}\left(\frac{1}{2} + \frac{1}{2}\right) | $\operatorname{sen}90° = 1$ e $\operatorname{sen}(-90°) = -1$
= \frac{a^2}{2} | os dois laços: $a^2$
```

O comprimento é $5,244a$, e não tem fórmula com as funções comuns. Estudá-lo levou Gauss e Euler às integrais **elípticas**, e delas nasceu uma parte da matemática usada hoje em criptografia. Um simples oito.

## Prima da hipérbole

Troque $r$ por $\frac{1}{r}$ em $r^2 = \cos 2\theta$: vira $r^2\cos 2\theta = 1$, que é $x^2 - y^2 = 1$. A lemniscata é a [hipérbole equilátera](/conceitos/hiperbole-equilatera) vista do avesso, com o infinito dobrado para o centro.

```conta
Do avesso
r^2 = \cos 2\theta \;\to\; \frac{1}{r^2} = \cos 2\theta | troque $r$ por $\frac{1}{r}$
r^2\cos 2\theta = 1 | multiplique por $r^2$
r^2\cos^2\theta - r^2\operatorname{sen}^2\theta = 1 | abra o $\cos 2\theta$
x^2 - y^2 = 1 | a hipérbole equilátera
```

> [!sim] O símbolo do infinito
>
> O ∞ é de John Wallis, de 1655; a curva de Bernoulli, de 1694. Ninguém sabe se há parentesco. *Lemniscus*, em latim, é uma fita com laço.

> [!atencao] O sol também faz um oito
>
> Fotografe o sol à mesma hora durante um ano e junte as fotos: sai um oito em pé, torto, o **analema**. Parece lemniscata, e a causa é outra: a inclinação da Terra e a órbita elíptica.

## Treine

**1.** Em $r^2 = 9\cos 2\theta$, até onde vão as pontas?

> [!resposta] Ver a resposta
>
> O maior $r^2$ é com $\cos 2\theta = 1$: $r^2 = 9$.
>
> $r = 3$: as pontas vão até $\pm 3$.

**2.** Área total dela.

> [!resposta] Ver a resposta
>
> As duas partes juntas têm área $a^2$.
>
> $a^2 = 9$: a área é $9$.

**3.** Onde estão os focos?

> [!resposta] Ver a resposta
>
> $a^2 = 2c^2$, então $9 = 2c^2$ e $c^2 = 4,5$.
>
> $c = \frac{3}{\sqrt{2}} \approx 2,12$: em $(\pm 2,12;\; 0)$.
