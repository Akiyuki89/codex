> [!definicao]
>
> O gráfico do **seno** é uma **onda**. No eixo deitado fica o ângulo girado, e no eixo em pé, a **altura** do ponto naquele ângulo. Como a roda se repete a cada volta, a onda também.

> [!analogia] A caneta na roda-gigante
>
> Prenda uma caneta na cadeira da roda-gigante e puxe um papel de lado enquanto ela gira. A caneta só sobe e desce. Mas o papel **anda**, e o risco vira uma onda. O gráfico não é outro assunto: é a roda-gigante, **contada ao longo do tempo**.

```figura
titulo: O círculo se desenrola em onda
plano: -2.4 6.9 -1.6 1.6
altura: 170
marcas: 0 0
circulo neutro: -1.2 0 1
passo: Em 90°, o ponto está no topo. A onda também.
curva verde: sen(x) 0 pi/2
segmento neutro: -1.2 0 -1.2 1
ponto ambar: -1.2 1
ponto ambar: pi/2 1 | 90° @ 2.3 1.2
tracejado ambar: -1.2 1 pi/2 1
passo: Em 180°, ele voltou à altura do centro.
curva verde: sen(x) 0 pi
segmento neutro: -1.2 0 -2.2 0
ponto ambar: -2.2 0
ponto ambar: pi 0 | 180° @ 3.6 0.35
tracejado ambar: -2.2 0 pi 0
passo: Em 270°, o ponto está no fundo.
curva verde: sen(x) 0 3*pi/2
segmento neutro: -1.2 0 -1.2 -1
ponto ambar: -1.2 -1
ponto ambar: 3*pi/2 -1 | 270° @ 5.6 -1.2
tracejado ambar: -1.2 -1 3*pi/2 -1
passo: Em 360°, a volta fecha, e a onda está pronta para se repetir.
curva verde: sen(x) 0 2*pi
segmento neutro: -1.2 0 -0.2 0
ponto ambar: -0.2 0
ponto ambar: 2*pi 0 | 360° @ 6.3 0.4
tracejado ambar: -0.2 0 2*pi 0
```

## Desenhar o seno com cinco pontos

Uma onda inteira precisa só de **cinco** marcas, uma a cada quarto de volta:

| $x$ | $0$ | $\frac{\pi}{2}$ | $\pi$ | $\frac{3\pi}{2}$ | $2\pi$ |
| --- | --- | --- | --- | --- | --- |
| $\operatorname{sen} x$ | $0$ | $1$ | $0$ | $-1$ | $0$ |
| em palavras | meio | topo | meio | fundo | meio |

```conta
Quer mais pontos entre o meio e o topo? Use os ângulos notáveis
x = \frac{\pi}{6}: \; \operatorname{sen} x = 0,5 | $30°$: já na metade da altura
x = \frac{\pi}{4}: \; \operatorname{sen} x \approx 0,71 | $45°$
x = \frac{\pi}{3}: \; \operatorname{sen} x \approx 0,87 | $60°$: quase no topo
x = \frac{\pi}{2}: \; \operatorname{sen} x = 1 | $90°$: o topo
```

Marque os cinco e ligue com uma curva **suave**, arredondada nas pontas. Depois copie para os dois lados.

> [!nao] Não ligue com linhas retas
>
> Perto do topo, a roda-gigante quase não muda de altura: a onda é **achatada** ali. No meio, muda depressa: ela é **íngreme**. Um zigue-zague de retas perde isso.

## E o cosseno

O cosseno é o **desvio para o lado**. No começo da volta, você está todo à direita: vale 1. Então ele começa no **topo**.

| $x$ | $0$ | $\frac{\pi}{2}$ | $\pi$ | $\frac{3\pi}{2}$ | $2\pi$ |
| --- | --- | --- | --- | --- | --- |
| $\cos x$ | $1$ | $0$ | $-1$ | $0$ | $1$ |

```figura
titulo: Seno em verde, cosseno em lilás
plano: -pi 3*pi -1.6 1.6
altura: 200
marcas: pi/2 1
curva verde: sen(x) | sen x @ 1.6 1.35
curva lilas: cos(x) | cos x @ -0.7 1.35
```

São a **mesma onda**. O cosseno só está um quarto de volta adiantado:

$$
\cos x = \operatorname{sen}\left(x + \frac{\pi}{2}\right)
$$

```conta
Por que vale, e três testes
(\cos x,\ \operatorname{sen} x) \to (-\operatorname{sen} x,\ \cos x) | um quarto de volta: o que era desvio vira altura
\operatorname{sen}\left(x + \frac{\pi}{2}\right) = \cos x | leia a altura do ponto novo
x = 0: \; \operatorname{sen}\frac{\pi}{2} = 1 = \cos 0 | topo com topo
x = \frac{\pi}{2}: \; \operatorname{sen}\pi = 0 = \cos\frac{\pi}{2} | meio com meio
x = \pi: \; \operatorname{sen}\frac{3\pi}{2} = -1 = \cos\pi | fundo com fundo
```

## O retrato das duas

| | Seno | Cosseno |
| --- | --- | --- |
| começa em | $0$, subindo | $1$, no topo |
| vale zero em | $0, \pi, 2\pi, \ldots$ | $\frac{\pi}{2}, \frac{3\pi}{2}, \ldots$ |
| maior e menor valor | $1$ e $-1$ | $1$ e $-1$ |
| repete a cada | $2\pi$ | $2\pi$ |
| espelho no eixo em pé | [ímpar](/conceitos/funcoes-pares-e-impares) | [par](/conceitos/funcoes-pares-e-impares) |

O **domínio** das duas são todos os reais: você pode girar quanto quiser. A **imagem** é $[-1, 1]$: nunca sai do círculo.

## O que é ser periódica

Uma função é **periódica** quando se repete em intervalos iguais. O tamanho do pedaço que se repete é o **período**.

$$
\operatorname{sen}(x + 2\pi) = \operatorname{sen} x
$$

É a mesma frase dos [arcos côngruos](/conceitos/arcos-congruos): uma volta inteira leva ao mesmo lugar.

> [!atencao] O eixo deitado está em radianos
>
> O $\pi$ do eixo é o número $3,14$: é ali que a onda cruza o meio. Em graus, a onda inteira ocuparia 360 unidades de largura por 2 de altura, e pareceria uma linha reta.

## Onde há ondas

Tudo o que vai e volta de forma suave: o pêndulo, a maré, a temperatura ao longo do ano, a corda do violão, a luz, a rede elétrica. Quando os cientistas veem algo que **se repete**, a primeira tentativa é um seno.

## Indo mais fundo: por que a onda é achatada no topo

Compare quanto a altura muda em passos iguais de $15°$:

| De | Para | A altura sobe |
| --- | --- | --- |
| $0°$ | $15°$ | $0,26$ |
| $45°$ | $60°$ | $0,16$ |
| $75°$ | $90°$ | $0,03$ |

As contas da tabela: $\operatorname{sen} 15° - \operatorname{sen} 0° \approx 0,26 - 0$; $\operatorname{sen} 60° - \operatorname{sen} 45° \approx 0,87 - 0,71$; e $\operatorname{sen} 90° - \operatorname{sen} 75° \approx 1 - 0,97$.

O giro é sempre o mesmo. Mas, no começo, a cadeira da roda anda quase **na vertical**, e perto do topo, quase **na horizontal**. O mesmo passo rende muita altura em um lugar e quase nenhuma no outro.

É também por isso que os dias mudam de duração devagar no auge do verão e do inverno, e depressa no outono e na primavera: a duração do dia segue uma onda parecida com o seno.

## Treine

**1.** Quanto vale o seno em $x = \frac{5\pi}{2}$? Use o gráfico.

> [!resposta] Ver a resposta
>
> $\frac{5\pi}{2} = \frac{4\pi}{2} + \frac{\pi}{2} = 2\pi + \frac{\pi}{2}$: uma volta e mais um quarto.
>
> $\operatorname{sen}\frac{5\pi}{2} = \operatorname{sen}\frac{\pi}{2}$.
>
> Está no topo: **1**.

**2.** Entre $0$ e $4\pi$, quantas vezes o cosseno vale $-1$?

> [!resposta] Ver a resposta
>
> De $0$ a $4\pi$ cabem $\frac{4\pi}{2\pi} = 2$ ondas.
>
> Cada uma chega a $-1$ uma vez, no meio: em $\pi$ e em $\pi + 2\pi = 3\pi$.
>
> **2 vezes**.

**3.** Para que valores de $x$, entre $0$ e $2\pi$, o seno está subindo?

> [!resposta] Ver a resposta
>
> De $0$ a $\frac{\pi}{2}$ e de $\frac{3\pi}{2}$ a $2\pi$. É quando a cadeira está do lado **direito** da roda.
