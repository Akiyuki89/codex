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

## Exemplo 2: ângulo multiplicado

**$\cos 2x = \frac{1}{2}$, entre $0°$ e $360°$.**

Chame $2x$ de $u$. $\cos u = \frac{1}{2}$ dá $u = 60°$ ou $u = 300°$, **mais voltas**. Se $x$ dá uma volta, $u$ dá **duas**. Então liste:

$$
u = 60°,\; 300°,\; 420°,\; 660° \quad\Rightarrow\quad x = 30°,\; 150°,\; 210°,\; 330°
$$

> [!nao] Dividir cedo demais
>
> Quem acha só $60°$ e $300°$ e divide por 2 fica com $30°$ e $150°$ e perde **metade** das respostas. Some as voltas **antes** de dividir.

## Exemplo 3: equação do 2º grau disfarçada

**$2\cos^2 x + \operatorname{sen} x = 1$.** Há seno e cosseno misturados. Use $\cos^2 x = 1 - \operatorname{sen}^2 x$ para ficar com um só:

$$
2 - 2\operatorname{sen}^2 x + \operatorname{sen} x = 1 \;\Rightarrow\; 2s^2 - s - 1 = 0 \quad (s = \operatorname{sen} x)
$$

[Bhaskara](/conceitos/equacoes-do-segundo-grau) dá $s = 1$ ou $s = -\frac{1}{2}$:

- $\operatorname{sen} x = 1$: $x = 90°$.
- $\operatorname{sen} x = -\frac{1}{2}$: $x = 210°$ ou $330°$.

## Exemplo 4: pôr em evidência

**$\operatorname{sen} 2x = \cos x$.** Abra o [ângulo duplo](/conceitos/angulo-duplo-e-angulo-metade) e passe tudo para um lado:

$$
2\operatorname{sen} x\cos x - \cos x = 0 \;\Rightarrow\; \cos x(2\operatorname{sen} x - 1) = 0
$$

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

$$
\operatorname{sen} x + \cos x = \sqrt{2} \cdot \operatorname{sen}(x + 45°)
$$

Confira abrindo o seno da soma: $\sqrt{2}\left(\operatorname{sen} x \cdot \frac{\sqrt{2}}{2} + \cos x \cdot \frac{\sqrt{2}}{2}\right)$. Então:

$$
\operatorname{sen}(x + 45°) = \frac{\sqrt{2}}{2} \;\Rightarrow\; x + 45° = 45° \text{ ou } 135° \;\Rightarrow\; x = 0° \text{ ou } 90°
$$

Em geral, $a\operatorname{sen} x + b\cos x$ é uma onda de amplitude $\sqrt{a^2 + b^2}$. É Pitágoras, de novo.

## Treine

**1.** Resolva $\tg x = 1$, dando todas as soluções.

> [!resposta] Ver a resposta
>
> $x = 45° + 180°k$, com $k$ inteiro.

**2.** Resolva $\cos x = -\frac{\sqrt{2}}{2}$ entre $0°$ e $360°$.

> [!resposta] Ver a resposta
>
> Referência $45°$, do lado esquerdo: $135°$ e $225°$.

**3.** Quantas soluções tem $\operatorname{sen} 3x = 0,5$ entre $0°$ e $360°$?

> [!resposta] Ver a resposta
>
> Duas por volta, e o $3x$ dá três voltas: **6**.
