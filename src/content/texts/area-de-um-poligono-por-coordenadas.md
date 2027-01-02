> [!definicao]
>
> Para um polígono de vértices $(x_1, y_1), \dots, (x_n, y_n)$, em ordem, a **fórmula do cadarço** é

$$
A = \frac{1}{2}\left|\sum (x_i y_{i+1} - x_{i+1} y_i)\right|
$$

O último vértice se junta com o primeiro.

> [!analogia] Amarrar o tênis
>
> Escreva os pontos em duas colunas e repita o primeiro no fim. Agora passe o cadarço: do $x$ de uma linha ao $y$ da linha **de baixo**, somando; do $y$ ao $x$ de baixo, subtraindo. O desenho das ligações é um tênis amarrado.

```figura
titulo: Um terreno de cinco cantos
plano: -0.8 7 -0.8 5.8
altura: igual
passo: Os cantos, em ordem, dando a volta.
poligono verde: 1 1 5 0 6 3 3 5 0 4
ponto ambar: 1 1 | 1 @ 1.3 1.4
ponto ambar: 5 0 | 2 @ 5.3 0.3
ponto ambar: 6 3 | 3 @ 6.4 3
ponto ambar: 3 5 | 4 @ 3 5.4
ponto ambar: 0 4 | 5 @ -0.3 4.4
passo: Cada lado forma um triângulo com a origem. Uns somam, outros descontam.
poligono neutro: 1 1 5 0 6 3 3 5 0 4
poligono verde: 0 0 6 3 3 5
poligono erro: 0 0 1 1 5 0
```

## Na mão

**$(1, 1)$, $(5, 0)$, $(6, 3)$, $(3, 5)$, $(0, 4)$.**

### 1. Descendo

$1 \cdot 0 + 5 \cdot 3 + 6 \cdot 5 + 3 \cdot 4 + 0 \cdot 1$

$= 0 + 15 + 30 + 12 + 0 = 57$

### 2. Subindo

$1 \cdot 5 + 0 \cdot 6 + 3 \cdot 3 + 5 \cdot 0 + 4 \cdot 1$

$= 5 + 0 + 9 + 0 + 4 = 18$

### 3. Diferença

$39$

### 4. Metade

$A = 19,5$

## Por que funciona

$x_1y_2 - x_2y_1$ é o [determinante](/conceitos/calcular-determinantes) que mede o dobro do triângulo entre a origem e o lado, **com sinal**. Dando a volta, os triângulos do lado de cá somam, e os do lado de lá descontam exatamente o que sobrou para fora. No fim, resta o miolo.

Para ver de onde sai essa multiplicação em xis, tome o triângulo da origem com os cantos $(5, 0)$ e $(6, 3)$:

```conta
Um lado do polígono e a origem
\text{base} = 5 | de $(0, 0)$ a $(5, 0)$, deitada no chão
\text{altura} = 3 | quanto $(6, 3)$ está acima do chão
\text{área} = \frac{5 \cdot 3}{2} = 7,5 | base vezes altura, dividido por 2
\frac{5 \cdot 3 - 6 \cdot 0}{2} = \frac{15}{2} = 7,5 | a multiplicação em xis dá o mesmo
```

Agora o terreno inteiro, lado por lado. Cada linha é $x_1y_2 - x_2y_1$:

```conta
Os cinco triângulos, com sinal
(1, 1) \to (5, 0): \; 1 \cdot 0 - 5 \cdot 1 = -5 | negativo: este triângulo fica **fora** do terreno, entre a origem e a borda
(5, 0) \to (6, 3): \; 5 \cdot 3 - 6 \cdot 0 = 15 | soma
(6, 3) \to (3, 5): \; 6 \cdot 5 - 3 \cdot 3 = 21 | soma
(3, 5) \to (0, 4): \; 3 \cdot 4 - 0 \cdot 5 = 12 | soma
(0, 4) \to (1, 1): \; 0 \cdot 1 - 1 \cdot 4 = -4 | negativo: outro pedaço de fora
-5 + 15 + 21 + 12 - 4 = 39 | o que foi contado a mais é descontado
\frac{39}{2} = 19,5 | a metade é a área
```

> [!nao] Fora de ordem não vale
>
> Os pontos têm de estar na ordem da **borda**. Embaralhados, o “polígono” se cruza e a conta mede outra coisa, sem avisar.

> [!sim] O sinal é útil
>
> Sem o módulo, dá positivo se você andou no sentido anti-horário e negativo no horário. É assim que um programa descobre o sentido de um contorno, e que lado é “dentro”.

## Só contando pontos

Se todos os cantos têm coordenadas **inteiras**, vale o **teorema de Pick**:

$$
A = I + \frac{B}{2} - 1
$$

$I$: pontos inteiros dentro. $B$: na borda. No terreno acima, $B = 5$ e $I = 18$.

```conta
Conferir a área contando pontos
A = 18 + \frac{5}{2} - 1 | 18 pontos dentro, 5 na borda
A = 18 + 2,5 - 1 | metade de 5
A = 19,5 | a mesma área do cadarço
```

E em um retângulo de 4 por 3, com um canto na origem:

```conta
Por que o $\frac{B}{2} - 1$ aparece no retângulo
I = 3 \cdot 2 = 6 | dentro: 3 colunas e 2 linhas, sem encostar na borda
B = 2 \cdot (4 + 3) = 14 | na borda há um ponto por unidade de perímetro
6 + \frac{14}{2} - 1 = 12 | a fórmula de Pick
4 \cdot 3 = 12 | base vezes altura: igual
```

Com letras, para qualquer retângulo $m$ por $n$:

```conta
A mesma conta, com letras
I = (m - 1)(n - 1) | dentro: uma coluna e uma linha a menos
I = mn - m - n + 1 | abra o produto
\frac{B}{2} = m + n | a borda tem $2(m + n)$ pontos
I + \frac{B}{2} - 1 = mn | $-m - n$ cancela com $m + n$, e $+1$ com $-1$
```

Contar grãos para medir um campo.

## Onde se usa

O cartório recebe do agrimensor uma lista de coordenadas e calcula a área do terreno assim. Mapas digitais fazem o mesmo com municípios de milhares de cantos. O **planímetro**, um braço mecânico que mede a área contornando o desenho com uma ponta, faz essa soma com uma rodinha: é o [teorema de Green](/conceitos/teorema-de-green), versão contínua do cadarço.

## Treine

**1.** Área de $(0, 0)$, $(4, 0)$, $(4, 3)$, $(0, 3)$ pelo cadarço.

> [!resposta] Ver a resposta
>
> Os produtos que descem: $0 \cdot 0 + 4 \cdot 3 + 4 \cdot 3 + 0 \cdot 0 = 24$.
>
> Os que sobem: $0 \cdot 4 + 0 \cdot 4 + 3 \cdot 0 + 3 \cdot 0 = 0$.
>
> $$
> \frac{24 - 0}{2} = 12
> $$
>
> **12**, igual a $4 \cdot 3$.

**2.** Área de $(0, 0)$, $(6, 2)$, $(4, 5)$.

> [!resposta] Ver a resposta
>
> Com um canto na origem, sobra um lado: $(6, 2) \to (4, 5)$.
>
> $$
> \frac{6 \cdot 5 - 4 \cdot 2}{2} = \frac{30 - 8}{2} = \frac{22}{2}
> $$
>
> **11**.

**3.** Um polígono de cantos inteiros tem 4 pontos na borda e 3 dentro. Área?

> [!resposta] Ver a resposta
>
> Teorema de Pick, com $I = 3$ e $B = 4$:
>
> $$
> 3 + \frac{4}{2} - 1 = 3 + 2 - 1
> $$
>
> **4**.
