> [!definicao]
>
> As derivadas das ondas são **outras ondas**:

$$
(\operatorname{sen} x)' = \cos x \qquad (\cos x)' = -\operatorname{sen} x \qquad (\tg x)' = \sec^2 x
$$

> [!analogia] O balanço do parque
>
> Na criança do balanço, olhe a **posição** e a **velocidade**. No ponto mais alto, a posição é a maior possível, e a velocidade é **zero**: ela para por um instante. Embaixo, no meio, a posição é zero, e a velocidade é a **maior**. Quando uma está no topo, a outra está no zero. São a mesma onda, desencontradas. É assim com seno e cosseno.

```figura
titulo: A inclinação do seno desenha o cosseno
plano: -0.3 2*pi+0.3 -1.8 1.8
altura: 270
marcas: pi/2 1
controle: a 0 6.25 0.5 0.25
leitura: inclinação do seno em {a} = {cos(a)}
curva verde: sen(x)
curva lilas: cos(x) 0 a+0.001
segmento ambar: a-0.7 sen(a)-0.7*cos(a) a+0.7 sen(a)+0.7*cos(a)
ponto ambar: a sen(a)
ponto lilas: a cos(a)
```

Arraste o $a$. A altura do ponto lilás é sempre a **inclinação** do segmento âmbar.

## A tabela

| Função | Derivada |
| --- | --- |
| $\operatorname{sen} x$ | $\cos x$ |
| $\cos x$ | $-\operatorname{sen} x$ |
| $\tg x$ | $\sec^2 x$ |
| $\operatorname{cotg} x$ | $-\operatorname{cossec}^2 x$ |
| $\sec x$ | $\sec x \tg x$ |
| $\operatorname{cossec} x$ | $-\operatorname{cossec} x \operatorname{cotg} x$ |

> [!sim] O truque do “co”
>
> **Co**sseno, **co**tangente e **co**ssecante têm derivada com sinal de **menos**. As outras três, não. E a coluna do “co” é a cópia da outra, com um “co” em cada nome.

Só as duas primeiras precisam ser decoradas. As outras saem do [quociente](/conceitos/regra-do-quociente).

```conta
A derivada da secante, pelo quociente
\sec x = \frac{1}{\cos x} | a definição
\left(\frac{1}{\cos x}\right)' = -\frac{-\sen x}{\cos^2 x} | derivada de $\frac{1}{g}$ é $-\frac{g'}{g^2}$, e $(\cos x)' = -\operatorname{sen} x$
= \frac{1}{\cos x} \cdot \frac{\sen x}{\cos x} | menos com menos dá mais; separe em dois
= \sec x \tg x | dê os nomes de volta
```

## O ciclo de quatro

$$
\operatorname{sen} x \;\to\; \cos x \;\to\; -\operatorname{sen} x \;\to\; -\cos x \;\to\; \operatorname{sen} x
$$

Derivando quatro vezes, volta ao começo. Qual é a **centésima** derivada do seno? $100 = 4 \cdot 25$, exato: $\operatorname{sen} x$.

## Com algo dentro

A [cadeia](/conceitos/regra-da-cadeia) aparece o tempo todo:

- $(\operatorname{sen} 3x)' = 3\cos 3x$
- $(\cos(x^2))' = -2x\operatorname{sen}(x^2)$
- $(\operatorname{sen}^3 x)' = 3\operatorname{sen}^2 x \cos x$
- $(\tg 5x)' = 5\sec^2 5x$

```conta
Derivar $\operatorname{sen}^3 x$
\sen^3 x = (\sen x)^3 | escreva com parêntese: por fora há um cubo
3(\sen x)^2 | derive por fora, com o seno intacto
(\sen x)' = \cos x | derive o de dentro
3\sen^2 x\cos x | multiplique
```

## Exemplo: a onda da maré

A altura da água é $h(t) = 3 + 2\cos\left(\frac{\pi}{6}t\right)$ metros, com $t$ em horas. Com que rapidez ela muda às 3 h?

```conta
A maré às 3 horas
\left(\frac{\pi}{6}t\right)' = \frac{\pi}{6} | o de dentro do cosseno
h'(t) = 0 + 2 \cdot \left(-\sen\frac{\pi t}{6}\right) \cdot \frac{\pi}{6} | o 3 é constante; cosseno vira menos seno, vezes a de dentro
= -\frac{\pi}{3}\sen\frac{\pi t}{6} | $2 \cdot \frac{\pi}{6} = \frac{\pi}{3}$
h'(3) = -\frac{\pi}{3}\sen\frac{\pi}{2} = -\frac{\pi}{3} | $\frac{\pi}{6} \cdot 3 = \frac{\pi}{2}$, e o seno ali é 1
\approx -1,05\ \text{m por hora} | o sinal diz que a água **desce**, cerca de 1 metro por hora
```

## Os erros

> [!nao] O sinal do cosseno
>
> $(\cos x)' = -\operatorname{sen} x$. Lembre do desenho: logo depois do zero, o cosseno **desce**. A inclinação só pode ser negativa.

> [!atencao] Radianos, sempre
>
> Em graus, $(\operatorname{sen} x)'$ seria $\frac{\pi}{180}\cos x$. A fórmula limpa existe porque o [radiano](/conceitos/radianos) mede o arco com a mesma régua do raio.

## Indo mais fundo: a prova e o desenho

Pela definição, com o [seno da soma](/conceitos/soma-e-diferenca-de-angulos):

```conta
Do seno ao cosseno
\sen(x + h) = \sen x\cos h + \cos x\sen h | seno da soma
\frac{\sen x\cos h + \cos x\sen h - \sen x}{h} | monte a definição
= \sen x \cdot \frac{\cos h - 1}{h} + \cos x \cdot \frac{\sen h}{h} | junte os dois que têm $\operatorname{sen} x$
\to \sen x \cdot 0 + \cos x \cdot 1 = \cos x | os dois limites fundamentais: 0 e 1
```

Do cosseno, é a mesma conta com uma troca: $\cos x = \operatorname{sen}\left(\frac{\pi}{2} - x\right)$.

```conta
Do cosseno ao menos seno
\left[\sen\left(\tfrac{\pi}{2} - x\right)\right]' = \cos\left(\tfrac{\pi}{2} - x\right) \cdot (-1) | cadeia: o de dentro tem derivada $-1$
= -\sen x | o cosseno do complementar é o seno
```

No círculo, dá para **ver**. Um ponto gira no raio 1. A velocidade dele aponta sempre a $90°$ do raio. O raio é $(\cos t, \operatorname{sen} t)$. Girado $90°$, vira $(-\operatorname{sen} t, \cos t)$. São as duas derivadas, de uma vez só, com o sinal de menos no lugar certo.

```figura
titulo: A velocidade é o raio girado de 90°
plano: -1.9 1.9 -1.5 1.7
altura: igual
marcas: 0 0
controle: t 0 6.25 0.75 0.25
leitura: raio ({cos(t)}; {sen(t)})   velocidade ({-sen(t)}; {cos(t)})
circulo neutro: 0 0 1
seta verde: 0 0 cos(t) sen(t)
seta lilas: cos(t) sen(t) cos(t)-0.8*sen(t) sen(t)+0.8*cos(t)
```

## Treine

**1.** Derive $x \operatorname{sen} x$.

> [!resposta] Ver a resposta
>
> Produto: $f = x$, $f' = 1$; $g = \operatorname{sen} x$, $g' = \cos x$.
>
> $1 \cdot \operatorname{sen} x + x \cdot \cos x$ = **$\operatorname{sen} x + x\cos x$**.

**2.** Derive $e^{\cos x}$.

> [!resposta] Ver a resposta
>
> Fora: $e^{\ldots}$, que não muda. Dentro: $(\cos x)' = -\operatorname{sen} x$.
>
> Multiplique: **$-\operatorname{sen} x \cdot e^{\cos x}$**.

**3.** Qual é a 27ª derivada de $\operatorname{sen} x$?

> [!resposta] Ver a resposta
>
> A cada 4, volta ao começo. $27 = 4 \cdot 6 + 3$: resto 3.
>
> Ande três casas: $\cos x$, $-\operatorname{sen} x$, $-\cos x$. Resposta: **$-\cos x$**.
