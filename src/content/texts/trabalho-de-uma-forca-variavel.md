> [!definicao]
>
> O **trabalho** é a energia gasta para mover algo. Com força constante, é força vezes distância. Com força que **varia**, é a integral:

$$
W = \int_a^b \verde{F(x)}\, dx
$$

> [!analogia] O elástico
>
> Esticar um elástico o primeiro centímetro é fácil. O décimo exige muito mais. Você não pode dizer “fiz força de tanto”, porque a força **mudou** o tempo todo. O esforço total é a soma de cada centimetrinho, com a força que ele pediu.

```figura
titulo: Mola: dobrar a distância quadruplica o trabalho
plano: -0.4 6 -2 26
altura: 270
marcas: 1 5
controle: x 0.5 5.5 2 0.25
leitura: força: {4*x} N   trabalho: {2*x^2} J
curva neutro: 4*x 0 6
area verde: 4*x 0 x
ponto ambar: x 4*x
```

## Molas: a lei de Hooke

A força para esticar uma mola é proporcional ao **quanto ela já está esticada**: $F(x) = kx$. Então:

```conta
De onde vem o $\frac{kd^2}{2}$
\Delta W \approx F(x)\,\Delta x = kx\,\Delta x | em um pedacinho do caminho, a força quase não muda: força vezes distância
W = \int_0^d kx\, dx | some todos os pedacinhos
= k\left[\frac{x^2}{2}\right]_0^d = \frac{kd^2}{2} | a constante sai; em zero não há nada
\frac{d \cdot kd}{2} = \frac{kd^2}{2} | confira no gráfico: triângulo de base $d$ e altura $kd$
```

**Uma mola precisa de 40 N para ficar esticada 0,1 m. Qual o trabalho para esticá-la de 0 a 0,2 m?**

```conta
Primeiro a mola, depois o trabalho
40 = k \cdot 0,1 \Rightarrow k = 400\ \text{N/m} | use o que foi dado para achar a dureza da mola
W = \int_0^{0,2} 400x\, dx = \left[200x^2\right]_0^{0,2} | $400 \cdot \frac{x^2}{2} = 200x^2$
= 200 \cdot 0,04 - 0 = 8\ \text{J} | newton vezes metro é joule
```

```conta
E de 0,2 a 0,4 m?
\int_{0,2}^{0,4} 400x\, dx = \left[200x^2\right]_{0,2}^{0,4} | a mesma integral, com outros limites
= 200 \cdot 0,16 - 200 \cdot 0,04 | ponta de cima menos ponta de baixo
= 32 - 8 = 24\ \text{J} | o **mesmo** tamanho de puxão, com o triplo do trabalho
```

> [!nao] Medir a partir do lugar errado
>
> $x$ é a distância até a posição **natural** da mola, e não o comprimento dela.

## Puxar uma corda

**Uma corda de 20 m, de 3 N por metro, está pendurada de um prédio. Qual o trabalho para puxá-la toda?** Quando faltam $x$ metros, o peso é $3x$:

```conta
Puxar a corda inteira
F(x) = 3x | o peso do que ainda está pendurado: 3 N por metro, vezes $x$ metros
W = \int_0^{20} 3x\, dx = \left[\frac{3x^2}{2}\right]_0^{20} | some cada puxadinha
= \frac{3 \cdot 400}{2} = 600\ \text{J} | $20^2 = 400$
```

Se fosse um peso fixo de 60 N, seriam $60 \cdot 20 = 1.200$ J. A corda dá **metade**, porque vai ficando mais leve.

## Esvaziar um tanque

Aqui, cada **camada** de água sobe uma distância diferente. Fatie a água, e não o caminho.

```figura
titulo: Cada camada sobe uma altura diferente
plano: -4 5.4 -0.8 6.4
altura: igual
eixos: nenhum
retangulo neutro: -2.5 0 5 5
passo: A água vai até 4 m. O tanque tem 5.
retangulo verde: -2.5 0 5 4 | água
passo: A camada na altura y sobe 5 − y.
retangulo verde: -2.5 0 5 4
retangulo ambar: -2.5 1.5 5 0.3
seta ambar: 3.3 1.65 3.3 5
texto ambar: 4.4 3.3 | 5 − y
```

**Tanque cilíndrico de raio 2 m e altura 5 m, com água até 4 m. Trabalho para bombear tudo por cima?**

```conta
Uma camada de água
\pi \cdot 2^2\, dy = 4\pi\, dy | volume: um disco de raio 2 e espessura $dy$
9.800 \cdot 4\pi\, dy = 39.200\pi\, dy | peso: cada metro cúbico de água pesa 9.800 N
(5 - y) | distância que ela sobe: da altura $y$ até a borda, em 5
39.200\pi\,(5 - y)\, dy | trabalho da camada: peso vezes distância
```

```conta
Somar todas, de 0 a 4
\int_0^4 (5 - y)\, dy = \left[5y - \frac{y^2}{2}\right]_0^4 | a água vai só até 4 m, então a soma para em 4
= 20 - 8 = 12 | ponha as pontas
W = 39.200\pi \cdot 12 \approx 1.478.000\ \text{J} | perto de 1,48 milhão de joules
```

É a energia de um chuveiro de 5500 W ligado por 4 minutos e meio.

> [!atencao] Em cada problema, pergunte o que varia
>
> Na mola, a **força**. Na corda, o **peso** que resta. No tanque, a **distância**. A integral se monta em torno disso.

## Indo mais fundo: sair da Terra

A gravidade enfraquece com a distância: $F(r) = \frac{GMm}{r^2}$. Quanto trabalho é preciso para levar algo **infinitamente** longe, a partir da superfície, de raio $R$?

```conta
Somar a força até o infinito
W = \int_R^{b} \frac{GMm}{r^2}\, dr = GMm\left[-\frac{1}{r}\right]_R^b | as constantes saem; a antiderivada de $r^{-2}$ é $-\frac{1}{r}$
= GMm\left(\frac{1}{R} - \frac{1}{b}\right) | menos com menos dá mais
b \to \infty \Rightarrow W = \frac{GMm}{R} | $\frac{1}{b}$ vai a zero
```

A viagem é infinita, e o trabalho, **finito**. É uma [integral imprópria](/conceitos/integrais-improprias) que converge. Dê ao foguete essa energia na partida, $\frac{1}{2}mv^2 = \frac{GMm}{R}$, e ele nunca mais volta:

```conta
Achar a velocidade
\frac{1}{2}mv^2 = \frac{GMm}{R} | a energia da partida paga o trabalho todo
v^2 = \frac{2GM}{R} | o $m$ cancela: não importa a massa do foguete
v^2 = \frac{2 \cdot 3,986 \cdot 10^{14}}{6,371 \cdot 10^6} \approx 1,251 \cdot 10^8 | $GM$ e $R$ da Terra, em metros e segundos
v \approx 11.200\ \text{m/s} = 11,2\ \text{km/s} | tire a raiz
```

É a **velocidade de escape**. Se a gravidade caísse como $\frac{1}{r}$, em vez de $\frac{1}{r^2}$, a integral **divergiria**, e nada jamais escaparia de lugar nenhum. O Voyager está saindo do Sistema Solar graças ao fato de $p = 2$ ser maior que 1.

## Treine

**1.** $F(x) = 3x^2$ newtons, de 0 a 2 m. Qual o trabalho?

> [!resposta] Ver a resposta
>
> $$
> \int_0^2 3x^2\, dx = \left[x^3\right]_0^2 = 8 - 0
> $$
>
> **8 J**.

**2.** Mola com $k = 100$ N/m. Trabalho para esticar de 0 a 0,5 m?

> [!resposta] Ver a resposta
>
> $$
> \int_0^{0,5} 100x\, dx = \left[50x^2\right]_0^{0,5} = 50 \cdot 0,25
> $$
>
> **12,5 J**. Pela fórmula: $\frac{kd^2}{2} = \frac{100 \cdot 0,25}{2}$, o mesmo.

**3.** Uma corrente de 10 m pesa 50 N ao todo. Trabalho para puxá-la inteira para cima?

> [!resposta] Ver a resposta
>
> Peso por metro: $\frac{50}{10} = 5$ N. Com $x$ metros pendurados, a força é $5x$.
>
> $$
> \int_0^{10} 5x\, dx = \left[\frac{5x^2}{2}\right]_0^{10} = \frac{500}{2} = 250 \text{ J}
> $$
