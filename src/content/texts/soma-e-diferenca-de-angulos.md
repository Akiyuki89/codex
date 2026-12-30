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

## Primeiro, o que NÃO vale

> [!nao] O seno não se distribui
>
> $\operatorname{sen}(30° + 60°) = \operatorname{sen} 90° = 1$. Mas $\operatorname{sen} 30° + \operatorname{sen} 60° = 0,5 + 0,87 = 1,37$, maior do que qualquer seno pode ser. “sen” não é um número que multiplica o parêntese.

Pela fórmula certa: $\frac{1}{2} \cdot \frac{1}{2} + \frac{\sqrt{3}}{2} \cdot \frac{\sqrt{3}}{2} = \frac{1}{4} + \frac{3}{4} = 1$.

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

$$
\operatorname{sen} 75° = \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2} + \frac{\sqrt{2}}{2} \cdot \frac{1}{2} = \frac{\sqrt{6} + \sqrt{2}}{4}
$$

**$\cos 105°$.** Quebre em $60° + 45°$ e lembre do sinal trocado:

$$
\cos 105° = \frac{1}{2} \cdot \frac{\sqrt{2}}{2} - \frac{\sqrt{3}}{2} \cdot \frac{\sqrt{2}}{2} = \frac{\sqrt{2} - \sqrt{6}}{4}
$$

**$\tg 15°$.** Quebre em $45° - 30°$:

$$
\tg 15° = \frac{1 - \frac{\sqrt{3}}{3}}{1 + \frac{\sqrt{3}}{3}} = 2 - \sqrt{3} \approx 0,268
$$

## Usar: conferir o que você já sabe

As reduções do círculo saem daqui:

$$
\operatorname{sen}(180° - x) = \underbrace{\operatorname{sen} 180°}_{0} \cos x - \underbrace{\cos 180°}_{-1} \operatorname{sen} x = \operatorname{sen} x
$$

Faça o mesmo com $\cos(90° - x)$ e sai $\operatorname{sen} x$: a frase do **co**sseno.

## Usar: girar um ponto

Um ponto está em $(x, y)$. Gire-o de um ângulo $\theta$ em volta do zero. O novo endereço é:

$$
x' = x\cos \theta - y\operatorname{sen} \theta \qquad\qquad y' = x\operatorname{sen} \theta + y\cos \theta
$$

São as fórmulas da soma, multiplicadas pela distância até o centro. **Toda** imagem que gira em uma tela, de um ícone a um jogo em 3D, passa por essas duas linhas.

Teste: o ponto $(1, 0)$ girado de $90°$ vai para $(0, 1)$. O topo. Certo.

## Indo mais fundo: a prova

Ponha dois pontos no círculo, nos ângulos $a$ e $b$, e calcule a distância entre eles de dois jeitos.

**Pelas coordenadas**, com Pitágoras, abrindo os quadrados e usando a relação fundamental duas vezes:

$$
\begin{aligned} d^2 &= (\cos a - \cos b)^2 + (\operatorname{sen} a - \operatorname{sen} b)^2 \\ &= 2 - 2(\cos a \cos b + \operatorname{sen} a \operatorname{sen} b) \end{aligned}
$$

**Pela lei dos cossenos**, no triângulo de lados 1 e 1 com ângulo $a - b$ entre eles:

$$
d^2 = 1 + 1 - 2\cos(a - b)
$$

As duas são iguais, então:

$$
\cos(a - b) = \cos a \cos b + \operatorname{sen} a \operatorname{sen} b
$$

As outras saem dessa. Troque $b$ por $-b$ para a soma. Para o seno, use que ele é o cosseno do complementar.

## Treine

**1.** Calcule o valor exato de $\cos 15°$.

> [!resposta] Ver a resposta
>
> $\cos(45° - 30°) = \frac{\sqrt{6} + \sqrt{2}}{4}$. É igual a $\operatorname{sen} 75°$, porque são complementares.

**2.** Quanto é $\operatorname{sen} 20° \cos 10° + \cos 20° \operatorname{sen} 10°$?

> [!resposta] Ver a resposta
>
> É a fórmula lida ao contrário: $\operatorname{sen}(20° + 10°) = \frac{1}{2}$.

**3.** $\operatorname{sen} a = \frac{3}{5}$ e $\operatorname{sen} b = \frac{5}{13}$, os dois agudos. Quanto vale $\operatorname{sen}(a + b)$?

> [!resposta] Ver a resposta
>
> Os cossenos são $\frac{4}{5}$ e $\frac{12}{13}$. Então $\frac{3}{5} \cdot \frac{12}{13} + \frac{4}{5} \cdot \frac{5}{13} = \frac{56}{65}$.
