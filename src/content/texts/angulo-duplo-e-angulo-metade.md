> [!definicao]
>
> As fórmulas do **ângulo duplo** dão o seno e o cosseno de $2x$ a partir dos de $x$. As do **ângulo metade** fazem o caminho contrário.

$$
\operatorname{sen} 2x = 2\operatorname{sen} x\cos x \qquad\qquad \cos 2x = \cos^2 x - \operatorname{sen}^2 x
$$

> [!analogia] Girar duas vezes
>
> Gire a roda-gigante $20°$. Agora, mais $20°$. O segundo empurrão é igual ao primeiro, mas **rende menos altura**, porque você já está mais perto do topo. Dobrar o giro não dobra a altura. A fórmula diz quanto rende.

```figura
titulo: O dobro do ângulo, menos que o dobro da altura
plano: -0.5 1.75 -0.15 1.2
altura: igual
marcas: 0 0
arco neutro: 0 0 1 0 90
passo: Com 35°, a altura é 0,57.
segmento verde: 0 0 cos(35*pi/180) sen(35*pi/180)
segmento verde: cos(35*pi/180) 0 cos(35*pi/180) sen(35*pi/180) | 0,57 @ 1.2 0.25
arco ambar: 0 0 0.25 0 35 | 35° @ 0.42 0.1
passo: Com 70°, seria 1,14 se dobrasse. É só 0,94.
segmento neutro: 0 0 cos(35*pi/180) sen(35*pi/180)
segmento lilas: 0 0 cos(70*pi/180) sen(70*pi/180)
segmento lilas: cos(70*pi/180) 0 cos(70*pi/180) sen(70*pi/180) | 0,94 @ 0.58 0.6
arco ambar: 0 0 0.25 0 70
```

## De onde saem

Não são fórmulas novas. São as da [soma](/conceitos/soma-e-diferenca-de-angulos), com os dois ângulos **iguais**:

$$
\operatorname{sen}(x + x) = \operatorname{sen} x\cos x + \cos x\operatorname{sen} x = 2\operatorname{sen} x\cos x
$$

$$
\cos(x + x) = \cos x\cos x - \operatorname{sen} x\operatorname{sen} x = \cos^2 x - \operatorname{sen}^2 x
$$

E a tangente:

$$
\tg 2x = \frac{2\tg x}{1 - \tg^2 x}
$$

## As três roupas do cosseno

Na fórmula do cosseno, use a relação fundamental para trocar um dos quadrados:

| Forma | Boa quando |
| --- | --- |
| $\cos^2 x - \operatorname{sen}^2 x$ | você conhece os dois |
| $2\cos^2 x - 1$ | você só conhece o cosseno |
| $1 - 2\operatorname{sen}^2 x$ | você só conhece o seno |

**Exemplo.** $\operatorname{sen} x = \frac{1}{3}$. Então $\cos 2x = 1 - 2 \cdot \frac{1}{9} = \frac{7}{9}$. Nem foi preciso saber o quadrante.

> [!nao] Três erros parentes
>
> $\operatorname{sen} 2x$ não é $2\operatorname{sen} x$. $\cos 2x$ não é $2\cos x$. E não dá para cortar o 2 em $\frac{\operatorname{sen} 2x}{2}$, porque ele está **dentro** do seno.

## Usar: o dobro

**$\operatorname{sen} x = \frac{4}{5}$, com $x$ no 2º quadrante. Ache $\operatorname{sen} 2x$.**

### 1. O cosseno que falta

$\cos^2 x = 1 - \frac{16}{25} = \frac{9}{25}$

### 2. O sinal

No 2º quadrante: $\cos x = -\frac{3}{5}$

### 3. A fórmula

$2 \cdot \frac{4}{5} \cdot \left(-\frac{3}{5}\right)$

### 4. O resultado

$-\frac{24}{25}$

## A metade

Pegue $\cos 2x = 1 - 2\operatorname{sen}^2 x$ e isole o seno:

$$
\operatorname{sen}^2 x = \frac{1 - \cos 2x}{2} \qquad\qquad \cos^2 x = \frac{1 + \cos 2x}{2}
$$

Agora chame $2x$ de $\theta$. Então $x$ é a metade:

$$
\operatorname{sen}\frac{\theta}{2} = \pm\sqrt{\frac{1 - \cos \theta}{2}} \qquad\qquad \cos\frac{\theta}{2} = \pm\sqrt{\frac{1 + \cos \theta}{2}}
$$

> [!sim] Menos com seno, mais com cosseno
>
> Para lembrar, teste $\theta = 0$. O seno de 0 é 0, então precisa ser $1 - 1$.

> [!atencao] O sinal é do quadrante da metade
>
> Se $\theta = 300°$, a metade é $150°$, no 2º quadrante. O sinal sai de lá, e não do quadrante do $300°$.

**Exemplo.** $\operatorname{sen} 22,5°$ é a metade de $45°$:

$$
\sqrt{\frac{1 - \frac{\sqrt{2}}{2}}{2}} = \frac{\sqrt{2 - \sqrt{2}}}{2} \approx 0,383
$$

## Onde aparece

**Chutar mais longe.** A distância que uma bola alcança, sem contar o ar, é proporcional a $\operatorname{sen} 2\theta$, em que $\theta$ é o ângulo do chute. O maior valor do seno é 1, em $2\theta = 90°$. Logo, o melhor ângulo é **45°**. E chutes a $30°$ e a $60°$ caem no **mesmo lugar**, porque $\operatorname{sen} 60° = \operatorname{sen} 120°$.

```figura
titulo: 30° e 60° caem no mesmo ponto; 45° vai mais longe
plano: 0 1.15 0 0.45
altura: 230
marcas: 0 0
parametrica verde: 2*t*cos(pi/6)*sen(pi/6) 2*t*(1-t)*sen(pi/6)^2 0 1
parametrica lilas: 2*t*cos(pi/3)*sen(pi/3) 2*t*(1-t)*sen(pi/3)^2 0 1
parametrica ambar: t t*(1-t) 0 1
texto verde: 0.43 0.07 | 30°
texto ambar: 0.86 0.2 | 45°
texto lilas: 0.43 0.42 | 60°
```

## Indo mais fundo: o triplo e além

Repita a soma: $3x = 2x + x$. Abrindo tudo e trocando os cossenos ao quadrado:

$$
\operatorname{sen} 3x = 3\operatorname{sen} x - 4\operatorname{sen}^3 x \qquad\qquad \cos 3x = 4\cos^3 x - 3\cos x
$$

A do cosseno tem uma história. Ela liga a trigonometria às equações de grau 3, e é por ela que se prova que **não dá** para dividir um ângulo qualquer em três partes iguais só com régua sem marcas e compasso. Os gregos tentaram, e a prova de que era impossível veio só no século XIX.

## Treine

**1.** Se $\cos x = \frac{2}{3}$, quanto vale $\cos 2x$?

> [!resposta] Ver a resposta
>
> $2 \cdot \frac{4}{9} - 1 = -\frac{1}{9}$.

**2.** Quanto é $\operatorname{sen} 15° \cdot \cos 15°$?

> [!resposta] Ver a resposta
>
> Metade de $\operatorname{sen} 30°$: $\frac{1}{4}$.

**3.** Simplifique $\dfrac{\operatorname{sen} 2x}{1 + \cos 2x}$.

> [!resposta] Ver a resposta
>
> $\frac{2\operatorname{sen} x\cos x}{2\cos^2 x} = \tg x$. A forma $2\cos^2 x - 1$ cancelou o 1.
