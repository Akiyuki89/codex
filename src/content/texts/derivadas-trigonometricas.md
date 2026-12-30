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

## Exemplo: a onda da maré

A altura da água é $h(t) = 3 + 2\cos\left(\frac{\pi}{6}t\right)$ metros, com $t$ em horas. Com que rapidez ela muda às 3 h?

### 1. Derive

$h'(t) = -2 \cdot \frac{\pi}{6}\operatorname{sen}\left(\frac{\pi}{6}t\right)$

### 2. Substitua

$t = 3$: $\operatorname{sen}\frac{\pi}{2} = 1$

### 3. Calcule

$-\frac{\pi}{3} \approx -1,05$

### 4. Leia

A água **desce** cerca de 1 metro por hora.

## Os erros

> [!nao] O sinal do cosseno
>
> $(\cos x)' = -\operatorname{sen} x$. Lembre do desenho: logo depois do zero, o cosseno **desce**. A inclinação só pode ser negativa.

> [!atencao] Radianos, sempre
>
> Em graus, $(\operatorname{sen} x)'$ seria $\frac{\pi}{180}\cos x$. A fórmula limpa existe porque o [radiano](/conceitos/radianos) mede o arco com a mesma régua do raio.

## Indo mais fundo: a prova e o desenho

Pela definição, com o [seno da soma](/conceitos/soma-e-diferenca-de-angulos):

$$
\frac{\operatorname{sen}(x + h) - \operatorname{sen} x}{h} = \operatorname{sen} x \cdot \underbrace{\frac{\cos h - 1}{h}}_{\to\, 0} + \cos x \cdot \underbrace{\frac{\operatorname{sen} h}{h}}_{\to\, 1}
$$

Sobra $\cos x$.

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
> $\operatorname{sen} x + x\cos x$.

**2.** Derive $e^{\cos x}$.

> [!resposta] Ver a resposta
>
> $-\operatorname{sen} x \cdot e^{\cos x}$.

**3.** Qual é a 27ª derivada de $\operatorname{sen} x$?

> [!resposta] Ver a resposta
>
> $27 = 4 \cdot 6 + 3$. A terceira do ciclo: $-\cos x$.
