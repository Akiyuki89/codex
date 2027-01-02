> [!definicao]
>
> O ponto do segmento $AB$ mais perto de $P$ é

$$
F = A + t\,\overrightarrow{AB}, \qquad t = \frac{\overrightarrow{AP} \cdot \overrightarrow{AB}}{\overrightarrow{AB} \cdot \overrightarrow{AB}}
$$

com $t$ **preso** entre 0 e 1.

```conta
De onde vem o $t$
F = A + t\,\overrightarrow{AB} | um ponto da reta
\overrightarrow{FP} = \overrightarrow{AP} - t\,\overrightarrow{AB} | dele até $P$
(\overrightarrow{AP} - t\,\overrightarrow{AB}) \cdot \overrightarrow{AB} = 0 | o mais perto é na perpendicular
\overrightarrow{AP} \cdot \overrightarrow{AB} = t\,(\overrightarrow{AB} \cdot \overrightarrow{AB}) | distribua e passe
t = \frac{\overrightarrow{AP} \cdot \overrightarrow{AB}}{\overrightarrow{AB} \cdot \overrightarrow{AB}} | divida
```

Por que se pode prender? Porque a distância ao quadrado, em função de $t$, é uma parábola com o fundo nesse valor. Se o fundo fica depois de 1, dentro do intervalo ela só desce, e o menor valor é em $t = 1$.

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

As contas do passo 2: $\overrightarrow{AP} \cdot \overrightarrow{AB} = 1 \cdot 4 + 3 \cdot 2 = 10$ e $\overrightarrow{AB} \cdot \overrightarrow{AB} = 16 + 4 = 20$.

**Agora $P(8, 5)$:**

```conta
Quando passa da ponta
\overrightarrow{AP} = (6, 4) | $(8, 5) - (2, 1)$
t = \frac{6 \cdot 4 + 4 \cdot 2}{20} = \frac{32}{20} = 1,6 | passou de 1
t = 1 \;\Rightarrow\; F = B = (6, 3) | prenda na ponta
\sqrt{(8 - 6)^2 + (5 - 3)^2} = \sqrt{8} \approx 2,83 | a distância até $B$
```

> [!nao] A fórmula da reta engana
>
> Com $P(8, 5)$, a [distância à reta](/conceitos/distancia-de-ponto-a-reta) é só $0,89$. O segmento está a $2,83$. Usar a fórmula errada faz o jogador ser atingido por uma parede que terminou metros antes.

## Sem raiz

Para saber se está a menos de 3, compare o **quadrado** com 9. Raiz é cara, e a ordem não muda.

```conta
Sem tirar raiz
(8 - 6)^2 + (5 - 3)^2 = 8 | a distância ao quadrado
8 < 9 | compare com $3^2$: está a **menos** de 3
```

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

```conta
Ponto da caixa $[0, 4] \times [0, 2]$ mais perto de $(-1, 1)$
x = -1 \;\to\; 0 | menor que o mínimo: prenda em 0
y = 1 \;\to\; 1 | já está entre 0 e 2: fica
(0, 1), \quad \text{distância } 1 | o ponto mais perto
```

## Treine

**1.** $A(0, 0)$, $B(10, 0)$, $P(4, 3)$.

> [!resposta] Ver a resposta
>
> $\overrightarrow{AB} = (10, 0)$ e $\overrightarrow{AP} = (4, 3)$: $t = \frac{40}{100} = 0,4$.
>
> $F = (4, 0)$.
>
> Distância: $\sqrt{0 + 9} = 3$.

**2.** Mesmo segmento, $P(-3, 4)$.

> [!resposta] Ver a resposta
>
> $t = \frac{-30}{100} = -0,3$: negativo, prenda em 0.
>
> $F = A = (0, 0)$.
>
> Distância: $\sqrt{9 + 16} = 5$.

**3.** Ponto da caixa $[0, 4] \times [0, 2]$ mais perto de $(7, 1)$.

> [!resposta] Ver a resposta
>
> $x = 7$ passa de 4: prenda em 4.
>
> $y = 1$ está entre 0 e 2: fica.
>
> $(4, 1)$, a 3 de distância.
