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

$1 \cdot 0 + 5 \cdot 3 + 6 \cdot 5 + 3 \cdot 4 + 0 \cdot 1 = 57$

### 2. Subindo

$1 \cdot 5 + 0 \cdot 6 + 3 \cdot 3 + 5 \cdot 0 + 4 \cdot 1 = 18$

### 3. Diferença

$39$

### 4. Metade

$A = 19,5$

## Por que funciona

$x_1y_2 - x_2y_1$ é o [determinante](/conceitos/calcular-determinantes) que mede o dobro do triângulo entre a origem e o lado, **com sinal**. Dando a volta, os triângulos do lado de cá somam, e os do lado de lá descontam exatamente o que sobrou para fora. No fim, resta o miolo.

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

$I$: pontos inteiros dentro. $B$: na borda. No terreno acima, $B = 5$ e $I = 18$: $18 + 2,5 - 1 = 19,5$ ✓.

Contar grãos para medir um campo.

## Onde se usa

O cartório recebe do agrimensor uma lista de coordenadas e calcula a área do terreno assim. Mapas digitais fazem o mesmo com municípios de milhares de cantos. O **planímetro**, um braço mecânico que mede a área contornando o desenho com uma ponta, faz essa soma com uma rodinha: é o [teorema de Green](/conceitos/teorema-de-green), versão contínua do cadarço.

## Treine

**1.** Área de $(0, 0)$, $(4, 0)$, $(4, 3)$, $(0, 3)$ pelo cadarço.

> [!resposta] Ver a resposta
>
> $\frac{1}{2}(12 + 12) = 12$ ✓.

**2.** Área de $(0, 0)$, $(6, 2)$, $(4, 5)$.

> [!resposta] Ver a resposta
>
> $\frac{30 - 8}{2} = 11$.

**3.** Um polígono de cantos inteiros tem 4 pontos na borda e 3 dentro. Área?

> [!resposta] Ver a resposta
>
> $3 + 2 - 1 = 4$.
