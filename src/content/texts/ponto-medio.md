> [!definicao]
>
> O **ponto médio** de um segmento é o ponto que o divide em duas partes iguais. Ele é a **média** das pontas:

$$
M = \left(\frac{x_1 + x_2}{2},\; \frac{y_1 + y_2}{2}\right)
$$

> [!analogia] Encontrar o amigo no meio do caminho
>
> Você mora no quilômetro 10 e o seu amigo, no 30. O encontro justo é no **20**: a média. Se a estrada também sobe, com você a 100 metros de altura e ele a 300, o ponto do meio fica a 200 metros. Cada número tira a sua média, **sozinho**.

```figura
titulo: O meio, em cada direção
plano: -0.8 9 -0.8 6.6
altura: igual
controle: b 0 6 5 1
leitura: ponta B = (8, {b})   meio = (4,5; {(1+b)/2})
segmento neutro: 1 1 8 b
tracejado verde: 1 1 1 0
tracejado verde: 8 b 8 0
tracejado lilas: 4.5 (1+b)/2 4.5 0
ponto neutro: 1 1 | A @ 0.6 1.5
ponto neutro: 8 b | B @ 8.4 b+0.4
ponto ambar: 4.5 (1+b)/2 | M
```

A sombra do meio cai sempre no meio das sombras. Mexer na altura de $B$ não muda o $x$ do meio.

## Passo a passo

**Meio entre $(-3, 8)$ e $(7, 2)$.**

### 1. Some os x

$-3 + 7 = 4$

### 2. Metade

$4 \div 2 = 2$

### 3. Some os y

$8 + 2 = 10$

### 4. Metade

$10 \div 2 = 5$

$M = (2, 5)$. Confira pela distância: de $M$ até cada ponta há $\sqrt{25 + 9} = \sqrt{34}$. São iguais.

> [!nao] Aqui se soma
>
> Na [distância](/conceitos/distancia-entre-dois-pontos), as coordenadas se **subtraem**. No ponto médio, se **somam**. Para lembrar: média é soma dividida por dois, como a nota da escola.

## Achar a outra ponta

**O meio é $M = (4, 1)$ e uma ponta é $A = (1, 3)$. Onde está $B$?**

De $A$ até o meio andou-se $(4 - 1,\; 1 - 3) = (+3, -2)$. Ande **de novo a mesma coisa**:

$$
B = (4 + 3,\; 1 - 2) = (7, -1)
$$

Em uma fórmula, é o **dobro do meio menos a ponta**:

$$
B = 2M - A
$$

```conta
De onde vem $B = 2M - A$
M = \frac{A + B}{2} | a fórmula do meio, que vale para o $x$ e para o $y$
2M = A + B | multiplique os dois lados por 2
B = 2M - A | passe o $A$ para o outro lado, subtraindo
B = (2 \cdot 4 - 1,\; 2 \cdot 1 - 3) | com os números: $M = (4, 1)$ e $A = (1, 3)$
B = (7, -1) | o mesmo ponto que o passeio deu
```

Esse $B$ também se chama **simétrico** de $A$ em relação a $M$: o reflexo de $A$ quando $M$ é o espelho.

## Descobrir um paralelogramo

Em um paralelogramo, as duas diagonais se cortam **no meio** de cada uma. E o contrário também vale.

```figura
titulo: As diagonais dividem uma à outra
plano: -0.6 8 -0.6 5
altura: igual
poligono verde: 0 0 5 1 7 4 2 3
tracejado ambar: 0 0 7 4
tracejado lilas: 5 1 2 3
ponto ambar: 3.5 2 | (3,5; 2) @ 3.5 2.7
texto neutro: -0.3 -0.3 | A
texto neutro: 5.4 0.7 | B
texto neutro: 7.4 4.3 | C
texto neutro: 1.7 3.4 | D
```

```conta
O meio de cada diagonal
\left(\frac{0 + 7}{2},\; \frac{0 + 4}{2}\right) = (3,5;\; 2) | diagonal de $A = (0, 0)$ a $C = (7, 4)$
\left(\frac{5 + 2}{2},\; \frac{1 + 3}{2}\right) = (3,5;\; 2) | diagonal de $B = (5, 1)$ a $D = (2, 3)$
\text{meios iguais} | então $ABCD$ é um paralelogramo
```

Isso também acha o **quarto vértice** quando você só tem três:

```conta
O quarto vértice
\frac{A + C}{2} = \frac{B + D}{2} | as duas diagonais têm o mesmo meio
A + C = B + D | multiplique os dois lados por 2
D = A + C - B | passe o $B$ para o outro lado
D = (0 + 7 - 5,\; 0 + 4 - 1) = (2, 3) | com os números da figura: é o $D$ que já estava lá
```

## Por que a média funciona

O meio está **tão longe** de uma ponta quanto da outra. Chame de $m$ o $x$ do meio:

```conta
De onde vem a média
m - x_1 = x_2 - m | o passo da primeira ponta até o meio é igual ao passo do meio até a segunda
m + m = x_1 + x_2 | passe o $-m$ para a esquerda e o $-x_1$ para a direita: os sinais trocam
2m = x_1 + x_2 | dois $m$ juntos
m = \frac{x_1 + x_2}{2} | divida por 2: é a média
```

O mesmo vale para o $y$, sem que um atrapalhe o outro. Com números, entre 10 e 30:

```conta
Conferir com 10 e 30
m = \frac{10 + 30}{2} = 20 | a média das pontas
20 - 10 = 10 | da primeira ponta até o meio
30 - 20 = 10 | do meio até a segunda: o mesmo passo
```

> [!sim] Sempre confira de olho
>
> O meio fica **entre** as duas pontas, nas duas direções. Se a conta der um $x$ maior que os dois, algum sinal escapou.

## Indo mais fundo: o segmento médio

Ligue os pontos médios de dois lados de um triângulo. O segmento que surge é **paralelo** ao terceiro lado e tem **metade** do tamanho dele. Isso vale em qualquer triângulo, até no mais torto. Com coordenadas, a prova é curta:

```conta
O segmento que liga os dois meios
P = \frac{A + B}{2} \qquad Q = \frac{A + C}{2} | os meios dos lados $AB$ e $AC$
Q - P = \frac{A + C}{2} - \frac{A + B}{2} | a seta de um meio ao outro: chegada menos saída
= \frac{A + C - A - B}{2} | mesmo denominador: junte em cima
= \frac{C - B}{2} | o $A$ cancela com o $-A$: sobra **metade** da seta de $B$ a $C$
```

Com $A = (0, 0)$, $B = (6, 2)$ e $C = (4, 8)$: os meios são $(3, 1)$ e $(2, 4)$, e a seta entre eles é $(-1, 3)$. A seta de $B$ a $C$ é $(-2, 6)$: o dobro, na mesma direção.

## Treine

**1.** Meio entre $(2, 9)$ e $(6, -1)$.

> [!resposta] Ver a resposta
>
> $x$: $\frac{2 + 6}{2} = \frac{8}{2} = 4$.
>
> $y$: $\frac{9 + (-1)}{2} = \frac{8}{2} = 4$.
>
> O meio é **$(4, 4)$**.

**2.** O meio é $(0, 0)$ e uma ponta é $(5, -3)$. Qual é a outra?

> [!resposta] Ver a resposta
>
> Dobro do meio menos a ponta: $(2 \cdot 0 - 5,\; 2 \cdot 0 - (-3))$.
>
> Menos com menos dá mais: **$(-5, 3)$**.
>
> É o simétrico pela origem.

**3.** Três vértices de um paralelogramo, em ordem: $A = (1, 1)$, $B = (4, 2)$, $C = (5, 5)$. Ache $D$.

> [!resposta] Ver a resposta
>
> $D = A + C - B$.
>
> $$
> x = 1 + 5 - 4 = 2 \qquad y = 1 + 5 - 2 = 4
> $$
>
> **$D = (2, 4)$**.
>
> Confira: o meio de $A$ e $C$ é $(3, 3)$, e o de $B$ e $D$ também.
