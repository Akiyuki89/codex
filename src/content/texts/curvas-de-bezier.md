> [!definicao]
>
> A **curva de Bézier** cúbica é definida por quatro **pontos de controle**:

$$
B(t) = (1-t)^3 P_0 + 3(1-t)^2 t\,P_1 + 3(1-t)t^2 P_2 + t^3 P_3
$$

com $t$ indo de 0 a 1. Ela começa em $P_0$, termina em $P_3$, e é **puxada** por $P_1$ e $P_2$.

> [!analogia] O barbante e os ímãs
>
> Um barbante metálico está preso em duas pontas. Perto dele há dois ímãs. O barbante **se curva** na direção deles, sem encostar. Mova um ímã e a curva muda suavemente. O designer que desenha uma letra não desenha a curva: ele **mexe nos ímãs**.

```figura
titulo: Puxe pelos pontos de controle
plano: -0.6 8.6 -0.8 6
altura: igual
controle: a 0 5.5 5 0.5
controle: b 0 5.5 5 0.5
leitura: P₁ = (2, {a})   P₂ = (6, {b})
tracejado neutro: 0.5 0.5 2 a
tracejado neutro: 2 a 6 b
tracejado neutro: 6 b 8 0.5
parametrica verde: (1-t)^3*0.5+3*(1-t)^2*t*2+3*(1-t)*t^2*6+t^3*8 (1-t)^3*0.5+3*(1-t)^2*t*a+3*(1-t)*t^2*b+t^3*0.5 0 1
ponto neutro: 0.5 0.5
ponto neutro: 8 0.5
ponto ambar: 2 a
ponto ambar: 6 b
```

## Construir sem fórmula

A ideia é só [andar uma fração do caminho](/conceitos/dividir-um-segmento), repetida. Chama-se algoritmo de **De Casteljau**.

```figura
titulo: Três pontos, a mesma fração em cada segmento
plano: -0.6 8.6 -0.6 6.4
altura: igual
controle: t 0 1 0.4 0.05
leitura: t = {t}
segmento neutro: 0.5 0.5 4 6
segmento neutro: 4 6 8 0.5
parametrica verde: (1-t)^2*0.5+2*(1-t)*t*4+t^2*8 (1-t)^2*0.5+2*(1-t)*t*6+t^2*0.5 0 1
segmento lilas: 0.5+3.5*t 0.5+5.5*t 4+4*t 6-5.5*t
ponto lilas: 0.5+3.5*t 0.5+5.5*t
ponto lilas: 4+4*t 6-5.5*t
ponto ambar: (1-t)^2*0.5+2*(1-t)*t*4+t^2*8 (1-t)^2*0.5+2*(1-t)*t*6+t^2*0.5
```

Ande $t$ em cada segmento cinza: saem dois pontos lilases. Ligue-os e ande $t$ **outra vez**: o ponto âmbar está na curva. Com quatro pontos de controle, há uma rodada a mais.

A fórmula nasce dessa construção. Com **três** pontos dá para abrir tudo:

```conta
De onde vêm os pesos, com três pontos
A = (1-t)P_0 + tP_1 | ande $t$ do primeiro ao segundo ponto
B = (1-t)P_1 + tP_2 | ande $t$ do segundo ao terceiro
C = (1-t)A + tB | ligue os dois e ande $t$ outra vez
C = (1-t)^2P_0 + (1-t)tP_1 + t(1-t)P_1 + t^2P_2 | troque $A$ e $B$ e distribua
C = (1-t)^2P_0 + 2(1-t)t\,P_1 + t^2P_2 | os dois do meio são iguais: some
```

Com quatro pontos, mais uma rodada multiplica por $(1-t)$ e por $t$ outra vez. Os pesos do meio passam a ser $3$ e $3$, e o grau sobe para 3: é a fórmula do começo.

## Passo a passo

**$P_0 = (0, 0)$, $P_1 = (0, 4)$, $P_2 = (8, 4)$, $P_3 = (8, 0)$, em $t = \frac{1}{2}$.**

### 1. Meios dos três lados

$(0, 2)$, $(4, 4)$, $(8, 2)$

### 2. Meios desses

$(2, 3)$ e $(6, 3)$

### 3. Meio final

$(4, 3)$

Pela fórmula, com pesos $\frac{1}{8}, \frac{3}{8}, \frac{3}{8}, \frac{1}{8}$: $x = \frac{0 + 0 + 24 + 8}{8} = 4$ e $y = \frac{0 + 12 + 12 + 0}{8} = 3$. Igual.

E em $t = \frac{1}{4}$, para ver um ponto que não é o do meio:

```conta
Um quarto do caminho em cada rodada
(0, 1),\; (2, 4),\; (8, 3) | um quarto de cada um dos três lados
(0;\; 1) + \tfrac{1}{4}(2;\; 3) = (0,5;\; 1,75) | um quarto do primeiro ao segundo
(2;\; 4) + \tfrac{1}{4}(6;\; -1) = (3,5;\; 3,75) | um quarto do segundo ao terceiro
(0,5;\; 1,75) + \tfrac{1}{4}(3;\; 2) | última rodada
= (1,25;\; 2,25) | o ponto da curva
```

```conta
Conferir pela fórmula
\tfrac{27}{64},\; \tfrac{27}{64},\; \tfrac{9}{64},\; \tfrac{1}{64} | os pesos: $\frac{3}{4}$ e $\frac{1}{4}$ nas potências certas
x = \tfrac{9 \cdot 8 + 1 \cdot 8}{64} = \tfrac{80}{64} = 1,25 | os dois primeiros $x$ são zero
y = \tfrac{27 \cdot 4 + 9 \cdot 4}{64} = \tfrac{144}{64} = 2,25 | o primeiro e o último $y$ são zero
(1,25;\; 2,25) | **igual**
```

> [!nao] Ela não passa pelos pontos do meio
>
> $P_1$ e $P_2$ são **ímãs**, não paradas. A curva da figura chega só à altura 3, embora os dois estejam em 4.

## O que a fórmula garante

- **Começo e fim certos.** Em $t = 0$ só sobra $P_0$; em $t = 1$, só $P_3$.
- **Direção de saída.** Ela sai de $P_0$ apontando para $P_1$ e chega a $P_3$ vindo de $P_2$. É por isso que as alças do editor de desenho são tangentes.
- **Fica dentro.** A curva nunca sai do contorno formado pelos quatro pontos. Os pesos são positivos e somam 1: é uma **média** deles.
- **Move com os pontos.** Girar, esticar ou deslocar os quatro pontos faz o mesmo com a curva inteira.

A direção de saída também tem conta:

```conta
Por que ela sai apontando para $P_1$
(1-t)^3 \approx 1 - 3t | com $t$ bem pequeno, os quadrados de $t$ somem
B(t) \approx (1 - 3t)P_0 + 3t\,P_1 | os outros dois pesos têm $t^2$ e $t^3$
B(t) \approx P_0 + 3t(P_1 - P_0) | junte o que tem $t$
B'(0) = 3(P_1 - P_0) | sai na direção de $P_0$ para $P_1$
3(0, 4) = (0, 12) | no exemplo: sai reto para cima
```

Os pesos são os termos do [binômio](/conceitos/binomio-de-newton) $\left((1-t) + t\right)^3$. Por isso somam 1.

## Emendar curvas

Uma letra “S” tem várias Béziers em fila. Para a emenda não fazer **bico**, o último ímã da primeira, o ponto de emenda e o primeiro ímã da segunda têm de estar [alinhados](/conceitos/tres-pontos-alinhados). Se além disso as distâncias forem iguais, nem a velocidade muda.

```conta
Onde pôr o primeiro ímã da curva seguinte
P_2 = (8, 4) \qquad P_3 = (8, 0) | o último ímã e a emenda
P_3 - P_2 = (0, -4) | a direção de chegada
P_3 + (0, -4) = (8, -4) | continue a mesma seta: **sem bico e sem tranco**
```

## Onde está agora, na sua tela

- **Letras:** cada caractere desta página é um contorno de Béziers. Por isso você pode ampliar sem serrilhar.
- **Animações:** a suavidade de um menu que abre é uma Bézier de $(0, 0)$ a $(1, 1)$. O eixo horizontal é o tempo, o vertical é quanto já andou. Os dois ímãs decidem se arranca rápido ou freia no fim.
- **Carros:** foi para isso que nasceram, nos anos 1960, em fábricas francesas. Pierre Bézier trabalhava na Renault, e Paul de Casteljau, na Citroën.

> [!atencao] O círculo não cabe
>
> Nenhuma Bézier desse tipo faz um arco de círculo **exato**. Com ímãs a $0,5523$ do raio, o erro é de 3 em 10.000: invisível.

## Treine

**1.** Com três pontos $(0, 0)$, $(2, 4)$, $(4, 0)$, onde está $t = \frac{1}{2}$?

> [!resposta] Ver a resposta
>
> Meios dos dois lados: $(1, 2)$ e $(3, 2)$.
>
> Meio deles: $(2, 2)$.
>
> Pela fórmula, com pesos $\frac{1}{4}, \frac{1}{2}, \frac{1}{4}$: $x = 0 + 1 + 1 = 2$ e $y = 0 + 2 + 0 = 2$.

**2.** E se todos os pontos de controle estiverem em uma reta?

> [!resposta] Ver a resposta
>
> Cada rodada liga pontos da reta e escolhe outro ponto da mesma reta.
>
> A curva é um **pedaço da reta**.
>
> Exemplo: $(0, 0)$, $(1, 1)$, $(2, 2)$, $(3, 3)$ dão sempre $x = y$.

**3.** Quanto somam os quatro pesos em $t = 0,3$?

> [!resposta] Ver a resposta
>
> Os pesos: $0,343$; $0,441$; $0,189$; $0,027$.
>
> A soma é $1$, como sempre: $(0,7 + 0,3)^3 = 1$.
