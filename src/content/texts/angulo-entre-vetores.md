> [!definicao]
>
> O **ângulo** $\theta$ entre dois vetores não nulos sai do produto escalar:

$$
\cos\theta = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\, \lVert \vec{v} \rVert}
$$

> [!analogia] Dois amigos com o mesmo gosto
>
> Um dá nota de 1 a 5, o outro de 1 a 100. Os números são muito diferentes, mas os dois gostam das **mesmas** músicas. Para comparar gosto, é preciso descontar o tamanho das notas. Dividir pelos módulos faz isso: sobra só a **direção**, e o cosseno diz o quanto as duas combinam.

```figura
titulo: O tamanho não interfere no ângulo
plano: -4.4 5 -0.8 4.6
altura: igual
controle: g 5 175 60 1
controle: m 1 4 2.5 0.25
leitura: cos = {cos(g*pi/180)}   ângulo = {g}°
arco ambar: 0 0 0.8 0 g
seta verde: 0 0 4 0
seta lilas: 0 0 m*cos(g*pi/180) m*sen(g*pi/180)
```

## Passo a passo

**$\vec{u} = (3, 4)$ e $\vec{v} = (5, 0)$.**

### 1. Produto escalar

$3 \cdot 5 + 4 \cdot 0 = 15$

### 2. Os tamanhos

$5$ e $5$

### 3. Divida

$\cos\theta = \frac{15}{25} = 0,6$

### 4. Arco cosseno

$\theta \approx 53°$

O último passo usa o [arco cosseno](/conceitos/funcoes-trigonometricas-inversas): a tecla $\cos^{-1}$ da calculadora.

## Ângulos para reconhecer

| $\cos\theta$ | $\theta$ | As setas |
| --- | --- | --- |
| $1$ | $0°$ | mesmo rumo |
| $\approx 0,71$ | $45°$ | |
| $0,5$ | $60°$ | |
| $0$ | $90°$ | perpendiculares |
| $-0,5$ | $120°$ | |
| $-1$ | $180°$ | opostas |

## Um exemplo com ângulo grande

**$\vec{u} = (1, 2)$ e $\vec{v} = (-3, 1)$.** O produto é $-3 + 2 = -1$. Os módulos são $\sqrt{5}$ e $\sqrt{10}$.

$$
\cos\theta = \frac{-1}{\sqrt{50}} \approx -0,14 \quad\Rightarrow\quad \theta \approx 98°
$$

O cosseno negativo já avisava: mais de 90°.

> [!nao] O cosseno passou de 1?
>
> Há erro de conta. Ele fica **sempre** entre $-1$ e $1$. O culpado mais comum é esquecer uma das raízes no denominador.

## Ângulo de dentro de um triângulo

**No triângulo $A = (0, 0)$, $B = (4, 0)$, $C = (1, 3)$, quanto mede o ângulo em $B$?**

As duas setas precisam **sair de $B$**: $\overrightarrow{BA} = (-4, 0)$ e $\overrightarrow{BC} = (-3, 3)$.

$$
\cos\theta = \frac{12}{4 \cdot \sqrt{18}} \approx 0,71 \quad\Rightarrow\quad \theta = 45°
$$

> [!nao] Setas em fila dão o ângulo errado
>
> Usar $\overrightarrow{AB}$ e $\overrightarrow{BC}$ dá 135°, o ângulo de **fora**. As duas setas têm de sair do mesmo vértice.

## Precisa mesmo do ângulo?

Muitas vezes, não. O cosseno sozinho já serve de nota: perto de 1, muito parecidos; perto de 0, nada a ver. Buscadores e sistemas de recomendação usam essa nota para comparar textos, transformados em listas de números. O nome é [similaridade do cosseno](/conceitos/similaridade-do-cosseno).

> [!sim] E para que lado?
>
> O ângulo daqui não diz se é horário ou anti-horário: vai de 0° a 180° e acabou. Para saber o lado, use o sinal de $ad - bc$, a conta em xis dos [três pontos alinhados](/conceitos/tres-pontos-alinhados).

## Treine

**1.** Ângulo entre $(1, 0)$ e $(1, 1)$.

> [!resposta] Ver a resposta
>
> $\cos\theta = \frac{1}{\sqrt{2}}$, então $45°$.

**2.** Ângulo entre $(2, 3)$ e $(-6, 4)$.

> [!resposta] Ver a resposta
>
> $-12 + 12 = 0$: $90°$. Nem precisou dos módulos.

**3.** $\vec{u} \cdot \vec{v} = -10$, com módulos 4 e 5. Qual é o ângulo?

> [!resposta] Ver a resposta
>
> $\cos\theta = -0,5$, então $120°$.
