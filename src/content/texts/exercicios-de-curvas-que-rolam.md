> [!analogia] O chiclete no pneu
>
> Cole um chiclete no pneu da bicicleta e ande. O caminho dele não é um círculo, é uma sequência de arcos: ele anda **e** gira. Troque o chão por outra roda, e nascem estrelas e corações. Todas saem de duas contas somadas: onde está o centro, e o giro.

```figura
titulo: O caminho do chiclete
plano: -0.6 13.2 -1.4 4.6
altura: igual
marcas: 2 1
controle: g 0.25 12.5 4 0.25
leitura: chiclete em ({g-sen(g)}, {1-cos(g)})
circulo neutro: g 1 1
parametrica verde: t-sen(t) 1-cos(t) 0 g
segmento ambar: g 1 g-sen(g) 1-cos(g)
ponto lilas: g-sen(g) 1-cos(g)
```

## Fácil

**1.** Uma roda de raio 1 dá uma volta. Quanto o centro anda?

> [!resposta] Ver a resolução
>
> Uma volta de pneu no chão: $2\pi \approx 6,28$.

**2.** Qual é a altura máxima da cicloide de uma roda de raio 35 cm?

> [!resposta] Ver a resolução
>
> O topo da roda: $2 \cdot 35 = 70$ cm.

**3.** Um círculo de raio 1 rola **por dentro** de um de raio 5. Quantos bicos?

> [!resposta] Ver a resolução
>
> $\frac{5}{1} = 5$ bicos.

**4.** A astroide $x = 2\cos^3 t$, $y = 2\operatorname{sen}^3 t$ toca os eixos onde?

> [!resposta] Ver a resolução
>
> Nos bicos: $(\pm 2, 0)$ e $(0, \pm 2)$.

**5.** Você desenrola o fio de um carretel mantendo-o esticado. Como se chama a curva da ponta?

> [!resposta] Ver a resolução
>
> **Evolvente** do círculo.

## Médio

**6.** Em $x = t - \operatorname{sen} t$, $y = 1 - \cos t$, qual é a velocidade em $t = 0$ e em $t = \pi$?

> [!resposta] Ver a resolução
>
> $(1 - \cos t, \operatorname{sen} t)$.
>
> Em $t = 0$: $(0, 0)$, **parado**, no chão.
>
> Em $t = \pi$: $(2, 0)$, o **dobro** do centro, no topo.

**7.** Quanto mede um arco da cicloide de raio 1?

> [!resposta] Ver a resolução
>
> Rapidez: $\sqrt{2 - 2\cos t} = 2\operatorname{sen}\frac{t}{2}$.
>
> $\int_0^{2\pi} 2\operatorname{sen}\frac{t}{2}\, dt = 8$. Um número redondo, sem $\pi$.

**8.** Um círculo de raio 1 rola por fora de outro de raio 1. Quantos bicos tem a curva? Que nome tem?

> [!resposta] Ver a resolução
>
> $\frac{1}{1} = 1$ bico: é a **cardioide**, um coração.

**9.** Escreva a astroide de tamanho 1 sem o $t$.

> [!resposta] Ver a resolução
>
> $x^{2/3} = \cos^2 t$ e $y^{2/3} = \operatorname{sen}^2 t$.
>
> $x^{2/3} + y^{2/3} = 1$

**10.** Uma roda de raio 2 rola por dentro de uma de raio 4. Que curva desenha?

> [!resposta] Ver a resolução
>
> Dois “bicos”: uma **linha reta**, o diâmetro da maior.
>
> Serve para transformar giro em vaivém. É o par de Tusi.

## Difícil

**11.** Qual é a área embaixo de um arco da cicloide de raio 1?

> [!resposta] Ver a resolução
>
> $\int y\, dx = \int_0^{2\pi} (1 - \cos t)^2\, dt = 2\pi + \pi = 3\pi$
>
> Três vezes a área da roda.

**12.** Um círculo de raio 2 rola por fora de um de raio 6. Quantas voltas dá sobre si até voltar ao começo?

> [!resposta] Ver a resolução
>
> O centro anda em um círculo de raio 8: caminho $16\pi$.
>
> Cada giro cobre $4\pi$: **4** voltas. Uma a mais que os 3 bicos.

**13.** Mostre que todo pedaço da tangente à astroide de tamanho 1, entre os eixos, mede 1.

> [!resposta] Ver a resolução
>
> Em $(\cos^3 t, \operatorname{sen}^3 t)$, a inclinação é $-\tg t$.
>
> A tangente corta os eixos em $(\cos t, 0)$ e $(0, \operatorname{sen} t)$.
>
> Distância: $\sqrt{\cos^2 t + \operatorname{sen}^2 t} = 1$. É a escada de 1 m escorregando.

**14.** Uma cabra está presa por uma corda de comprimento $\pi$ na parede de um silo redondo de raio 1. Que curva ela percorre com a corda esticada, enrolando no silo? Até que distância do centro chega?

> [!resposta] Ver a resolução
>
> Enrolando, a corda solta diminui: é uma **evolvente**.
>
> Com a corda toda solta, tangente ao silo: $\sqrt{1 + \pi^2} \approx 3,30$ do centro.

**15.** Solte duas bolinhas em uma rampa em forma de cicloide virada, uma do alto e outra quase no fundo. Quem chega antes ao fundo?

> [!resposta] Ver a resolução
>
> **Empate.** A de cima anda mais, mas ganha mais velocidade, na medida exata.
>
> É a curva **tautócrona**. Ela também é a descida mais rápida entre dois pontos.

## Muito difícil

**16.** Em uma roda de trem, a borda fica **abaixo** do trilho. Mostre que há um ponto da roda que anda para trás.

> [!resposta] Ver a resolução
>
> Roda de raio 1 e borda de raio $R > 1$: $x = t - R\operatorname{sen} t$.
>
> $x' = 1 - R\cos t$. Embaixo, $t = 0$: $x' = 1 - R < 0$.
>
> A parte mais baixa da borda vai para **trás**, mesmo no trem mais rápido.

**17.** Mostre que a tangente à cicloide passa sempre pelo ponto mais **alto** da roda.

> [!resposta] Ver a resolução
>
> Velocidade: $(1 - \cos t, \operatorname{sen} t)$. O alto da roda está em $(t, 2)$.
>
> Do ponto até o alto: $(\operatorname{sen} t, 1 + \cos t)$.
>
> São paralelos: $(1 - \cos t)(1 + \cos t) - \operatorname{sen}^2 t = 0$. Pronto.

**18.** Ache o comprimento total da astroide $x = \cos^3 t$, $y = \operatorname{sen}^3 t$.

> [!resposta] Ver a resolução
>
> $x' = -3\cos^2 t\operatorname{sen} t$ e $y' = 3\operatorname{sen}^2 t\cos t$.
>
> Rapidez: $3\lvert \operatorname{sen} t\cos t \rvert$.
>
> Em um quarto: $\int_0^{\pi/2} 3\operatorname{sen} t\cos t\, dt = \frac{3}{2}$. Total: **6**.

**19.** Ache a área da astroide do exercício 18.

> [!resposta] Ver a resolução
>
> Por Green: $\frac{1}{2}\int_0^{2\pi} (xy' - yx')\, dt = \frac{3}{2}\int_0^{2\pi} \operatorname{sen}^2 t\cos^2 t\, dt$.
>
> $\operatorname{sen}^2 t\cos^2 t = \frac{\operatorname{sen}^2 2t}{4}$, com integral $\frac{\pi}{4}$ na volta.
>
> $\frac{3\pi}{8}$: três oitavos do círculo em volta.

**20.** Um círculo de raio $r$ rola **por dentro** de um de raio $R$. Quantas voltas ele dá em torno de si até voltar ao começo? Teste com $R = 4$ e $r = 1$.

> [!resposta] Ver a resolução
>
> O centro anda em um círculo de raio $R - r$. Rolar sem escorregar: voltas $= \frac{2\pi(R - r)}{2\pi r} = \frac{R}{r} - 1$.
>
> Com 4 e 1: **3** voltas, e não 4.
>
> Por fora seria $\frac{R}{r} + 1 = 5$. O caminho curvo soma ou tira uma volta.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 11, 15, 16 e 17:** [Cicloide: o caminho da roda](/conceitos/cicloide)
- **3, 8, 10, 12 e 20:** [Epicicloides e hipocicloides](/conceitos/epicicloides-e-hipocicloides)
- **4, 9, 13, 18 e 19:** [Astroide](/conceitos/astroide)
- **5 e 14:** [Evolvente: o barbante que se desenrola](/conceitos/evolvente)
