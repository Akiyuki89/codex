> [!definicao]
>
> Estas fórmulas trocam uma **soma** de senos ou cossenos por uma **multiplicação**. Multiplicações são mais fáceis de cortar e de igualar a zero.

$$
\operatorname{sen} p + \operatorname{sen} q = 2 \cdot \operatorname{sen}\underbrace{\frac{p + q}{2}}_{\text{a média}} \cdot \cos\underbrace{\frac{p - q}{2}}_{\text{meia diferença}}
$$

> [!analogia] Dois amigos caminhando
>
> João está em 50, e Ana, em 30. Em vez de dizer os dois números, diga: “eles estão em volta do **40**, cada um a **10** de distância”. A média e o afastamento contam a mesma coisa. Aqui, os ângulos $p$ e $q$ são trocados pela **média** e pela **metade da diferença**.

```figura
titulo: p e q vistos a partir do meio
plano: -1.5 1.7 -0.3 1.35
altura: igual
marcas: 0 0
arco neutro: 0 0 1 0 180
passo: Dois ângulos: q = 30° e p = 80°.
segmento verde: 0 0 cos(pi/6) sen(pi/6) | q @ 1 0.55
segmento lilas: 0 0 cos(4*pi/9) sen(4*pi/9) | p @ 0.18 1.13
passo: A média, 55°, aponta bem para o meio dos dois.
segmento neutro: 0 0 cos(pi/6) sen(pi/6) | q @ 1 0.55
segmento neutro: 0 0 cos(4*pi/9) sen(4*pi/9) | p @ 0.18 1.13
segmento ambar: 0 0 cos(55*pi/180) sen(55*pi/180) | média @ 0.8 0.95
passo: Cada um está a 25° dela: a meia diferença.
segmento neutro: 0 0 cos(pi/6) sen(pi/6) | q @ 1 0.55
segmento neutro: 0 0 cos(4*pi/9) sen(4*pi/9) | p @ 0.18 1.13
segmento ambar: 0 0 cos(55*pi/180) sen(55*pi/180) | média @ 0.8 0.95
arco verde: 0 0 0.45 30 55
arco lilas: 0 0 0.55 55 80
```

## As quatro

| Soma ou diferença | Produto |
| --- | --- |
| $\operatorname{sen} p + \operatorname{sen} q$ | $2\operatorname{sen}\frac{p+q}{2}\cos\frac{p-q}{2}$ |
| $\operatorname{sen} p - \operatorname{sen} q$ | $2\operatorname{sen}\frac{p-q}{2}\cos\frac{p+q}{2}$ |
| $\cos p + \cos q$ | $2\cos\frac{p+q}{2}\cos\frac{p-q}{2}$ |
| $\cos p - \cos q$ | $-2\operatorname{sen}\frac{p+q}{2}\operatorname{sen}\frac{p-q}{2}$ |

> [!atencao] O sinal de menos da última
>
> A quarta tem um $-2$. Faz sentido: se $p$ é maior que $q$, no primeiro quadrante, o cosseno de $p$ é **menor**, e a diferença tem de dar negativa.

## De onde saem

Escreva as duas fórmulas do seno, uma embaixo da outra:

$$
\begin{aligned} \operatorname{sen}(a + b) &= \operatorname{sen} a\cos b + \cos a\operatorname{sen} b \\ \operatorname{sen}(a - b) &= \operatorname{sen} a\cos b - \cos a\operatorname{sen} b \end{aligned}
$$

**Some** as duas. O último termo se cancela:

$$
\operatorname{sen}(a + b) + \operatorname{sen}(a - b) = 2\operatorname{sen} a\cos b
$$

Agora dê nomes: $p = a + b$ e $q = a - b$. Somando os dois, $a = \frac{p + q}{2}$. Subtraindo, $b = \frac{p - q}{2}$. Troque, e está pronta a primeira fórmula.

Se **subtrair** em vez de somar, sai a segunda. Com as do cosseno, saem as outras duas.

## Usar: calcular sem calculadora

**Quanto é $\operatorname{sen} 75° + \operatorname{sen} 15°$?**

A média é $45°$, e a meia diferença, $30°$:

$$
2 \cdot \operatorname{sen} 45° \cdot \cos 30° = 2 \cdot \frac{\sqrt{2}}{2} \cdot \frac{\sqrt{3}}{2} = \frac{\sqrt{6}}{2} \approx 1,22
$$

## Usar: simplificar uma fração

$$
\frac{\operatorname{sen} 5x + \operatorname{sen} 3x}{\cos 5x + \cos 3x} = \frac{2\operatorname{sen} 4x\cos x}{2\cos 4x\cos x} = \frac{\operatorname{sen} 4x}{\cos 4x} = \tg 4x
$$

Com somas, não dava para cortar nada. Com produtos, quase tudo sumiu.

## Usar: resolver equações

**$\operatorname{sen} 3x + \operatorname{sen} x = 0$.**

$$
2\operatorname{sen} 2x\cos x = 0
$$

Um produto é zero quando **um dos fatores** é zero: $\operatorname{sen} 2x = 0$ ou $\cos x = 0$. A equação difícil virou duas fáceis. Veja como terminar em [equações trigonométricas](/conceitos/equacoes-trigonometricas).

> [!nao] Só junta função igual
>
> $\operatorname{sen} p + \cos q$ não está na tabela. Primeiro troque o cosseno por seno: $\cos q = \operatorname{sen}(90° - q)$. Aí, sim.

## O caminho contrário

Às vezes a multiplicação é que atrapalha. Leia as mesmas contas ao contrário:

$$
\operatorname{sen} a\cos b = \frac{\operatorname{sen}(a + b) + \operatorname{sen}(a - b)}{2}
$$

$$
\cos a\cos b = \frac{\cos(a + b) + \cos(a - b)}{2}
$$

$$
\operatorname{sen} a\operatorname{sen} b = \frac{\cos(a - b) - \cos(a + b)}{2}
$$

## Indo mais fundo: multiplicar somando

Antes dos logaritmos, no século XVI, astrônomos usavam essas fórmulas para **multiplicar** números enormes. A ideia: escreva os dois números como cossenos, consulte uma tabela, **some** os ângulos, consulte de novo e tire a média.

Para $0,9 \cdot 0,7$: os ângulos são cerca de $25,84°$ e $45,57°$. A soma dá $71,41°$, e a diferença, $19,73°$. A média dos cossenos:

$$
\frac{\cos 71,41° + \cos 19,73°}{2} \approx \frac{0,319 + 0,941}{2} = 0,63
$$

Uma multiplicação feita com **uma soma, uma subtração e uma média**. Pouco depois, os [logaritmos](/conceitos/propriedades-dos-logaritmos) fizeram o mesmo de um jeito mais simples.

## Treine

**1.** Escreva $\operatorname{sen} 50° + \operatorname{sen} 10°$ como produto.

> [!resposta] Ver a resposta
>
> Média $30°$, meia diferença $20°$: $2\operatorname{sen} 30°\cos 20° = \cos 20°$.

**2.** Calcule $\cos 75° - \cos 15°$.

> [!resposta] Ver a resposta
>
> $-2\operatorname{sen} 45°\operatorname{sen} 30° = -\frac{\sqrt{2}}{2}$.

**3.** Transforme em soma: $2\cos 40°\cos 20°$.

> [!resposta] Ver a resposta
>
> $\cos 60° + \cos 20° = \frac{1}{2} + \cos 20°$.
