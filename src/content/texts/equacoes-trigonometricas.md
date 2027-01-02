> [!definicao]
>
> Uma **equação trigonométrica** pergunta: **para quais ângulos** isto é verdade? Quase sempre há **mais de uma** resposta por volta, e infinitas no total, porque o círculo se repete.

> [!analogia] A que horas a cadeira passa por aqui
>
> “Em que momentos a cadeira da roda-gigante está a 10 metros de altura?” Uma vez **subindo** e outra **descendo**. E tudo de novo na próxima volta. Quem responde só a primeira esqueceu metade. Em equações, procure sempre o segundo ponto.

```figura
titulo: Uma altura, dois pontos
plano: -1.8 1.8 -1.35 1.35
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
passo: sen x = 1/2: trace uma linha deitada na altura 1/2.
tracejado lilas: -1.5 0.5 1.5 0.5
passo: Ela corta o círculo em 30° e em 150°.
tracejado lilas: -1.5 0.5 1.5 0.5
segmento verde: 0 0 cos(pi/6) 0.5
segmento verde: 0 0 -cos(pi/6) 0.5
ponto ambar: cos(pi/6) 0.5 | 30° @ 1.15 0.72
ponto ambar: -cos(pi/6) 0.5 | 150° @ -1.18 0.72
passo: Para cos x = 1/2, a linha é em pé: 60° e 300°.
tracejado lilas: 0.5 -1.25 0.5 1.25
segmento verde: 0 0 0.5 sen(pi/3)
segmento verde: 0 0 0.5 -sen(pi/3)
ponto ambar: 0.5 sen(pi/3) | 60° @ 0.85 0.98
ponto ambar: 0.5 -sen(pi/3) | 300° @ 0.88 -0.98
```

## As três básicas

Ache um ângulo $\alpha$ que sirva. As outras respostas vêm da simetria:

| Equação | Na volta | Todas |
| --- | --- | --- |
| $\operatorname{sen} x = \operatorname{sen} \alpha$ | $\alpha$ e $180° - \alpha$ | some $360°k$ |
| $\cos x = \cos \alpha$ | $\alpha$ e $-\alpha$ | some $360°k$ |
| $\tg x = \tg \alpha$ | $\alpha$ e $\alpha + 180°$ | some $180°k$ |

O $k$ é qualquer inteiro: conta as voltas.

- **Seno** é altura: a linha é **deitada**, e o segundo ponto está do outro **lado**.
- **Cosseno** é desvio: a linha é **em pé**, e o segundo ponto está em cima ou **embaixo**.

## Quando não há solução

$\operatorname{sen} x = 2$ não tem resposta: a linha na altura 2 passa longe do círculo. Seno e cosseno só aceitam valores de $-1$ a $1$. A tangente aceita qualquer um.

E nos extremos há **uma** por volta: $\operatorname{sen} x = 1$ só em $90°$, porque a linha apenas encosta no topo.

## Exemplo 1: isolar primeiro

**$2\operatorname{sen} x + 1 = 0$, entre $0°$ e $360°$.**

### 1. Isole o seno

$\operatorname{sen} x = -\frac{1}{2}$

### 2. Referência

O ângulo agudo com seno $\frac{1}{2}$ é $30°$.

### 3. Quadrantes

Seno negativo: embaixo, no 3º e no 4º.

### 4. Escreva

$180° + 30° = 210°$ e $360° - 30° = 330°$

Confira: $2 \cdot \left(-\frac{1}{2}\right) + 1 = -1 + 1 = 0$, nos dois.

## Exemplo 2: ângulo multiplicado

**$\cos 2x = \frac{1}{2}$, entre $0°$ e $360°$.**

Chame $2x$ de $u$. $\cos u = \frac{1}{2}$ dá $u = 60°$ ou $u = 300°$, **mais voltas**. Se $x$ dá uma volta, $u$ dá **duas**. Então liste:

```conta
Com a volta extra
0° \le x < 360° \Rightarrow 0° \le u < 720° | dobre o intervalo junto
u = 60°,\ 300° | as da primeira volta do $u$
u = 60° + 360° = 420°,\ 300° + 360° = 660° | as da segunda
x = 30°,\ 150°,\ 210°,\ 330° | divida **as quatro** por 2
\cos(2 \cdot 210°) = \cos 420° = \cos 60° = \frac{1}{2} | prova com uma das novas
```

> [!nao] Dividir cedo demais
>
> Quem acha só $60°$ e $300°$ e divide por 2 fica com $30°$ e $150°$ e perde **metade** das respostas. Some as voltas **antes** de dividir.

## Exemplo 3: equação do 2º grau disfarçada

**$2\cos^2 x + \operatorname{sen} x = 1$.** Há seno e cosseno misturados. Use $\cos^2 x = 1 - \operatorname{sen}^2 x$ para ficar com um só:

```conta
Até o valor do seno
2(1 - \operatorname{sen}^2 x) + \operatorname{sen} x = 1 | troque o cosseno ao quadrado
2 - 2s^2 + s - 1 = 0 | distribua e chame $\operatorname{sen} x$ de $s$
2s^2 - s - 1 = 0 | junte e troque todos os sinais
\Delta = (-1)^2 - 4 \cdot 2 \cdot (-1) = 9 | com $a = 2$, $b = -1$ e $c = -1$
s = \frac{1 \pm 3}{4} | $\frac{-b \pm \sqrt{\Delta}}{2a}$
s = 1 \ \text{ ou }\ s = -\frac{1}{2} | os dois cabem entre $-1$ e 1
```

Foi [Bhaskara](/conceitos/equacoes-do-segundo-grau). Agora volte para o ângulo:

- $\operatorname{sen} x = 1$: $x = 90°$.
- $\operatorname{sen} x = -\frac{1}{2}$: $x = 210°$ ou $330°$.

Confira $210°$: $2 \cdot \left(-\frac{\sqrt{3}}{2}\right)^2 - \frac{1}{2} = \frac{3}{2} - \frac{1}{2} = 1$.

## Exemplo 4: pôr em evidência

**$\operatorname{sen} 2x = \cos x$.** Abra o [ângulo duplo](/conceitos/angulo-duplo-e-angulo-metade) e passe tudo para um lado:

```conta
Fatorar em vez de cortar
2\operatorname{sen} x\cos x = \cos x | $\operatorname{sen} 2x$ aberto
2\operatorname{sen} x\cos x - \cos x = 0 | tudo para um lado
\cos x(2\operatorname{sen} x - 1) = 0 | o cosseno está nos dois termos
\cos x = 0 \ \text{ ou }\ \operatorname{sen} x = \frac{1}{2} | iguale cada fator a zero
```

- $\cos x = 0$: $90°$ e $270°$.
- $\operatorname{sen} x = \frac{1}{2}$: $30°$ e $150°$.

> [!nao] Nunca divida pelos dois lados por cos x
>
> Você jogaria fora as respostas em que ele vale **zero**: $90°$ e $270°$ sumiriam. Fatore, não corte.

## O roteiro

1. Fique com **uma** função e **um** ângulo, usando identidades.
2. Isole, ou fatore e iguale cada fator a zero.
3. Ache a **referência** e os **quadrantes**.
4. Some as voltas e fique com o intervalo pedido.
5. **Confira** no original, principalmente se elevou ao quadrado.

## Indo mais fundo: juntar seno com cosseno

**$\operatorname{sen} x + \cos x = 1$.** Não há quadrado nem fator. O truque: a soma de um seno e um cosseno do **mesmo** ângulo é uma onda só, mais alta e deslocada:

```conta
Juntar as duas ondas
\sqrt{2}\operatorname{sen}(x + 45°) | parta do resultado e abra o seno da soma
= \sqrt{2}\left(\operatorname{sen} x \cdot \frac{\sqrt{2}}{2} + \cos x \cdot \frac{\sqrt{2}}{2}\right) | seno e cosseno de $45°$ são iguais
= \operatorname{sen} x + \cos x | $\sqrt{2} \cdot \frac{\sqrt{2}}{2} = 1$ nas duas parcelas
```

```conta
Resolver
\sqrt{2}\operatorname{sen}(x + 45°) = 1 | troque a soma pela onda única
\operatorname{sen}(x + 45°) = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2} | isole
x + 45° = 45° \ \text{ ou }\ 135° | mesma altura: o ângulo e o suplementar
x = 0° \ \text{ ou }\ x = 90° | tire $45°$
0 + 1 = 1 \qquad 1 + 0 = 1 | prova nas duas
```

Em geral, $a\operatorname{sen} x + b\cos x$ é uma onda de amplitude $\sqrt{a^2 + b^2}$. É Pitágoras, de novo. Por exemplo, $3\operatorname{sen} x + 4\cos x$ sobe no máximo até $\sqrt{9 + 16} = 5$.

## Treine

**1.** Resolva $\tg x = 1$, dando todas as soluções.

> [!resposta] Ver a resposta
>
> A referência é $45°$, porque $\tg 45° = 1$.
>
> A tangente repete a cada meia volta: some $180°k$.
>
> **$x = 45° + 180°k$**, com $k$ inteiro: $45°$, $225°$, $405°$…

**2.** Resolva $\cos x = -\frac{\sqrt{2}}{2}$ entre $0°$ e $360°$.

> [!resposta] Ver a resposta
>
> Referência: $\cos 45° = \frac{\sqrt{2}}{2}$.
>
> Cosseno negativo: à esquerda, 2º e 3º quadrantes.
>
> $180° - 45°$ = **$135°$** e $180° + 45°$ = **$225°$**.

**3.** Quantas soluções tem $\operatorname{sen} 3x = 0,5$ entre $0°$ e $360°$?

> [!resposta] Ver a resposta
>
> Enquanto $x$ dá uma volta, $3x$ dá três: $0° \le 3x < 1080°$.
>
> Duas por volta: $3x = 30°, 150°, 390°, 510°, 750°, 870°$.
>
> Dividindo por 3: $10°, 50°, 130°, 170°, 250°, 290°$. São **6**.
