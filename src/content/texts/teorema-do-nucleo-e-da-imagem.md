> [!definicao]
>
> Para $T: V \to W$ linear, com $V$ de dimensão finita:

$$
\dim N(T) + \dim \text{Im}(T) = \dim V
$$

> [!analogia] As malas no aeroporto
>
> Embarcaram 8 malas. Chegaram 5 na esteira. Quantas se perderam? Três, e não é preciso procurar uma por uma. O número de malas que cabem no aeroporto de chegada **não entra** na conta. O teorema é o balanço das dimensões.

```figura
titulo: Do espaço para o plano, para a reta, para o ponto
plano: -3.6 4 -2.4 3.4
altura: igual
eixos: nenhum
passo: T esmaga nada: núcleo 0, imagem 3.
eixos3 neutro: 2.8 2.8 2.6
poligono3 verde: 0 0 0 1.6 0 0 1.6 1.6 0 0 1.6 0
poligono3 verde: 0 0 1.6 1.6 0 1.6 1.6 1.6 1.6 0 1.6 1.6
segmento3 verde: 0 0 0 0 0 1.6
segmento3 verde: 1.6 0 0 1.6 0 1.6
segmento3 verde: 1.6 1.6 0 1.6 1.6 1.6
segmento3 verde: 0 1.6 0 0 1.6 1.6
passo: Esmaga uma direção: núcleo 1, imagem 2.
eixos3 neutro: 2.8 2.8 2.6
poligono3 verde: 0 0 0 1.6 0 0 1.6 1.6 0 0 1.6 0
segmento3 erro: 0 0 0 0 0 1.6
passo: Esmaga duas: núcleo 2, imagem 1.
eixos3 neutro: 2.8 2.8 2.6
segmento3 verde: 0 0 0 0 1.6 0
segmento3 erro: 0 0 0 0 0 1.6
segmento3 erro: 0 0 0 1.6 0 0
passo: Esmaga tudo: núcleo 3, imagem 0.
eixos3 neutro: 2.8 2.8 2.6
ponto3 verde: 0 0 0
segmento3 erro: 0 0 0 0 0 1.6
segmento3 erro: 0 0 0 1.6 0 0
segmento3 erro: 0 0 0 0 1.6 0
```

## A ideia da prova

Pegue uma base do núcleo, digamos $\vec{n}_1, \vec{n}_2$, e **complete** até uma base de $V$, com $\vec{v}_1, \vec{v}_2, \vec{v}_3$. Os dois primeiros viram zero. Os três últimos vão para vetores que geram a imagem e são independentes: se uma mistura deles desse zero, ela estaria no núcleo, e já teria sido contada. Logo, $5 = 2 + 3$.

É o [teorema do posto](/conceitos/teorema-do-posto-e-da-nulidade), dito sem matriz.

## Usar

**$T: \mathbb{R}^6 \to \mathbb{R}^4$ alcança todo o $\mathbb{R}^4$. Qual é o núcleo?**

### 1. Imagem

$\dim = 4$

### 2. Subtraia

$6 - 4 = 2$

### 3. Resposta

Um **plano** inteiro vira zero

## O que é impossível

| De | Para | Impossível |
| --- | --- | --- |
| dimensão maior | menor | não perder nada |
| dimensão menor | maior | alcançar tudo |
| 3 | 2 | núcleo só com o zero |
| 2 | 3 | imagem igual ao espaço |

> [!nao] A entrada é que manda
>
> A soma dá a dimensão de $V$, a **entrada**. Trocar por $W$ é o deslize clássico.

## Entre dimensões iguais, um vale o outro

Se $\dim V = \dim W = n$:

- núcleo só com o zero $\Rightarrow$ imagem de dimensão $n$: alcança tudo;
- alcança tudo $\Rightarrow$ núcleo de dimensão 0.

Prove um e ganhe o outro. É por isso que a lista da [matriz inversível](/conceitos/teorema-da-matriz-inversivel) tem tantas frases equivalentes.

## Um exemplo que mostra a força

**Existe polinômio de grau até 2 passando por três pontos dados, com $x$ diferentes?** Defina $T(p) = (p(x_1), p(x_2), p(x_3))$, de $P_2$ para $\mathbb{R}^3$. As dimensões são iguais: 3 e 3.

Núcleo: um polinômio de grau até 2 com **três raízes** só pode ser o zero. Logo, o núcleo é só o zero, e portanto $T$ **alcança tudo**. Sempre existe a parábola, e é única. Nenhuma conta foi feita.

> [!sim] O truque para levar
>
> Provar que algo **existe** costuma ser difícil. Provar que o núcleo é zero costuma ser fácil. Com dimensões iguais, o segundo garante o primeiro.

## Em funções, cuidado

Em dimensão **infinita** a troca falha. A derivada, em todos os polinômios, alcança tudo (todo polinômio tem primitiva) e mesmo assim perde as constantes.

## Treine

**1.** $T: \mathbb{R}^5 \to \mathbb{R}^5$ com núcleo de dimensão 2. Dimensão da imagem?

> [!resposta] Ver a resposta
>
> $3$.

**2.** $T: \mathbb{R}^2 \to \mathbb{R}^7$ pode ter imagem de dimensão 3?

> [!resposta] Ver a resposta
>
> **Não**: no máximo 2.

**3.** A derivada, de $P_4$ para $P_4$: núcleo e imagem?

> [!resposta] Ver a resposta
>
> Núcleo de dimensão 1, as constantes; imagem de dimensão $5 - 1 = 4$, que é $P_3$.
