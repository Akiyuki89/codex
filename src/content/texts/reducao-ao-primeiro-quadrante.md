> [!definicao]
>
> **Reduzir ao primeiro quadrante** é trocar um ângulo qualquer por um entre $0°$ e $90°$ que tenha o **mesmo valor** de seno, cosseno e tangente, e depois acertar o **sinal**.

> [!analogia] Um carimbo e quatro cantos
>
> Imagine um carimbo com um ponto, e uma folha dobrada em quatro. Carimbe um canto e aperte a folha: o ponto aparece nos **quatro**, à mesma distância das dobras. O círculo tem essa simetria. Conhecendo um quarto dele, você conhece tudo. Só muda se está em cima ou embaixo, à direita ou à esquerda.

```figura
titulo: Quatro pontos, os mesmos números
plano: -1.7 1.7 -1.4 1.4
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
passo: 30° está no primeiro quadrante: (√3/2, 1/2).
segmento verde: 0 0 cos(pi/6) 0.5
ponto verde: cos(pi/6) 0.5 | 30° @ 1.15 0.6
arco verde: 0 0 0.4 0 30
passo: 150° é o espelho dele: mesma altura, lado oposto. Faltam 30° para o eixo.
segmento neutro: 0 0 cos(pi/6) 0.5
segmento lilas: 0 0 -cos(pi/6) 0.5
ponto neutro: cos(pi/6) 0.5 | 30° @ 1.15 0.6
ponto lilas: -cos(pi/6) 0.5 | 150° @ -1.2 0.6
arco lilas: 0 0 0.4 150 180
passo: 210° passou 30° do eixo, e para 330° faltam 30° até a volta. A altura troca de sinal.
segmento neutro: 0 0 cos(pi/6) 0.5
segmento neutro: 0 0 -cos(pi/6) 0.5
segmento erro: 0 0 -cos(pi/6) -0.5
segmento ambar: 0 0 cos(pi/6) -0.5
ponto neutro: cos(pi/6) 0.5 | 30° @ 1.15 0.6
ponto neutro: -cos(pi/6) 0.5 | 150° @ -1.2 0.6
ponto erro: -cos(pi/6) -0.5 | 210° @ -1.2 -0.6
ponto ambar: cos(pi/6) -0.5 | 330° @ 1.2 -0.6
arco erro: 0 0 0.4 180 210
arco ambar: 0 0 0.4 330 360
```

## O ângulo de referência

É **quantos graus faltam, ou sobram, até o eixo deitado** mais próximo. Sempre entre $0°$ e $90°$.

| Onde o ângulo está | Referência |
| --- | --- |
| 1º quadrante | o próprio $\theta$ |
| 2º quadrante | $180° - \theta$ |
| 3º quadrante | $\theta - 180°$ |
| 4º quadrante | $360° - \theta$ |

Só há dois números para comparar: **180** e **360**. Nunca 90 nem 270.

> [!nao] Medir a partir do eixo em pé
>
> Para $120°$, há quem use $120° - 90° = 30°$. Errado: a referência é $180° - 120° = 60°$. Pelo eixo em pé, o seno e o cosseno saem **trocados**.

## O método

**Quanto vale $\cos 240°$?**

### 1. Quadrante

Entre $180°$ e $270°$: **3º**.

### 2. Referência

$240° - 180° = 60°$

### 3. Valor

$\cos 60° = \frac{1}{2}$

### 4. Sinal

No 3º quadrante, está à esquerda: negativo. $\cos 240° = -\frac{1}{2}$

## Mais exemplos

| Ângulo | Referência | Resultado |
| --- | --- | --- |
| $\operatorname{sen} 135°$ | $45°$, 2º | $+\frac{\sqrt{2}}{2}$ |
| $\cos 150°$ | $30°$, 2º | $-\frac{\sqrt{3}}{2}$ |
| $\tg 225°$ | $45°$, 3º | $+1$ |
| $\operatorname{sen} 300°$ | $60°$, 4º | $-\frac{\sqrt{3}}{2}$ |

**Com ângulos grandes ou negativos**, tire antes as [voltas](/conceitos/arcos-congruos). $\operatorname{sen} 870°$: $870° - 720° = 150°$. Segundo quadrante, referência $30°$, positivo: $\frac{1}{2}$.

**Em radianos**, o método é o mesmo, com $\pi$ e $2\pi$. $\operatorname{sen} \frac{4\pi}{3}$: passou $\frac{\pi}{3}$ de $\pi$, está no 3º, e o resultado é $-\frac{\sqrt{3}}{2}$.

## O círculo todo, com uma fatia só

Com $30°$, $45°$ e $60°$, e as quatro reflexões, você tem **12** ângulos exatos, mais os quatro dos eixos:

$$
30°,\; 45°,\; 60° \;\to\; 120°,\; 135°,\; 150° \;\to\; 210°,\; 225°,\; 240° \;\to\; 300°,\; 315°,\; 330°
$$

> [!sim] Uma imagem para levar
>
> Desenhe um **retângulo** dentro do círculo, com os lados paralelos aos eixos. Os quatro cantos são os quatro parentes. Todos têm os mesmos números, só mudam os sinais.

## Indo mais fundo: as fórmulas por trás

O que o desenho mostra, em símbolos:

| Ângulo | seno | cosseno |
| --- | --- | --- |
| $180° - \theta$ | $\operatorname{sen} \theta$ | $-\cos \theta$ |
| $180° + \theta$ | $-\operatorname{sen} \theta$ | $-\cos \theta$ |
| $360° - \theta$ | $-\operatorname{sen} \theta$ | $\cos \theta$ |

São a tabela de referência lida ao contrário. Em cada linha, procure se o ponto foi espelhado para o lado, para baixo ou para os dois.

A primeira explica por que dois ângulos **suplementares** têm o mesmo seno. É ela que cria a segunda resposta na [lei dos senos](/conceitos/lei-dos-senos).

## Treine

**1.** Calcule $\cos 315°$ e $\tg 150°$.

> [!resposta] Ver a resposta
>
> $315°$: referência $45°$, à direita: $\frac{\sqrt{2}}{2}$. $150°$: referência $30°$, sinais diferentes: $-\frac{\sqrt{3}}{3}$.

**2.** Se $\operatorname{sen} 20° \approx 0,34$, quanto valem $\operatorname{sen} 160°$ e $\operatorname{sen} 200°$?

> [!resposta] Ver a resposta
>
> A referência dos dois é $20°$. $160°$ está em cima: $0,34$. $200°$ está embaixo: $-0,34$.

**3.** Calcule $\operatorname{sen}(-420°)$.

> [!resposta] Ver a resposta
>
> $-420° + 720° = 300°$. Quarto quadrante, referência $60°$: $-\frac{\sqrt{3}}{2}$.
