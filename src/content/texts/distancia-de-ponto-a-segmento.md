> [!definicao]
>
> O ponto do segmento $AB$ mais perto de $P$ é

$$
F = A + t\,\overrightarrow{AB}, \qquad t = \frac{\overrightarrow{AP} \cdot \overrightarrow{AB}}{\overrightarrow{AB} \cdot \overrightarrow{AB}}
$$

com $t$ **preso** entre 0 e 1.

> [!analogia] O cachorro na calçada
>
> Você está no meio da praça, e o cachorro só pode andar em um pedaço de calçada, de $A$ até $B$. Ele quer ficar o mais perto possível de você. Se você está de frente para a calçada, ele para bem na sua direção. Se você passou do fim dela, ele fica na **ponta**, esticando o pescoço.

```figura
titulo: Mova o ponto e passe das pontas
plano: -1 9 -1.4 6
altura: igual
controle: x -0.5 8.5 3 0.5
controle: y 0 5.5 4.5 0.5
leitura: t sem prender: {((x-2)*4+(y-1)*2)/20}
tracejado neutro: -1 -0.5 9 4.5
segmento verde: 2 1 6 3
tracejado ambar: x y 2+4*((abs(((x-2)*4+(y-1)*2)/20)-abs(((x-2)*4+(y-1)*2)/20-1)+1)/2) 1+2*((abs(((x-2)*4+(y-1)*2)/20)-abs(((x-2)*4+(y-1)*2)/20-1)+1)/2)
ponto lilas: 2+4*((abs(((x-2)*4+(y-1)*2)/20)-abs(((x-2)*4+(y-1)*2)/20-1)+1)/2) 1+2*((abs(((x-2)*4+(y-1)*2)/20)-abs(((x-2)*4+(y-1)*2)/20-1)+1)/2)
ponto verde: 2 1 | A @ 1.8 0.4
ponto verde: 6 3 | B @ 6.4 2.6
ponto ambar: x y
```

## Passo a passo

**$A(2, 1)$, $B(6, 3)$, $P(3, 4)$.**

### 1. Vetores

$\overrightarrow{AB} = (4, 2)$, $\overrightarrow{AP} = (1, 3)$

### 2. A fração

$t = \frac{4 + 6}{20} = 0,5$

### 3. Está entre 0 e 1

$F = (4, 2)$

### 4. Distância

$|(3, 4) - (4, 2)| = \sqrt{5} \approx 2,24$

**Agora $P(8, 5)$:** $t = \frac{24 + 8}{20} = 1,6$. Passou. Prenda em 1: $F = B$, distância $\sqrt{8} \approx 2,83$.

> [!nao] A fórmula da reta engana
>
> Com $P(8, 5)$, a [distância à reta](/conceitos/distancia-de-ponto-a-reta) é só $0,89$. O segmento está a $2,83$. Usar a fórmula errada faz o jogador ser atingido por uma parede que terminou metros antes.

## Sem raiz

Para saber se está a menos de 3, compare o **quadrado** com 9. Raiz é cara, e a ordem não muda.

Se $A = B$, o divisor é zero: trate antes, a distância é $|AP|$.

## Onde se usa

- **Clicar em uma linha fina:** ninguém acerta 1 pixel. O programa aceita a 5 de distância.
- **GPS no carro:** você está na rua cujo segmento está mais perto. É o que cola a seta na pista.
- **Simplificar um traço:** o método de Douglas-Peucker joga fora os pontos que estão perto da reta entre os extremos. Um desenho à mão de mil pontos vira vinte.

## A cápsula

Os pontos a até $r$ de um segmento formam uma **cápsula**: um retângulo de pontas redondas. É a forma preferida para o corpo de um personagem, porque o teste é este: distância menor que $r$. Duas cápsulas se tocam se os segmentos distam menos que $r_1 + r_2$.

> [!sim] O mesmo “prender” em outros lugares
>
> Ponto de uma **caixa** mais perto de $P$: prenda cada coordenada entre o mínimo e o máximo. De um **triângulo**: projete no plano e, se cair fora, teste os três lados.

## Treine

**1.** $A(0, 0)$, $B(10, 0)$, $P(4, 3)$.

> [!resposta] Ver a resposta
>
> $t = 0,4$: distância $3$.

**2.** Mesmo segmento, $P(-3, 4)$.

> [!resposta] Ver a resposta
>
> $t < 0$: até $A$, $5$.

**3.** Ponto da caixa $[0, 4] \times [0, 2]$ mais perto de $(7, 1)$.

> [!resposta] Ver a resposta
>
> $(4, 1)$.
