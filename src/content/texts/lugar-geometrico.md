> [!definicao]
>
> Um **lugar geométrico** é o conjunto de **todos** os pontos que obedecem a uma condição, e **só** eles.

> [!analogia] O cachorro na coleira
>
> A corda está presa em uma estaca e o cachorro a mantém esticada. Por onde ele pode andar? Só por um círculo. Ninguém desenhou o círculo: ele é a **consequência** da regra “a 3 metros da estaca”. Troque a regra, e o caminho no chão muda.

```figura
titulo: A regra: duas vezes mais longe de A do que de B
plano: -1 7 -3 3
altura: igual
controle: g 0 360 60 5
leitura: até A: {raiz(20+16*cos(g*pi/180))}. Até B: {raiz(5+4*cos(g*pi/180))}. Sempre o dobro
circulo neutro: 4 0 2
segmento verde: 0 0 4+2*cos(g*pi/180) 2*sen(g*pi/180)
segmento lilas: 3 0 4+2*cos(g*pi/180) 2*sen(g*pi/180)
ponto verde: 0 0 | A @ -0.4 0.4
ponto lilas: 3 0 | B @ 2.7 -0.45
ponto ambar: 4+2*cos(g*pi/180) 2*sen(g*pi/180)
```

## A receita

**“Os pontos à mesma distância de $A(0, 0)$ e $B(4, 2)$.”**

### 1. Dê nome

$P(x, y)$

### 2. Traduza a regra

$\sqrt{x^2 + y^2} = \sqrt{(x - 4)^2 + (y - 2)^2}$

### 3. Quadrado e simplifique

$0 = -8x + 16 - 4y + 4$

### 4. Reconheça

$2x + y = 5$: uma **reta**, a [mediatriz](/conceitos/mediatriz-e-bissetriz)

## A coleção

| Regra | Figura |
| --- | --- |
| a uma distância de um ponto | [circunferência](/conceitos/equacao-reduzida-da-circunferencia) |
| à mesma distância de dois pontos | mediatriz |
| à mesma distância de duas retas | bissetrizes |
| **soma** das distâncias a dois pontos | [elipse](/conceitos/elipse) |
| **diferença** delas | [hipérbole](/conceitos/hiperbole) |
| mesma distância de ponto e reta | [parábola](/conceitos/parabola-foco-e-diretriz) |
| **razão** das distâncias | circunferência! |

A última é a da figura, e surpreende. **Dobro da distância de $B(3, 0)$:** $x^2 + y^2 = 4[(x - 3)^2 + y^2]$, que arruma em $(x - 4)^2 + y^2 = 4$. É a circunferência de **Apolônio**. O centro não é nem $A$ nem $B$.

## Ver a figura inteira de um movimento

**Uma escada de 5 m escorrega pela parede. Que caminho faz o meio dela?** Pontas em $(a, 0)$ e $(0, b)$, com $a^2 + b^2 = 25$. O meio é $x = \frac{a}{2}$, $y = \frac{b}{2}$. Então $4x^2 + 4y^2 = 25$:

$$
x^2 + y^2 = 6,25
$$

Um quarto de **circunferência** de raio 2,5. Quase todo mundo chuta que a curva é funda para o outro lado.

> [!nao] Todos, e só eles
>
> São duas exigências. Se a regra é “ver o segmento $AB$ sob 90°”, a resposta é a circunferência de diâmetro $AB$ **sem** os pontos $A$ e $B$. Ali não há ângulo nenhum.

> [!nao] Elevar ao quadrado traz penetras
>
> Uma equação com $x = \sqrt{\dots}$ não aceita $x$ negativo, e depois do quadrado aceita. Volte à regra original e teste.

> [!sim] O GPS e o epicentro
>
> Cada satélite diz “você está a tantos quilômetros de mim”: um lugar geométrico. Onde os lugares se cruzam, você está. Com a diferença dos tempos de um tremor, os sismógrafos desenham **hipérboles**, e o cruzamento é o epicentro.

## Treine

**1.** Pontos a 5 do eixo $x$.

> [!resposta] Ver a resposta
>
> **Duas** retas: $y = 5$ e $y = -5$.

**2.** Pontos à mesma distância de $(0, 0)$ e $(6, 0)$.

> [!resposta] Ver a resposta
>
> $x = 3$.

**3.** Pontos com $PA^2 + PB^2 = 20$, $A(-1, 0)$ e $B(1, 0)$.

> [!resposta] Ver a resposta
>
> $2x^2 + 2y^2 + 2 = 20$: circunferência de raio 3.
