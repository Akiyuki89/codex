> [!definicao]
>
> Uma **inequação trigonométrica** pergunta em que ângulos o seno, o cosseno ou a tangente é **maior** ou **menor** que um número. A resposta é um **arco**: um pedaço do círculo.

> [!analogia] Em que parte da volta há vista para o mar
>
> O muro tem 10 metros. Da roda-gigante, só se vê o mar **acima** dele. Não é um instante: é um **trecho** da volta, do momento em que a cadeira passa do muro subindo até passar de novo descendo. A equação acha os dois instantes. A inequação quer o **trecho** entre eles.

```figura
titulo: Onde sen x é maior que 1/2
plano: -1.8 1.8 -1.35 1.35
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
passo: Primeiro a igualdade: 30° e 150° são as fronteiras.
tracejado lilas: -1.5 0.5 1.5 0.5
ponto ambar: cos(pi/6) 0.5 | 30° @ 1.15 0.72
ponto ambar: -cos(pi/6) 0.5 | 150° @ -1.18 0.72
passo: Maior é acima da linha: o arco de cima, entre as duas.
tracejado lilas: -1.5 0.5 1.5 0.5
arco verde: 0 0 1 30 150
aberto ambar: cos(pi/6) 0.5 | 30° @ 1.15 0.72
aberto ambar: -cos(pi/6) 0.5 | 150° @ -1.18 0.72
texto verde: 0 1.2 | aqui
```

## O método

**$\operatorname{sen} x > \frac{1}{2}$, entre $0°$ e $360°$.**

### 1. Troque por igual

$\operatorname{sen} x = \frac{1}{2}$ em $30°$ e $150°$

### 2. Trace a linha

Seno é altura: linha **deitada**.

### 3. Pinte o lado

“Maior” é **acima**.

### 4. Leia o arco

$30° < x < 150°$

As pontas ficam de **fora**, porque o sinal é $>$. Com $\ge$, entrariam.

## Com o cosseno, a linha fica em pé

**$\cos x \le \frac{1}{2}$, entre $0°$ e $360°$.**

As fronteiras são $60°$ e $300°$. “Menor” é à **esquerda** da linha. Indo ao contrário do relógio, o arco começa em $60°$, passa por $180°$ e termina em $300°$:

$$
60° \le x \le 300°
$$

```figura
titulo: Onde cos x é menor ou igual a 1/2
plano: -1.8 1.8 -1.35 1.35
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
tracejado lilas: 0.5 -1.25 0.5 1.25
arco verde: 0 0 1 60 300
ponto ambar: 0.5 sen(pi/3) | 60° @ 0.85 0.98
ponto ambar: 0.5 -sen(pi/3) | 300° @ 0.88 -0.98
texto verde: -1.35 0.2 | aqui
```

## Quando o arco passa pelo zero

**$\cos x > \frac{1}{2}$.** Agora é o lado **direito**: de $300°$, passando por $0°$, até $60°$. Na primeira volta, ele fica **partido** em dois:

$$
0° \le x < 60° \quad\text{ou}\quad 300° < x < 360°
$$

Ou, usando ângulo negativo, inteiro de novo: $-60° < x < 60°$.

> [!nao] Escrever 300° < x < 60°
>
> Nenhum número é maior que 300 e menor que 60 ao mesmo tempo. Quando o arco atravessa o zero, **parta em dois** ou comece com um ângulo negativo.

## Com a tangente, vigie as paredes

**$\tg x > 1$, entre $0°$ e $180°$.** A igualdade dá $45°$. Dali, a tangente sobe até a [parede](/conceitos/grafico-da-tangente) de $90°$. Do outro lado dela, vem **negativa**. Então:

$$
45° < x < 90°
$$

O $90°$ é fronteira sem ter aparecido na equação. Para todas as voltas, some $180°k$ às duas pontas.

> [!atencao] As paredes contam
>
> Sempre que houver tangente, marque onde o cosseno zera. A função salta ali, e o sinal da desigualdade pode mudar.

## Ver no gráfico

Também dá para resolver olhando a onda: “onde a curva está **acima** da linha?”.

```figura
titulo: A onda acima da linha
plano: 0 4*pi -1.6 1.6
altura: 210
marcas: pi/2 1
curva neutro: sen(x)
tracejado lilas: 0 0.5 4*pi 0.5
curva verde: sen(x) pi/6 5*pi/6
curva verde: sen(x) 2*pi+pi/6 2*pi+5*pi/6
```

O trecho verde se repete a cada volta. Por isso a solução geral é:

$$
30° + 360°k < x < 150° + 360°k
$$

## Um caso com fatoração

**$2\operatorname{sen}^2 x - \operatorname{sen} x < 0$, entre $0°$ e $360°$.**

Ponha em evidência: $\operatorname{sen} x(2\operatorname{sen} x - 1) < 0$. Um produto é negativo quando os fatores têm sinais **diferentes**, e isso acontece quando o seno está entre as raízes:

$$
0 < \operatorname{sen} x < \frac{1}{2}
$$

É a faixa de alturas entre o chão e a linha. No círculo, são **dois** arcos:

$$
0° < x < 30° \quad\text{ou}\quad 150° < x < 180°
$$

## Indo mais fundo: quantas horas de sol

A duração do dia em uma cidade segue, aproximadamente, uma onda. Digamos $d(t) = 12 + 2\operatorname{sen}(\ldots)$ horas ao longo do ano. Em que **parte do ano** o dia passa de 13 horas?

$$
12 + 2\operatorname{sen} u > 13 \;\Rightarrow\; \operatorname{sen} u > \frac{1}{2} \;\Rightarrow\; 30° < u < 150°
$$

O arco tem $120°$, **um terço** da volta. Logo, durante um terço do ano, uns 4 meses, o dia tem mais de 13 horas. O tamanho do arco virou uma fração do tempo, e nem foi preciso saber em que data começa.

## Treine

**1.** Resolva $\operatorname{sen} x < 0$ entre $0°$ e $360°$.

> [!resposta] Ver a resposta
>
> Embaixo do chão: $180° < x < 360°$.

**2.** Resolva $\cos x \ge \frac{\sqrt{3}}{2}$ entre $-180°$ e $180°$.

> [!resposta] Ver a resposta
>
> Fronteiras $\pm 30°$, do lado direito: $-30° \le x \le 30°$.

**3.** Em que fração da volta o seno é maior que $\frac{\sqrt{2}}{2}$?

> [!resposta] Ver a resposta
>
> De $45°$ a $135°$ são $90°$: **um quarto**.
