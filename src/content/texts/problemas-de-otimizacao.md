> [!definicao]
>
> **Otimizar** é achar a **melhor** opção: maior área, menor custo, menor tempo. Escreva a quantidade como função de **uma** variável e procure o máximo ou o mínimo dela.

> [!analogia] A cerca do sítio
>
> Você tem 100 metros de cerca e quer o **maior** galinheiro retangular. Se fizer comprido e fino, 49 por 1, dá 49 m². Mais gordinho, 40 por 10, dá 400. Existe um formato **melhor que todos**, e nem o muito fino nem o muito largo ganham. O Cálculo acha o ponto certo entre os dois exageros.

```figura
titulo: O mesmo perímetro, áreas diferentes
plano: -4 56 -5 52
altura: igual
eixos: nenhum
controle: largura 5 45 10 1
leitura: {largura} por {50-largura}: área {largura*(50-largura)} m²
retangulo verde: 2 0 largura 50-largura
```

## O roteiro

### 1. Desenhe

Dê letras ao que varia.

### 2. Objetivo

Escreva a função que quer melhorar.

### 3. Restrição

Use a condição do problema para eliminar uma letra.

### 4. Derive e compare

Ache o crítico, confira o intervalo e responda.

## Exemplo 1: a cerca

**Objetivo:** $A = x \cdot y$. **Restrição:** $2x + 2y = 100$, então $y = 50 - x$.

$$
A(x) = x(50 - x) = 50x - x^2, \quad 0 \le x \le 50
$$

$A'(x) = 50 - 2x = 0$ dá $x = 25$. Nas pontas, a área é 0. Resposta: um **quadrado** de 25 m, com **625 m²**.

## Exemplo 2: a caixa sem tampa

**De uma folha de 30 cm por 30 cm, corte um quadradinho em cada canto e dobre. Que corte dá o maior volume?**

```figura
titulo: Corte os cantos e dobre as abas
plano: -4 34 -2 32
altura: igual
eixos: nenhum
passo: A folha tem 30 por 30.
retangulo neutro: 0 0 30 30
passo: Tire um quadrado de lado x de cada canto.
retangulo neutro: 0 0 30 30
retangulo erro: 0 0 5 5 | x
retangulo erro: 25 0 5 5
retangulo erro: 0 25 5 5
retangulo erro: 25 25 5 5
passo: O fundo fica com 30 − 2x de lado. A altura é x.
poligono neutro: 5 0 25 0 25 5 30 5 30 25 25 25 25 30 5 30 5 25 0 25 0 5 5 5
retangulo verde: 5 5 20 20 | 30 − 2x
```

$$
V(x) = x(30 - 2x)^2, \quad 0 \le x \le 15
$$

Produto com cadeia:

$$
V'(x) = (30 - 2x)^2 - 4x(30 - 2x) = (30 - 2x)(30 - 6x)
$$

Zeros: $x = 15$, que não deixa fundo, e $x = 5$. Nas pontas, volume zero. Resposta: corte de **5 cm**, volume $5 \cdot 20^2 = 2000$ cm³.

## Exemplo 3: a lata econômica

**Uma lata cilíndrica de 1 litro, 1000 cm³, com o mínimo de metal.**

**Objetivo:** duas tampas e a lateral, $S = 2\pi r^2 + 2\pi rh$. **Restrição:** $\pi r^2 h = 1000$, então $h = \frac{1000}{\pi r^2}$.

$$
S(r) = 2\pi r^2 + \frac{2000}{r} \qquad S'(r) = 4\pi r - \frac{2000}{r^2} = 0
$$

$$
r = \sqrt[3]{\frac{500}{\pi}} \approx 5,42 \text{ cm} \qquad h \approx 10,84 \text{ cm}
$$

A altura é o **dobro** do raio: a lata mais econômica é tão alta quanto larga.

## Exemplo 4: o lucro

**A 40 reais, vendem-se 200 ingressos. Cada real a mais tira 4 compradores.** Com aumento $x$:

$$
R(x) = (40 + x)(200 - 4x) = 8000 + 40x - 4x^2
$$

$R'(x) = 40 - 8x = 0$ dá $x = 5$. Preço ideal: **45 reais**, com 180 pessoas e **8100 reais**.

## Armadilhas

> [!nao] Derivar com duas letras
>
> Se sobrou $x$ e $y$, ainda não é hora de derivar. Falta usar a **restrição**.

> [!nao] Trocar objetivo e restrição
>
> “Tenho 100 m de cerca” é um número **fixo**: restrição. “A maior área” é o que varia: objetivo.

> [!atencao] Responda o que foi perguntado
>
> $x = 5$ não é resposta. “Cobrar 45 reais” é.

> [!sim] Um truque que poupa conta
>
> Para minimizar uma distância $\sqrt{(\ldots)}$, minimize o que está **dentro** da raiz. A raiz cresce junto, e o melhor lugar é o mesmo.

## Indo mais fundo: a luz sabe Cálculo

Um salva-vidas na areia vê alguém se afogando. Ele corre mais do que nada. Ir em linha reta não é o mais rápido, porque há água demais no caminho. Vale correr um pouco mais na areia para nadar menos.

```figura
titulo: O caminho mais rápido se dobra na beira da água
plano: -0.5 10.5 -5 5
altura: 300
marcas: 0 0
eixos: nenhum
controle: x 1 9 5 0.25
leitura: tempo = {raiz(x^2+16)/7+raiz((10-x)^2+16)/2} s
retangulo lilas: -0.5 -5 11 5
texto verde: 9.3 4.4 | areia
texto lilas: 0.7 -4.4 | mar
segmento verde: 0 4 x 0
segmento lilas: x 0 10 -4
ponto verde: 0 4
ponto erro: 10 -4
ponto ambar: x 0
```

Igualando a derivada do tempo a zero, com velocidades $v_1$ e $v_2$ e ângulos medidos a partir da normal:

$$
\frac{\operatorname{sen} \theta_1}{v_1} = \frac{\operatorname{sen} \theta_2}{v_2}
$$

É **exatamente** a lei que descreve como a luz entorta ao passar do ar para a água. A luz faz o caminho do salva-vidas. Foi assim que Fermat a deduziu.

## Treine

**1.** Dois números positivos somam 20. Qual é o maior produto?

> [!resposta] Ver a resposta
>
> $x(20 - x)$: $x = 10$, produto **100**.

**2.** Um terreno retangular de 200 m² encostado em um muro precisa de cerca só em três lados. Qual é a cerca mínima?

> [!resposta] Ver a resposta
>
> $C = 2x + \frac{200}{x}$. $C' = 2 - \frac{200}{x^2} = 0$: $x = 10$. Cerca de **40 m**, com 10 por 20.

**3.** Ache o ponto de $y = x^2$ mais próximo de $(0, 1)$.

> [!resposta] Ver a resposta
>
> Minimize $x^2 + (x^2 - 1)^2 = x^4 - x^2 + 1$. $4x^3 - 2x = 0$: $x = \pm\frac{\sqrt{2}}{2}$, altura $\frac{1}{2}$. O $x = 0$ é um máximo local.
