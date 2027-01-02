> [!definicao]
>
> Uma mola empurrada por uma força que vai e vem obedece a $x'' + cx' + \omega_0^2 x = F\cos\omega t$. **Ressonância** é o crescimento da resposta quando o ritmo da força, $\omega$, se aproxima da **frequência natural**, $\omega_0$.

> [!analogia] A criança no balanço
>
> Você empurra de leve, sempre no momento em que ela começa a ir. A cada volta, um pouquinho mais alto. Depois de vinte empurrões fracos, ela está lá em cima. Se você empurrar em um ritmo **diferente** do balanço, às vezes ajuda, às vezes atrapalha, e nada acontece. Não é a força. É o **ritmo**.

```figura
titulo: Empurre no ritmo e fora dele
plano: -0.6 25 -5 5
altura: 300
marcas: 5 2
passo: Fora do ritmo: a resposta fica pequena.
curva neutro: 0.19*(cos(x)-cos(2.5*x)) 0 25
passo: No ritmo exato, sem freio: cresce sem parar.
curva erro: 0.18*x*sen(x) 0 25
segmento ambar: 0 0 25 4.5
segmento ambar: 0 0 25 -4.5
passo: No ritmo, com freio: cresce até um teto.
curva verde: 3*(1-exp(-0.15*x))*sen(x) 0 25
```

## Sem freio, no ritmo exato

$x'' + \omega_0^2 x = F\cos\omega_0 t$. O chute $A\cos\omega_0 t + B\operatorname{sen}\omega_0 t$ **já resolve** a homogênea. Pela [regra do $x$](/conceitos/coeficientes-a-determinar), multiplique por $t$:

$$
x_p = \frac{F}{2\omega_0}\; \ambar{t}\, \operatorname{sen}\omega_0 t
$$

```conta
Achar os coeficientes
x_p = Bt\operatorname{sen}\omega_0t | o pedaço com cosseno daria zero; fique com o seno
x_p' = B\operatorname{sen}\omega_0t + B\omega_0t\cos\omega_0t | regra do produto
x_p'' = 2B\omega_0\cos\omega_0t - B\omega_0^2t\operatorname{sen}\omega_0t | produto de novo; dois cossenos iguais
x_p'' + \omega_0^2x_p = 2B\omega_0\cos\omega_0t | os termos com $t$ se cancelam
2B\omega_0 = F \Rightarrow B = \frac{F}{2\omega_0} | compare com $F\cos\omega_0t$
```

Em números: com $F = 5$ e $\omega_0 = 3$, $x_p = \frac{5}{6}\,t\operatorname{sen} 3t$. Em $t = 6$ s a amplitude é 5. Em 60 s, é 50.

Aquele $t$, que parecia um truque de álgebra, é a **amplitude crescendo**.

## Com freio: a curva de ressonância

A amplitude final, depois que o transiente some:

$$
A(\omega) = \frac{F}{\sqrt{(\omega_0^2 - \omega^2)^2 + c^2\omega^2}}
$$

Para deduzir, chute $x_p = a\cos\omega t + b\operatorname{sen}\omega t$ e abrevie: $D = \omega_0^2 - \omega^2$ e $E = c\omega$.

```conta
De onde vem a amplitude
\cos: \; -\omega^2a + c\omega b + \omega_0^2a = Da + Eb = F | os cossenos de $x_p'' + cx_p' + \omega_0^2x_p$
\operatorname{sen}: \; -\omega^2b - c\omega a + \omega_0^2b = Db - Ea = 0 | os senos: à direita não há
(Da + Eb)^2 + (Db - Ea)^2 = F^2 | eleve as duas ao quadrado e some
D^2a^2 + E^2b^2 + D^2b^2 + E^2a^2 = F^2 | os termos $+2DEab$ e $-2DEab$ se cancelam
(D^2 + E^2)(a^2 + b^2) = F^2 | fatore
A = \sqrt{a^2 + b^2} = \frac{F}{\sqrt{D^2 + E^2}} | a amplitude da onda; troque $D$ e $E$ de volta
```

```conta
Com números: $F = 1$, $\omega_0 = 1$, $c = 0,4$
\omega = 0,2: \; A = \frac{1}{\sqrt{0,96^2 + 0,08^2}} \approx 1,04 | empurrão lento: acompanha a força
\omega = 1: \; A = \frac{1}{\sqrt{0 + 0,4^2}} = 2,5 | no ritmo: sobra só o freio, $\frac{F}{c\omega}$
\omega = 3: \; A = \frac{1}{\sqrt{8^2 + 1,2^2}} \approx 0,12 | rápido demais: quase nada
```

```figura
titulo: Mude o freio e veja o pico
plano: -0.2 3 -0.6 8
altura: 310
marcas: 0.5 2
controle: c 0.15 1.5 0.4 0.05
leitura: freio {c}   amplitude em ω = 1: {1/c}
curva verde: 1/raiz((1-x^2)^2+(c*x)^2) 0 3
tracejado ambar: 1 0 1 7.6 | ω₀ @ 1.2 7.2
ponto lilas: 0 1
```

| Força | A resposta |
| --- | --- |
| muito lenta | acompanha a força |
| no ritmo natural | enorme, limitada pelo freio |
| muito rápida | quase nada: não dá tempo |

> [!sim] Pouco freio, pico alto e fino
>
> É o que um **rádio** quer: responder a uma estação e ignorar as vizinhas. Muito freio, pico baixo e largo: é o que um **prédio** quer.

## Batimento: quase no ritmo

Com as frequências **perto** uma da outra, a resposta incha e murcha:

$$
x = A\,\operatorname{sen}\left(\frac{\omega_0 - \omega}{2}t\right)\operatorname{sen}\left(\frac{\omega_0 + \omega}{2}t\right)
$$

com $A = \frac{2F}{\omega_0^2 - \omega^2}$.

```conta
De onde vem, sem freio e partindo do repouso
x_p = a\cos\omega t | fora do ritmo, o chute comum serve
-\omega^2a + \omega_0^2a = F \Rightarrow a = \frac{F}{\omega_0^2 - \omega^2} | substitua em $x'' + \omega_0^2x = F\cos\omega t$
x = C_1\cos\omega_0t + C_2\operatorname{sen}\omega_0t + a\cos\omega t | some a homogênea
x(0) = C_1 + a = 0 \Rightarrow C_1 = -a | parte do zero
x'(0) = C_2\omega_0 = 0 \Rightarrow C_2 = 0 | e parado
x = a(\cos\omega t - \cos\omega_0t) | duas ondas de ritmos vizinhos
\cos p - \cos q = 2\operatorname{sen}\frac{q - p}{2}\operatorname{sen}\frac{q + p}{2} | diferença vira produto
x = 2a\operatorname{sen}\left(\frac{\omega_0 - \omega}{2}t\right)\operatorname{sen}\left(\frac{\omega_0 + \omega}{2}t\right) | com $p = \omega t$ e $q = \omega_0t$; e $2a$ é o $A$
```

O primeiro seno é **lento**: é o contorno. O segundo é rápido: é o som.

```figura
titulo: Duas frequências vizinhas
plano: -0.6 25 -2.6 2.6
altura: 260
marcas: 5 1
controle: d 0.1 1 0.5 0.1
leitura: diferença {d}: um batimento a cada {2*pi/d}
curva lilas: 2*sen(d*x/2)*sen((8-d)*x/2) 0 25
curva ambar: 2*sen(d*x/2) 0 25
curva ambar: -2*sen(d*x/2) 0 25
```

É o “uaa-uaa-uaa” de duas cordas quase afinadas. O afinador aperta até o batimento **sumir**.

## Usar

**Uma máquina de 100 kg está sobre molas de $k = 40.000$ N/m. Que rotação evitar?**

### 1. Frequência natural

$\omega_0 = \sqrt{\frac{40000}{100}} = 20$ rad/s

### 2. Em voltas por segundo

$\frac{20}{2\pi} \approx 3,2$ Hz

### 3. Em rotações por minuto

$3,18 \cdot 60 \approx 191$ rpm

```conta
Por que essas contas
\omega_0 = \sqrt{\frac{40000}{100}} = \sqrt{400} = 20 | $\sqrt{\frac{k}{m}}$: o ritmo da mola, em radianos por segundo
f = \frac{20}{2\pi} \approx \frac{20}{6,283} \approx 3,18 | uma volta tem $2\pi$ radianos
3,18 \cdot 60 \approx 191 | um minuto tem 60 segundos
```

É por isso que a lavadora sacode em certo momento da centrifugação e **acalma** ao acelerar: ela atravessou a ressonância.

> [!nao] Achar que ressonância precisa de força grande
>
> Precisa de **ritmo** e de pouco freio. Com $c = 0,1$ e $\omega_0 = 1$, a resposta é dez vezes a de uma força parada do mesmo tamanho.

> [!atencao] Pico exatamente em ω₀?
>
> Com freio, o pico fica um pouco **antes**: $\omega = \sqrt{\omega_0^2 - \frac{c^2}{2}}$. Com pouco freio, a diferença é desprezível.

```conta
O pico com freio
h(w) = (\omega_0^2 - w)^2 + c^2w | chame $w = \omega^2$: é o que está dentro da raiz
h'(w) = -2(\omega_0^2 - w) + c^2 = 0 | $A$ é maior onde $h$ é menor: derive e iguale a zero
w = \omega_0^2 - \frac{c^2}{2} | isole
\omega = \sqrt{1 - \frac{0,16}{2}} \approx 0,96 | com $\omega_0 = 1$ e $c = 0,4$
```

## Indo mais fundo: a ponte que quase todos explicam errado

O vídeo da ponte de **Tacoma**, de 1940, retorcendo-se até cair, é mostrado em milhares de aulas como ressonância. Não foi bem isso. O vento era **constante**, sem ritmo nenhum. O que houve foi pior: ao torcer, a ponte mudava o jeito como o vento a empurrava, e esse empurrão a torcia **mais**. O próprio movimento criava a força. Na equação, é como se o freio $c$ ficasse **negativo**. O nome é *flutter*, e quem projeta asas de avião vive para evitá-lo.

Um caso em que o ritmo mandou foi o da **Ponte do Milênio**, em Londres, no ano 2000. No dia da inauguração, a multidão fez a passarela oscilar de leve para os lados. Para não perder o equilíbrio, cada pessoa ajustou o passo ao balanço, sem perceber. Milhares passaram a andar **no ritmo da ponte**, e ela balançou mais. Foi fechada dois dias depois e recebeu dezenas de amortecedores. Aumentaram o $c$.

## Treine

**1.** Frequência natural de $x'' + 16x = \cos\omega t$.

> [!resposta] Ver a resposta
>
> O número ao lado de $x$ é $\omega_0^2 = 16$.
>
> $\omega_0 = \sqrt{16}$ = **4 rad/s**. O lado direito não muda a frequência natural.

**2.** Com $\omega_0 = 2$, $c = 0,5$ e $F = 3$, qual é a amplitude em $\omega = 2$?

> [!resposta] Ver a resposta
>
> $\omega = \omega_0$, então $(\omega_0^2 - \omega^2)^2 = 0$.
>
> $A = \frac{F}{\sqrt{c^2\omega^2}} = \frac{F}{c\omega} = \frac{3}{0,5 \cdot 2}$ = **3**.

**3.** Duas cordas soam a 440 e 443 Hz. Quantos batimentos por segundo?

> [!resposta] Ver a resposta
>
> O contorno tem metade da diferença: $\frac{443 - 440}{2} = 1,5$ volta por segundo.
>
> Cada volta do contorno incha o som duas vezes, no alto e embaixo: $1,5 \cdot 2 = 3$.
>
> **3 batimentos por segundo**, a diferença das frequências.
