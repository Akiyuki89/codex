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

**Objetivo:** área, $A = x \cdot y$. **Restrição:** $2x + 2y = 100$.

```conta
Da cerca ao quadrado
2x + 2y = 100 \Rightarrow y = 50 - x | use a restrição para eliminar o $y$
A(x) = x(50 - x) = 50x - x^2 | uma letra só; faz sentido de 0 a 50
A'(x) = 50 - 2x | derive
50 - 2x = 0 \Rightarrow x = 25 | o único crítico
A(0) = 0 \qquad A(50) = 0 | as pontas: nenhum galinheiro
A(25) = 25 \cdot 25 = 625\ \text{m}^2 | o maior da lista: um **quadrado** de 25 m de lado
```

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

O fundo é um quadrado de lado $30 - 2x$, e a altura é $x$.

```conta
O melhor corte
V(x) = (30 - 2x)^2 \cdot x | área do fundo vezes altura, com $x$ de 0 a 15
V'(x) = 2(30 - 2x)(-2) \cdot x + (30 - 2x)^2 \cdot 1 | produto; no quadrado, cadeia com derivada de dentro $-2$
= (30 - 2x)\left[-4x + 30 - 2x\right] | $(30 - 2x)$ em evidência
= (30 - 2x)(30 - 6x) | junte
x = 15 \quad \text{ou} \quad x = 5 | os zeros; com 15 não sobra fundo
V(0) = 0 \quad V(5) = 20^2 \cdot 5 = 2.000 \quad V(15) = 0 | compare: corte de **5 cm**, volume de **2.000 cm³**
```

Para ter noção: com corte de 4 cm, $22^2 \cdot 4 = 1.936$. Com 6, $18^2 \cdot 6 = 1.944$. Os dois perdem.

## Exemplo 3: a lata econômica

**Uma lata cilíndrica de 1 litro, 1000 cm³, com o mínimo de metal.**

**Objetivo:** duas tampas e a lateral, $S = 2\pi r^2 + 2\pi rh$. **Restrição:** $\pi r^2 h = 1000$.

```conta
A lata com menos metal
h = \frac{1000}{\pi r^2} | tire $h$ da restrição
2\pi r \cdot \frac{1000}{\pi r^2} = \frac{2000}{r} | a lateral, sem o $h$
S(r) = 2\pi r^2 + 2000r^{-1} | uma letra só
S'(r) = 4\pi r - \frac{2000}{r^2} = 0 | derive e iguale a zero
4\pi r^3 = 2000 \Rightarrow r^3 = \frac{500}{\pi} \approx 159,15 | multiplique por $r^2$ e isole
r \approx 5,42\ \text{cm} | raiz cúbica
h = \frac{1000}{\pi \cdot 5,42^2} \approx 10,84\ \text{cm} | volte à restrição
```

É mesmo um mínimo: $S''(r) = 4\pi + \frac{4000}{r^3}$ é positiva para todo raio. O metal gasto é $S(5,42) \approx 554$ cm².

A altura é o **dobro** do raio. Não é acaso: de $4\pi r^3 = 2000$ sai $1000 = 2\pi r^3$, e $h = \frac{2\pi r^3}{\pi r^2} = 2r$. Então a lata mais econômica é tão alta quanto larga.

## Exemplo 4: o lucro

**A 40 reais, vendem-se 200 ingressos. Cada real a mais tira 4 compradores.** Com aumento $x$:

```conta
O melhor preço
R(x) = (40 + x)(200 - 4x) | preço vezes pessoas
= 8000 - 160x + 200x - 4x^2 | distribua
= 8000 + 40x - 4x^2 | junte
R'(x) = 40 - 8x = 0 \Rightarrow x = 5 | o aumento ideal
R''(x) = -8 < 0 | boné: é um máximo
45 \cdot 180 = 8.100\ \text{reais} | cobre **45 reais**: vêm $200 - 20 = 180$ pessoas
```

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

Chame de $a$ e $b$ as distâncias de cada um até a beira, e de $d$ a distância ao longo dela.

```conta
Do menor tempo à lei da luz
T(x) = \frac{\sqrt{x^2 + a^2}}{v_1} + \frac{\sqrt{(d - x)^2 + b^2}}{v_2} | tempo é distância sobre velocidade, em cada trecho
T'(x) = \frac{x}{v_1\sqrt{x^2 + a^2}} - \frac{d - x}{v_2\sqrt{(d - x)^2 + b^2}} | cadeia nas duas raízes; na segunda, o de dentro traz o menos
\frac{x}{\sqrt{x^2 + a^2}} = \sen\theta_1 \quad \frac{d - x}{\sqrt{(d - x)^2 + b^2}} = \sen\theta_2 | oposto sobre hipotenusa, com ângulos a partir da normal
\frac{\sen\theta_1}{v_1} = \frac{\sen\theta_2}{v_2} | $T' = 0$: as duas parcelas são iguais
```

É **exatamente** a lei que descreve como a luz entorta ao passar do ar para a água. A luz faz o caminho do salva-vidas. Foi assim que Fermat a deduziu.

## Treine

**1.** Dois números positivos somam 20. Qual é o maior produto?

> [!resposta] Ver a resposta
>
> O outro número é $20 - x$. Produto: $P = x(20 - x) = 20x - x^2$.
>
> $P' = 20 - 2x = 0$: $x = 10$. $P'' = -2$: é máximo.
>
> $10 \cdot 10$ = **100**.

**2.** Um terreno retangular de 200 m² encostado em um muro precisa de cerca só em três lados. Qual é a cerca mínima?

> [!resposta] Ver a resposta
>
> Dois lados $x$ e um lado $y$: $xy = 200$, então $y = \frac{200}{x}$. Cerca: $C = 2x + \frac{200}{x}$.
>
> $C' = 2 - \frac{200}{x^2} = 0$: $x^2 = 100$, $x = 10$ e $y = 20$.
>
> $C = 20 + 20$ = **40 m**. $C'' = \frac{400}{x^3} > 0$: é mínimo.

**3.** Ache o ponto de $y = x^2$ mais próximo de $(0, 1)$.

> [!resposta] Ver a resposta
>
> Um ponto da curva é $(x, x^2)$. Distância ao quadrado: $D = x^2 + (x^2 - 1)^2 = x^4 - x^2 + 1$.
>
> $D' = 4x^3 - 2x = 2x(2x^2 - 1) = 0$: $x = 0$ ou $x = \pm\frac{\sqrt{2}}{2}$.
>
> $D(0) = 1$ e $D\left(\pm\frac{\sqrt{2}}{2}\right) = \frac{1}{4} - \frac{1}{2} + 1 = \frac{3}{4}$: os mais próximos são **$\left(\pm\frac{\sqrt{2}}{2}, \frac{1}{2}\right)$**. O $x = 0$ é um máximo local.
