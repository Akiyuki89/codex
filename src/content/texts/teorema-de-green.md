> [!definicao]
>
> Se $C$ é uma curva **fechada**, percorrida com a região $D$ sempre **à esquerda**:

$$
\oint_C P\, dx + Q\, dy = \iint_D \left(\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right) dA
$$

> [!analogia] Os pares de vizinhos na quadra
>
> Encha uma praça de crianças, cada uma girando os braços no mesmo sentido. Entre duas vizinhas, os braços passam em direções **opostas**: um sobe, o outro desce, e se cancelam. Só sobram os braços de quem está na **borda** da praça. Então o giro de todo mundo lá dentro aparece, somado, em quem dá a volta por fora.

```figura
titulo: Os giros de dentro se cancelam
plano: -0.5 2.5 -0.4 2.4
altura: igual
eixos: nenhum
passo: Cada quadradinho gira no mesmo sentido.
retangulo neutro: 0 0 1 1
retangulo neutro: 0 1 1 1
retangulo neutro: 1 0 1 1
retangulo neutro: 1 1 1 1
seta lilas: 0.2 0.1 0.8 0.1
seta lilas: 0.9 0.2 0.9 0.8
seta lilas: 0.8 0.9 0.2 0.9
seta lilas: 0.1 0.8 0.1 0.2
seta lilas: 0.2 1.1 0.8 1.1
seta lilas: 0.9 1.2 0.9 1.8
seta lilas: 0.8 1.9 0.2 1.9
seta lilas: 0.1 1.8 0.1 1.2
seta lilas: 1.2 0.1 1.8 0.1
seta lilas: 1.9 0.2 1.9 0.8
seta lilas: 1.8 0.9 1.2 0.9
seta lilas: 1.1 0.8 1.1 0.2
seta lilas: 1.2 1.1 1.8 1.1
seta lilas: 1.9 1.2 1.9 1.8
seta lilas: 1.8 1.9 1.2 1.9
seta lilas: 1.1 1.8 1.1 1.2
passo: Nas paredes comuns, um sobe e o outro desce: cancelam.
retangulo neutro: 0 0 1 1
retangulo neutro: 1 0 1 1
retangulo neutro: 0 1 1 1
retangulo neutro: 1 1 1 1
seta erro: 0.9 0.2 0.9 0.8
seta erro: 1.1 0.8 1.1 0.2
seta erro: 0.9 1.2 0.9 1.8
seta erro: 1.1 1.8 1.1 1.2
seta erro: 0.8 0.9 0.2 0.9
seta erro: 0.2 1.1 0.8 1.1
seta erro: 1.8 0.9 1.2 0.9
seta erro: 1.2 1.1 1.8 1.1
passo: Só sobra a volta por fora.
retangulo neutro: 0 0 2 2
seta verde: 0.1 0 1.9 0
seta verde: 2 0.1 2 1.9
seta verde: 1.9 2 0.1 2
seta verde: 0 1.9 0 0.1
```

O giro de **um** quadradinho é $Q_x - P_y$, por unidade de área. É o [rotacional](/conceitos/rotacional).

## Usar: trocar uma conta feia

**$\oint_C (5y - e^{x^2})\, dx + (8x + \cos y^3)\, dy$, no círculo de raio 2, anti-horário.**

### 1. Direto?

$e^{x^2}$ na curva: sem chance

### 2. As derivadas

$Q_x = 8$, $P_y = 5$

### 3. Green

$\iint_D (8 - 5)\, dA$

### 4. Resultado

$3 \cdot \text{área} = 3 \cdot 4\pi = 12\pi$

As partes feias sumiram: $e^{x^2}$ não depende de $y$, e $\cos y^3$ não depende de $x$.

## O sentido

```figura
titulo: A região fica à esquerda de quem anda
plano: -2.6 2.6 -2 2
altura: igual
eixos: nenhum
passo: Borda simples: anti-horário.
disco lilas: 0 0 1.5
arco verde: 0 0 1.5 -60 60
seta verde: 1.06 1.06 0.75 1.3
seta verde: -1.06 -1.06 -0.75 -1.3
passo: Com furo: a borda de dentro vai no sentido horário.
disco lilas: 0 0 1.7
disco neutro: 0 0 0.7
seta verde: 1.2 1.2 0.88 1.45
seta verde: -1.2 -1.2 -0.88 -1.45
seta ambar: 0.4 0.57 0.62 0.33
seta ambar: -0.4 -0.57 -0.62 -0.33
```

No sentido contrário, o resultado troca de sinal.

## Medir área só pela borda

Escolha $P$ e $Q$ com $Q_x - P_y = 1$. A dupla vira a **área**:

$$
A = \oint x\, dy = -\oint y\, dx = \frac{1}{2}\oint x\, dy - y\, dx
$$

**Elipse:** $x = a\cos t$, $y = b\operatorname{sen} t$.

$$
\frac{1}{2}\int_0^{2\pi} (ab\cos^2 t + ab\operatorname{sen}^2 t)\, dt = \pi ab
$$

## A fórmula do agrimensor

Em um polígono, a integral vira uma soma pelos vértices, em ordem anti-horária:

$$
A = \frac{1}{2}\sum \left(x_i\, y_{i+1} - x_{i+1}\, y_i\right)
$$

**Terreno com cantos $(0, 0)$, $(4, 0)$, $(3, 3)$, $(1, 2)$:**

| De | Para | $x_i y_{i+1} - x_{i+1} y_i$ |
| --- | --- | --- |
| $(0, 0)$ | $(4, 0)$ | $0$ |
| $(4, 0)$ | $(3, 3)$ | $12$ |
| $(3, 3)$ | $(1, 2)$ | $6 - 3 = 3$ |
| $(1, 2)$ | $(0, 0)$ | $0$ |

Área: $\frac{15}{2} = 7,5$. Sem medir ângulo nem altura.

> [!nao] Usar com curva aberta
>
> Green exige curva **fechada**. Se a curva é aberta, feche com um segmento, use o teorema e **subtraia** a parte que você acrescentou.

> [!nao] Usar com um furo no campo
>
> Se o campo não existe em algum ponto de dentro, como o [redemoinho](/conceitos/campos-conservativos) na origem, o teorema não vale direto. Recorte o ponto com um círculo pequeno.

> [!nao] Trocar a ordem da subtração
>
> É $Q_x$ **menos** $P_y$. Memorize: a letra que vem depois é derivada na variável que vem antes.

## Indo mais fundo: o aparelho que mede áreas passeando

Em 1854, o suíço Jakob Amsler inventou o **planímetro polar**: um braço articulado com uma rodinha. Você passa a ponta pelo contorno de um lago no mapa, volta ao início e lê, no contador da rodinha, a **área** do lago. Parece mágica: o aparelho nunca entrou no lago.

É Green em metal. A rodinha soma a parte do movimento em uma direção, ou seja, faz uma integral de linha. O braço foi desenhado para que o campo correspondente tenha $Q_x - P_y$ constante. Engenheiros usaram planímetros por mais de cem anos, para medir terrenos, seções de navios e diagramas de motores. Hoje, quando você contorna um terreno com o celular e o aplicativo informa os hectares, a fórmula que roda é a do agrimensor.

## Treine

**1.** $\oint -y\, dx + x\, dy$ em um quadrado de lado 3.

> [!resposta] Ver a resposta
>
> $Q_x - P_y = 2$: $2 \cdot 9 = 18$.

**2.** $\oint 2xy\, dx + x^2\, dy$ em qualquer curva fechada.

> [!resposta] Ver a resposta
>
> $2x - 2x = 0$: zero. O campo é conservativo.

**3.** Área do triângulo $(0, 0)$, $(5, 1)$, $(2, 4)$ pela fórmula do agrimensor.

> [!resposta] Ver a resposta
>
> $\frac{1}{2}(0 + 20 - 2 + 0) = 9$.
