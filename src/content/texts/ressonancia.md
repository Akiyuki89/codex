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

Aquele $t$, que parecia um truque de álgebra, é a **amplitude crescendo**.

## Com freio: a curva de ressonância

A amplitude final, depois que o transiente some:

$$
A(\omega) = \frac{F}{\sqrt{(\omega_0^2 - \omega^2)^2 + c^2\omega^2}}
$$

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

com $A = \frac{2F}{\omega_0^2 - \omega^2}$. O primeiro seno é **lento**: é o contorno. O segundo é rápido: é o som.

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

$3,2 \cdot 60 \approx 191$ rpm

É por isso que a lavadora sacode em certo momento da centrifugação e **acalma** ao acelerar: ela atravessou a ressonância.

> [!nao] Achar que ressonância precisa de força grande
>
> Precisa de **ritmo** e de pouco freio. Com $c = 0,1$ e $\omega_0 = 1$, a resposta é dez vezes a de uma força parada do mesmo tamanho.

> [!atencao] Pico exatamente em ω₀?
>
> Com freio, o pico fica um pouco **antes**: $\omega = \sqrt{\omega_0^2 - \frac{c^2}{2}}$. Com pouco freio, a diferença é desprezível.

## Indo mais fundo: a ponte que quase todos explicam errado

O vídeo da ponte de **Tacoma**, de 1940, retorcendo-se até cair, é mostrado em milhares de aulas como ressonância. Não foi bem isso. O vento era **constante**, sem ritmo nenhum. O que houve foi pior: ao torcer, a ponte mudava o jeito como o vento a empurrava, e esse empurrão a torcia **mais**. O próprio movimento criava a força. Na equação, é como se o freio $c$ ficasse **negativo**. O nome é *flutter*, e quem projeta asas de avião vive para evitá-lo.

Um caso em que o ritmo mandou foi o da **Ponte do Milênio**, em Londres, no ano 2000. No dia da inauguração, a multidão fez a passarela oscilar de leve para os lados. Para não perder o equilíbrio, cada pessoa ajustou o passo ao balanço, sem perceber. Milhares passaram a andar **no ritmo da ponte**, e ela balançou mais. Foi fechada dois dias depois e recebeu dezenas de amortecedores. Aumentaram o $c$.

## Treine

**1.** Frequência natural de $x'' + 16x = \cos\omega t$.

> [!resposta] Ver a resposta
>
> 4 rad/s.

**2.** Com $\omega_0 = 2$, $c = 0,5$ e $F = 3$, qual é a amplitude em $\omega = 2$?

> [!resposta] Ver a resposta
>
> $\frac{3}{0,5 \cdot 2} = 3$.

**3.** Duas cordas soam a 440 e 443 Hz. Quantos batimentos por segundo?

> [!resposta] Ver a resposta
>
> 3.
