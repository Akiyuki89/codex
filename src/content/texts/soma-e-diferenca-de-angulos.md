> [!definicao]
>
> Se você gira $a$ e depois gira mais $b$, onde vai parar? As **fórmulas da soma** respondem usando só o seno e o cosseno de cada ângulo separado.

$$
\operatorname{sen}(a + b) = \operatorname{sen} a \cos b + \cos a \operatorname{sen} b
$$

$$
\cos(a + b) = \cos a \cos b - \operatorname{sen} a \operatorname{sen} b
$$

> [!analogia] A escada em cima da rampa
>
> Uma rampa inclinada de $a$. **Sobre ela**, uma escada inclinada de $b$ em relação à rampa. Quanto o topo está acima do chão? Uma parte da altura vem de ter **andado pela rampa**, e outra, de ter **subido a partir dela**. São as duas parcelas da fórmula.

```figura
titulo: A altura total tem dois pedaços
plano: -0.35 1.65 -0.15 1.25
altura: igual
eixos: nenhum
segmento neutro: 0 0 1.4 0
arco verde: 0 0 0.35 0 30 | a @ 0.45 0.11
tracejado neutro: 0 0 0.95*cos(pi/6) 0.95*sen(pi/6)
passo: Um segmento de tamanho 1, girado de a + b.
segmento ambar: 0 0 cos(65*pi/180) sen(65*pi/180) | 1 @ 0.12 0.52
arco lilas: 0 0 0.25 30 65 | b @ 0.27 0.3
passo: Ande cos b pela rampa. Isso já subiu sen a · cos b.
segmento neutro: 0 0 cos(65*pi/180) sen(65*pi/180)
arco lilas: 0 0 0.25 30 65 | b @ 0.27 0.3
segmento verde: 0 0 cos(35*pi/180)*cos(pi/6) cos(35*pi/180)*sen(pi/6)
tracejado verde: cos(35*pi/180)*cos(pi/6) 0 cos(35*pi/180)*cos(pi/6) cos(35*pi/180)*sen(pi/6) | sen a · cos b @ 1.08 0.2
passo: Vire 90° e suba sen b. Isso acrescenta cos a · sen b.
segmento neutro: 0 0 cos(65*pi/180) sen(65*pi/180)
arco lilas: 0 0 0.25 30 65 | b @ 0.27 0.3
segmento verde: 0 0 cos(35*pi/180)*cos(pi/6) cos(35*pi/180)*sen(pi/6)
tracejado verde: cos(35*pi/180)*cos(pi/6) 0 cos(35*pi/180)*cos(pi/6) cos(35*pi/180)*sen(pi/6) | sen a · cos b @ 1.08 0.2
segmento lilas: cos(35*pi/180)*cos(pi/6) cos(35*pi/180)*sen(pi/6) cos(65*pi/180) sen(65*pi/180)
tracejado lilas: cos(35*pi/180)*cos(pi/6) cos(35*pi/180)*sen(pi/6) cos(35*pi/180)*cos(pi/6) sen(65*pi/180) | cos a · sen b @ 1.1 0.72
```

```conta
A altura, lida na figura
\text{andar pela rampa: } \cos b | o segmento de tamanho 1, visto da rampa, avança $\cos b$
\text{isso sobe } \operatorname{sen} a \cdot \cos b | a rampa tem inclinação $a$: hipotenusa vezes seno
\text{sair da rampa: } \operatorname{sen} b | em um ângulo reto com ela
\text{isso sobe } \cos a \cdot \operatorname{sen} b | esse pedaço faz ângulo $a$ com a **vertical**
\operatorname{sen}(a + b) = \operatorname{sen} a\cos b + \cos a\operatorname{sen} b | some as duas subidas
```

## Primeiro, o que NÃO vale

> [!nao] O seno não se distribui
>
> $\operatorname{sen}(30° + 60°) = \operatorname{sen} 90° = 1$. Mas $\operatorname{sen} 30° + \operatorname{sen} 60° = 0,5 + 0,87 = 1,37$, maior do que qualquer seno pode ser. “sen” não é um número que multiplica o parêntese.

Pela fórmula certa: $\frac{1}{2} \cdot \frac{1}{2} + \frac{\sqrt{3}}{2} \cdot \frac{\sqrt{3}}{2} = \frac{1}{4} + \frac{3}{4} = 1$.

```conta
De onde vem a da tangente
\tg(a + b) = \frac{\operatorname{sen} a\cos b + \cos a\operatorname{sen} b}{\cos a\cos b - \operatorname{sen} a\operatorname{sen} b} | seno da soma sobre cosseno da soma
\frac{\operatorname{sen} a\cos b}{\cos a\cos b} = \tg a \quad \frac{\cos a\operatorname{sen} b}{\cos a\cos b} = \tg b | divida cada termo por $\cos a\cos b$: em cima
\frac{\cos a\cos b}{\cos a\cos b} = 1 \quad \frac{\operatorname{sen} a\operatorname{sen} b}{\cos a\cos b} = \tg a\tg b | e embaixo
\tg(a + b) = \frac{\tg a + \tg b}{1 - \tg a\tg b} | monte de novo
```

## As seis fórmulas são três

| Função | Fórmula |
| --- | --- |
| seno | $\operatorname{sen} a \cos b \pm \cos a \operatorname{sen} b$ |
| cosseno | $\cos a \cos b \mp \operatorname{sen} a \operatorname{sen} b$ |
| tangente | $\dfrac{\tg a \pm \tg b}{1 \mp \tg a \tg b}$ |

Use o sinal de **cima** para $a + b$ e o de **baixo** para $a - b$.

> [!sim] Uma cantiga
>
> O **seno mistura** e **mantém** o sinal: sen-cos, cos-sen. O **cosseno separa** e **troca** o sinal: cos-cos, sen-sen.

## Usar: ângulos novos com valores exatos

**$\operatorname{sen} 75°$.** Quebre em $45° + 30°$:

```conta
Seno de $75°$
\operatorname{sen} 45°\cos 30° + \cos 45°\operatorname{sen} 30° | a fórmula, com $a = 45°$ e $b = 30°$
= \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2} \cdot \frac{1}{2} | os ângulos notáveis
= \frac{\sqrt{6}}{4} + \frac{\sqrt{2}}{4} = \frac{\sqrt{6} + \sqrt{2}}{4} | multiplique e junte
\approx \frac{2,449 + 1,414}{4} \approx 0,966 | em decimal: perto de 1, como se espera
```

**$\cos 105°$.** Quebre em $60° + 45°$ e lembre do sinal trocado:

```conta
Cosseno de $105°$
\cos 60°\cos 45° - \operatorname{sen} 60°\operatorname{sen} 45° | no cosseno, soma vira menos
= \frac{1}{2} \cdot \frac{\sqrt{2}}{2} - \frac{\sqrt{3}}{2} \cdot \frac{\sqrt{2}}{2} | os ângulos notáveis
= \frac{\sqrt{2} - \sqrt{6}}{4} \approx -0,259 | negativo: $105°$ está no 2.º quadrante
```

**$\tg 15°$.** Quebre em $45° - 30°$:

```conta
Tangente de $15°$
\frac{\tg 45° - \tg 30°}{1 + \tg 45°\tg 30°} = \frac{1 - \frac{\sqrt{3}}{3}}{1 + \frac{\sqrt{3}}{3}} | diferença: menos em cima, mais embaixo
= \frac{3 - \sqrt{3}}{3 + \sqrt{3}} | multiplique em cima e embaixo por 3
= \frac{(3 - \sqrt{3})^2}{(3 + \sqrt{3})(3 - \sqrt{3})} | multiplique pelo parceiro, $3 - \sqrt{3}$
= \frac{9 - 6\sqrt{3} + 3}{9 - 3} = \frac{12 - 6\sqrt{3}}{6} | abra os dois produtos
= 2 - \sqrt{3} \approx 0,268 | divida por 6
```

## Usar: conferir o que você já sabe

As reduções do círculo saem daqui:

$$
\operatorname{sen}(180° - x) = \underbrace{\operatorname{sen} 180°}_{0} \cos x - \underbrace{\cos 180°}_{-1} \operatorname{sen} x = \operatorname{sen} x
$$

Faça o mesmo com $\cos(90° - x)$:

$$
\cos(90° - x) = \underbrace{\cos 90°}_{0}\cos x + \underbrace{\operatorname{sen} 90°}_{1}\operatorname{sen} x = \operatorname{sen} x
$$

É a frase do **co**sseno.

## Usar: girar um ponto

Um ponto está em $(x, y)$. Gire-o de um ângulo $\theta$ em volta do zero. O novo endereço é:

$$
x' = x\cos \theta - y\operatorname{sen} \theta \qquad\qquad y' = x\operatorname{sen} \theta + y\cos \theta
$$

São as fórmulas da soma, multiplicadas pela distância até o centro. **Toda** imagem que gira em uma tela, de um ícone a um jogo em 3D, passa por essas duas linhas.

```conta
De onde saem, e um giro completo
x = r\cos a \quad y = r\operatorname{sen} a | o ponto, com distância $r$ e ângulo $a$
x' = r\cos(a + \theta) = r\cos a\cos\theta - r\operatorname{sen} a\operatorname{sen}\theta | gire $\theta$ e abra o cosseno da soma
x' = x\cos\theta - y\operatorname{sen}\theta | troque $r\cos a$ por $x$ e $r\operatorname{sen} a$ por $y$
(3, 1) \text{ girado de } 90°: \; x' = 3 \cdot 0 - 1 \cdot 1 = -1 | um exemplo com números
y' = 3 \cdot 1 + 1 \cdot 0 = 3 | pela outra fórmula
3^2 + 1^2 = 10 = (-1)^2 + 3^2 | o ponto foi para $(-1, 3)$, à mesma distância do centro
```

## Indo mais fundo: a prova

Ponha dois pontos no círculo, nos ângulos $a$ e $b$, e calcule a distância entre eles de dois jeitos.

**Pelas coordenadas**, com Pitágoras, abrindo os quadrados e usando a relação fundamental duas vezes:

```conta
A distância pelas coordenadas
d^2 = (\cos a - \cos b)^2 + (\operatorname{sen} a - \operatorname{sen} b)^2 | Pitágoras entre os dois pontos
\cos^2 a - 2\cos a\cos b + \cos^2 b | o primeiro quadrado, aberto
\operatorname{sen}^2 a - 2\operatorname{sen} a\operatorname{sen} b + \operatorname{sen}^2 b | o segundo
\cos^2 a + \operatorname{sen}^2 a = 1 \quad \cos^2 b + \operatorname{sen}^2 b = 1 | junte os quadrados de cada ângulo
d^2 = 2 - 2(\cos a\cos b + \operatorname{sen} a\operatorname{sen} b) | $1 + 1$, e o $-2$ em evidência
```

**Pela lei dos cossenos**, no triângulo de lados 1 e 1 com ângulo $a - b$ entre eles:

$$
d^2 = 1 + 1 - 2\cos(a - b)
$$

As duas são iguais. Tire o 2, divida por $-2$, e fica:

$$
\cos(a - b) = \cos a \cos b + \operatorname{sen} a \operatorname{sen} b
$$

As outras saem dessa.

```conta
O cosseno da soma e o seno da soma
\cos(a + b) = \cos(a - (-b)) | somar $b$ é tirar $-b$
= \cos a\cos b - \operatorname{sen} a\operatorname{sen} b | $\cos(-b) = \cos b$ e $\operatorname{sen}(-b) = -\operatorname{sen} b$
\operatorname{sen}(a + b) = \cos\big((90° - a) - b\big) | seno é o cosseno do complementar
= \cos(90° - a)\cos b + \operatorname{sen}(90° - a)\operatorname{sen} b | a fórmula provada acima
= \operatorname{sen} a\cos b + \cos a\operatorname{sen} b | os complementares trocam seno e cosseno
```

## Treine

**1.** Calcule o valor exato de $\cos 15°$.

> [!resposta] Ver a resposta
>
> $\cos(45° - 30°) = \cos 45°\cos 30° + \operatorname{sen} 45°\operatorname{sen} 30°$.
>
> $= \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2} \cdot \frac{1}{2}$ = **$\frac{\sqrt{6} + \sqrt{2}}{4}$** $\approx 0,966$.
>
> É igual a $\operatorname{sen} 75°$, porque são complementares.

**2.** Quanto é $\operatorname{sen} 20° \cos 10° + \cos 20° \operatorname{sen} 10°$?

> [!resposta] Ver a resposta
>
> É o seno da soma lido ao contrário, com $a = 20°$ e $b = 10°$.
>
> $\operatorname{sen}(20° + 10°) = \operatorname{sen} 30°$.
>
> **$\frac{1}{2}$**.

**3.** $\operatorname{sen} a = \frac{3}{5}$ e $\operatorname{sen} b = \frac{5}{13}$, os dois agudos. Quanto vale $\operatorname{sen}(a + b)$?

> [!resposta] Ver a resposta
>
> Os cossenos, positivos porque os ângulos são agudos: $\sqrt{1 - \frac{9}{25}} = \frac{4}{5}$ e $\sqrt{1 - \frac{25}{169}} = \frac{12}{13}$.
>
> $\frac{3}{5} \cdot \frac{12}{13} + \frac{4}{5} \cdot \frac{5}{13} = \frac{36}{65} + \frac{20}{65}$.
>
> **$\frac{56}{65}$** $\approx 0,86$.
