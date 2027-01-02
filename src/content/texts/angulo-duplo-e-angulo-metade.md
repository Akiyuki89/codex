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

```conta
As três do dobro, com $a = b = x$
\operatorname{sen}(x + x) = \operatorname{sen} x\cos x + \cos x\operatorname{sen} x | seno da soma
\operatorname{sen} 2x = 2\operatorname{sen} x\cos x | as duas parcelas são iguais
\cos(x + x) = \cos x\cos x - \operatorname{sen} x\operatorname{sen} x | cosseno da soma
\cos 2x = \cos^2 x - \operatorname{sen}^2 x | escreva como quadrados
\tg 2x = \frac{\tg x + \tg x}{1 - \tg x\tg x} = \frac{2\tg x}{1 - \tg^2 x} | tangente da soma
```

Teste com $x = 30°$, em que o dobro é $60°$: $2 \cdot \frac{1}{2} \cdot \frac{\sqrt{3}}{2} = \frac{\sqrt{3}}{2}$ e $\frac{3}{4} - \frac{1}{4} = \frac{1}{2}$. São mesmo o seno e o cosseno de $60°$.

## As três roupas do cosseno

Na fórmula do cosseno, use a relação fundamental para trocar um dos quadrados:

```conta
Da primeira forma às outras
\cos 2x = \cos^2 x - \operatorname{sen}^2 x | a forma original
= \cos^2 x - (1 - \cos^2 x) = 2\cos^2 x - 1 | troque $\operatorname{sen}^2 x$ por $1 - \cos^2 x$
= (1 - \operatorname{sen}^2 x) - \operatorname{sen}^2 x = 1 - 2\operatorname{sen}^2 x | ou troque $\cos^2 x$ por $1 - \operatorname{sen}^2 x$
```

| Forma | Boa quando |
| --- | --- |
| $\cos^2 x - \operatorname{sen}^2 x$ | você conhece os dois |
| $2\cos^2 x - 1$ | você só conhece o cosseno |
| $1 - 2\operatorname{sen}^2 x$ | você só conhece o seno |

**Exemplo.** $\operatorname{sen} x = \frac{1}{3}$. Então $\cos 2x = 1 - 2 \cdot \left(\frac{1}{3}\right)^2 = 1 - \frac{2}{9} = \frac{7}{9}$. Nem foi preciso saber o quadrante.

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

```conta
Isolar os dois quadrados
\cos 2x = 1 - 2\operatorname{sen}^2 x | a forma que só tem seno
2\operatorname{sen}^2 x = 1 - \cos 2x | troque os dois de lado
\operatorname{sen}^2 x = \frac{1 - \cos 2x}{2} | divida por 2
\cos 2x = 2\cos^2 x - 1 | agora a forma que só tem cosseno
\cos^2 x = \frac{1 + \cos 2x}{2} | some 1 e divida por 2
```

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

```conta
Seno de $22,5°$
\operatorname{sen} 22,5° = +\sqrt{\frac{1 - \cos 45°}{2}} | $22,5°$ está no 1.º quadrante: positivo
= \sqrt{\frac{1 - \frac{\sqrt{2}}{2}}{2}} | troque o cosseno de $45°$
= \sqrt{\frac{2 - \sqrt{2}}{4}} | multiplique em cima e embaixo por 2
= \frac{\sqrt{2 - \sqrt{2}}}{2} | a raiz de 4 sai
\approx \frac{\sqrt{0,586}}{2} \approx \frac{0,765}{2} \approx 0,383 | em decimal
```

## Onde aparece

**Chutar mais longe.** A distância que uma bola alcança, sem contar o ar, é proporcional a $\operatorname{sen} 2\theta$, em que $\theta$ é o ângulo do chute. O maior valor do seno é 1, em $2\theta = 90°$. Logo, o melhor ângulo é **45°**. E chutes a $30°$ e a $60°$ caem no **mesmo lugar**, porque $\operatorname{sen} 60° = \operatorname{sen} 120°$.

```conta
De onde sai o $\operatorname{sen} 2\theta$
\text{altura: } v\operatorname{sen}\theta \cdot t - \frac{g t^2}{2} = 0 | a bola cai quando a altura volta a zero
t = \frac{2v\operatorname{sen}\theta}{g} | tire $t$ em evidência e isole o outro fator
\text{alcance} = v\cos\theta \cdot t | a velocidade para a frente vezes o tempo no ar
= \frac{v^2 \cdot 2\operatorname{sen}\theta\cos\theta}{g} = \frac{v^2\operatorname{sen} 2\theta}{g} | apareceu o seno do dobro
v = 20,\; \theta = 45°: \; \frac{400 \cdot 1}{10} = 40 | a 20 m/s, com $g \approx 10$: 40 m
\theta = 30° \text{ ou } 60°: \; 40 \cdot 0,866 \approx 34,6 | os dois caem antes, no mesmo ponto
```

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

```conta
O seno do triplo
\operatorname{sen}(2x + x) = \operatorname{sen} 2x\cos x + \cos 2x\operatorname{sen} x | seno da soma
= 2\operatorname{sen} x\cos^2 x + (1 - 2\operatorname{sen}^2 x)\operatorname{sen} x | abra os dobros
= 2\operatorname{sen} x(1 - \operatorname{sen}^2 x) + \operatorname{sen} x - 2\operatorname{sen}^3 x | troque $\cos^2 x$
= 2\operatorname{sen} x - 2\operatorname{sen}^3 x + \operatorname{sen} x - 2\operatorname{sen}^3 x | distribua
\operatorname{sen} 3x = 3\operatorname{sen} x - 4\operatorname{sen}^3 x | junte os parecidos
```

Teste com $30°$: $3 \cdot \frac{1}{2} - 4 \cdot \frac{1}{8} = 1$, e $\operatorname{sen} 90° = 1$. O mesmo caminho, começando pelo cosseno da soma, dá:

$$
\cos 3x = 4\cos^3 x - 3\cos x
$$

A do cosseno tem uma história. Ela liga a trigonometria às equações de grau 3, e é por ela que se prova que **não dá** para dividir um ângulo qualquer em três partes iguais só com régua sem marcas e compasso. Os gregos tentaram, e a prova de que era impossível veio só no século XIX.

## Treine

**1.** Se $\cos x = \frac{2}{3}$, quanto vale $\cos 2x$?

> [!resposta] Ver a resposta
>
> Só se conhece o cosseno: use $2\cos^2 x - 1$.
>
> $2 \cdot \left(\frac{2}{3}\right)^2 - 1 = \frac{8}{9} - \frac{9}{9}$.
>
> **$-\frac{1}{9}$**.

**2.** Quanto é $\operatorname{sen} 15° \cdot \cos 15°$?

> [!resposta] Ver a resposta
>
> $2\operatorname{sen} 15°\cos 15° = \operatorname{sen} 30° = \frac{1}{2}$.
>
> Falta o 2, então é a metade: $\frac{1}{2} \div 2$.
>
> **$\frac{1}{4}$**.

**3.** Simplifique $\dfrac{\operatorname{sen} 2x}{1 + \cos 2x}$.

> [!resposta] Ver a resposta
>
> Embaixo, use $\cos 2x = 2\cos^2 x - 1$: $1 + 2\cos^2 x - 1 = 2\cos^2 x$. O 1 se cancela.
>
> $\frac{2\operatorname{sen} x\cos x}{2\cos^2 x} = \frac{\operatorname{sen} x}{\cos x}$.
>
> **$\tg x$**.
