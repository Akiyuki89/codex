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

$0 = -8x + 16 - 4y + 4$ (a conta inteira está logo abaixo)

### 4. Reconheça

$2x + y = 5$: uma **reta**, a [mediatriz](/conceitos/mediatriz-e-bissetriz)

```conta
Da regra até a reta
x^2 + y^2 = (x - 4)^2 + (y - 2)^2 | eleve os dois lados ao quadrado: as raízes somem
x^2 + y^2 = x^2 - 8x + 16 + y^2 - 4y + 4 | abra os dois quadrados da direita
0 = -8x + 16 - 4y + 4 | $x^2$ e $y^2$ estão nos dois lados: cancelam
8x + 4y = 20 | passe as letras para a esquerda e some $16 + 4$
2x + y = 5 | divida tudo por 4
```

Teste com um ponto da reta, $(0, 5)$. Até $A$ há $5$. Até $B$ há $\sqrt{4^2 + 3^2} = \sqrt{25} = 5$. A mesma distância.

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

A última é a da figura, e surpreende. A regra: a distância até $A(0, 0)$ é o **dobro** da distância até $B(3, 0)$.

```conta
Da razão até a circunferência
PA = 2 \cdot PB | a regra, em símbolos
PA^2 = 4 \cdot PB^2 | eleve ao quadrado: o 2 vira 4
x^2 + y^2 = 4\left[(x - 3)^2 + y^2\right] | escreva as duas distâncias
x^2 + y^2 = 4x^2 - 24x + 36 + 4y^2 | abra: $(x-3)^2 = x^2 - 6x + 9$, tudo vezes 4
0 = 3x^2 - 24x + 36 + 3y^2 | passe $x^2$ e $y^2$ para a direita
x^2 - 8x + y^2 = -12 | divida por 3 e mande o 12 para o outro lado
x^2 - 8x + 16 + y^2 = 4 | some 16 dos dois lados: é a metade de 8, ao quadrado
(x - 4)^2 + y^2 = 4 | o quadrado completo: centro $(4, 0)$, raio 2
```

É a circunferência de **Apolônio**. O centro não é nem $A$ nem $B$. Confira com o ponto $(2, 0)$: está a 2 de $A$ e a 1 de $B$. O dobro.

## Ver a figura inteira de um movimento

**Uma escada de 5 m escorrega pela parede. Que caminho faz o meio dela?**

```conta
O caminho do meio da escada
a^2 + b^2 = 25 | pontas em $(a, 0)$, no chão, e $(0, b)$, na parede; a escada é a hipotenusa
x = \frac{a}{2} \qquad y = \frac{b}{2} | o meio da escada
a = 2x \qquad b = 2y | vire as duas igualdades para tirar $a$ e $b$ da conta
(2x)^2 + (2y)^2 = 25 | ponha no lugar
4x^2 + 4y^2 = 25 | $2^2 = 4$
x^2 + y^2 = 6,25 | divida por 4: raio $\sqrt{6,25} = 2,5$
```

Com a ponta no chão em $a = 3$, a da parede está em $b = 4$, e o meio é $(1,5;\; 2)$: $2,25 + 4 = 6,25$.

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
> A distância até o eixo $x$ é $|y|$. A regra é $|y| = 5$.
>
> Dois números têm módulo 5: $y = 5$ e $y = -5$.
>
> São **duas** retas deitadas.

**2.** Pontos à mesma distância de $(0, 0)$ e $(6, 0)$.

> [!resposta] Ver a resposta
>
> Iguale os quadrados: $x^2 + y^2 = (x - 6)^2 + y^2$.
>
> Abra: $x^2 = x^2 - 12x + 36$, e sobra $12x = 36$.
>
> **$x = 3$**: a reta em pé que passa pelo meio.

**3.** Pontos com $PA^2 + PB^2 = 20$, $A(-1, 0)$ e $B(1, 0)$.

> [!resposta] Ver a resposta
>
> $PA^2 = (x + 1)^2 + y^2$ e $PB^2 = (x - 1)^2 + y^2$.
>
> Some: o $+2x$ cancela com o $-2x$, e fica $2x^2 + 2y^2 + 2 = 20$.
>
> Tire 2 e divida por 2: $x^2 + y^2 = 9$.
>
> **Circunferência** de centro na origem e raio 3.
