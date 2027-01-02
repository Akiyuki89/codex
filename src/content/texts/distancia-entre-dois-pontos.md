> [!definicao]
>
> A **distância** entre $A = (x_1, y_1)$ e $B = (x_2, y_2)$ é o comprimento do segmento que liga os dois:

$$
d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}
$$

> [!analogia] Atravessar a praça na diagonal
>
> Para ir de uma esquina à outra você pode contornar a praça: 4 quadras de lado e 3 para cima. São 7. Ou pode cortar pela grama, em linha reta, e andar só **5**. A distância é o caminho do **passarinho**, e quem calcula a diagonal é [Pitágoras](/conceitos/teorema-de-pitagoras).

```figura
titulo: O triângulo escondido entre dois pontos
plano: -0.8 7 -0.8 5.8
altura: igual
passo: Dois pontos: A = (1, 1) e B = (5, 4).
ponto ambar: 1 1 | A @ 0.6 1.4
ponto ambar: 5 4 | B @ 5.3 4.5
passo: De lado, andou 5 − 1 = 4.
segmento verde: 1 1 5 1 | 4 @ 3 0.5
ponto ambar: 1 1 | A @ 0.6 1.4
ponto ambar: 5 4 | B @ 5.3 4.5
passo: Para cima, andou 4 − 1 = 3.
segmento verde: 1 1 5 1 | 4 @ 3 0.5
segmento lilas: 5 1 5 4 | 3 @ 5.4 2.5
ponto ambar: 1 1 | A @ 0.6 1.4
ponto ambar: 5 4 | B @ 5.3 4.5
passo: A distância é a hipotenusa: √(4² + 3²) = 5.
segmento verde: 1 1 5 1 | 4 @ 3 0.5
segmento lilas: 5 1 5 4 | 3 @ 5.4 2.5
segmento ambar: 1 1 5 4 | 5 @ 2.7 3
ponto ambar: 1 1 | A @ 0.6 1.4
ponto ambar: 5 4 | B @ 5.3 4.5
```

## De onde vem a fórmula

A fórmula é o teorema de Pitágoras aplicado ao triângulo da figura. Nele, o canto reto fica em $(x_2, y_1)$: o mesmo lado do $B$ e a mesma altura do $A$.

```conta
Pitágoras com coordenadas
\verde{\text{cateto deitado}} = \lvert x_2 - x_1\rvert | quanto andou de lado: fim menos começo, sem sinal
\lilas{\text{cateto em pé}} = \lvert y_2 - y_1\rvert | quanto subiu ou desceu
d^2 = \verde{\lvert x_2 - x_1\rvert}^2 + \lilas{\lvert y_2 - y_1\rvert}^2 | Pitágoras: $d$ é o lado maior, de frente para o ângulo reto
d^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2 | um número e o seu oposto têm o mesmo quadrado: as barras podem sair
d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2} | tire a raiz; $d$ é um tamanho, então fica a raiz positiva
```

Com os números da figura, $A = (1, 1)$ e $B = (5, 4)$:

```conta
A mesma conta, com números
d^2 = (5 - 1)^2 + (4 - 1)^2 | ponha as coordenadas no lugar
d^2 = 4^2 + 3^2 | faça as subtrações primeiro
d^2 = 16 + 9 = 25 | quadrados, depois soma
d = \sqrt{25} = 5 | $5 \cdot 5 = 25$
```

## Passo a passo

**Distância de $(-2, 3)$ a $(4, -5)$.**

### 1. De lado

$4 - (-2) = 6$

### 2. Para cima

$-5 - 3 = -8$

### 3. Quadrados

$36 + 64 = 100$

### 4. Raiz

$\sqrt{100} = 10$

O $-8$ diz que **desceu** 8. Ao quadrado, vira 64, e o sinal some. É por isso que tanto faz começar por $A$ ou por $B$.

> [!nao] Menos com menos
>
> $4 - (-2)$ é $4 + 2 = 6$, e não 2. Esse é o erro mais comum desta fórmula. Use parênteses sempre que a coordenada for negativa.

## O outro erro: raiz de cada um

$\sqrt{36 + 64}$ **não é** $\sqrt{36} + \sqrt{64}$. A primeira dá $10$; a segunda, $14$.

O 14 tem um significado: é o caminho **contornando** a praça. A raiz da soma é o caminho reto. Se os dois dessem igual, cortar pela grama não economizaria nada.

## Casos em que nem precisa da fórmula

- **Mesmo $y$:** o segmento está deitado. De $(2, 7)$ a $(9, 7)$ são $9 - 2 = 7$.
- **Mesmo $x$:** está em pé. De $(3, 1)$ a $(3, -4)$ são $5$.
- **Até a origem:** $\sqrt{x^2 + y^2}$, porque subtrair zero não muda nada.

A própria fórmula confirma o primeiro caso. De $(2, 7)$ a $(9, 7)$: $\sqrt{(9 - 2)^2 + (7 - 7)^2} = \sqrt{49 + 0} = 7$.

## Usar para descobrir a forma

**O triângulo $A = (0, 0)$, $B = (4, 0)$, $C = (2, 5)$ tem lados iguais?**

```conta
Os três lados
AB = \sqrt{(4 - 0)^2 + (0 - 0)^2} = \sqrt{16} = 4 | o lado deitado
AC = \sqrt{(2 - 0)^2 + (5 - 0)^2} | de $A$ a $C$: 2 de lado, 5 para cima
AC = \sqrt{4 + 25} = \sqrt{29} | perto de 5,39
BC = \sqrt{(2 - 4)^2 + (5 - 0)^2} | de $B$ a $C$: 2 para a esquerda, 5 para cima
BC = \sqrt{4 + 25} = \sqrt{29} | $(-2)^2$ também é 4: saiu igual a $AC$
```

Dois lados iguais: é **isósceles**. Nenhuma régua foi usada.

Para saber se há um **ângulo reto**, veja se o quadrado do maior lado é a soma dos quadrados dos outros dois.

```conta
Há ângulo reto em $(0, 0)$, $(4, 2)$, $(3, 4)$?
4^2 + 2^2 = 20 | quadrado do lado de $(0, 0)$ a $(4, 2)$
3^2 + 4^2 = 25 | quadrado do lado de $(0, 0)$ a $(3, 4)$: é o maior
(3 - 4)^2 + (4 - 2)^2 = 1 + 4 = 5 | quadrado do lado de $(4, 2)$ a $(3, 4)$
20 + 5 = 25 | os dois menores somam o maior: **há** ângulo reto, no canto $(4, 2)$
```

> [!sim] Só quer comparar? Pule a raiz
>
> Para saber qual loja é mais perto, compare os **quadrados** das distâncias. Quem tem o menor quadrado tem a menor distância. Jogos fazem isso milhares de vezes por segundo, porque a raiz dá trabalho.

## O ponto que falta

**Que ponto do eixo $x$ fica à mesma distância de $(1, 3)$ e de $(5, 1)$?**

Um ponto do eixo $x$ é $(k, 0)$. As distâncias são iguais quando os quadrados delas são iguais:

```conta
Achar o ponto $(k, 0)$
(k - 1)^2 + (0 - 3)^2 = (k - 5)^2 + (0 - 1)^2 | distância ao quadrado até $(1, 3)$ igual à distância ao quadrado até $(5, 1)$
k^2 - 2k + 1 + 9 = k^2 - 10k + 25 + 1 | abra os quadrados: $(k-1)^2 = k^2 - 2k + 1$ e $(k-5)^2 = k^2 - 10k + 25$
-2k + 10 = -10k + 26 | há um $k^2$ de cada lado: eles se cancelam
8k = 16 | some $10k$ e tire 10 dos dois lados
k = 2 | divida por 8
```

O ponto é $(2, 0)$. Confira: $1 + 9 = 10$ e $9 + 1 = 10$.

## Outras distâncias

A distância reta não é a única útil. Em uma cidade de quarteirões, ninguém atravessa prédios: vale $|x_2 - x_1| + |y_2 - y_1|$, a **distância do táxi**. Entre $(1, 1)$ e $(5, 4)$ ela é $4 + 3 = 7$. E no globo terrestre a linha reta passaria por dentro da Terra, então se usa um arco.

## Treine

**1.** Distância de $(1, 2)$ a $(7, 10)$.

> [!resposta] Ver a resposta
>
> De lado: $7 - 1 = 6$. Para cima: $10 - 2 = 8$.
>
> $$
> d = \sqrt{6^2 + 8^2} = \sqrt{36 + 64} = \sqrt{100}
> $$
>
> A distância é **10**.

**2.** Distância de $(-3, -1)$ a $(2, 11)$.

> [!resposta] Ver a resposta
>
> De lado: $2 - (-3) = 5$. Para cima: $11 - (-1) = 12$.
>
> $$
> d = \sqrt{5^2 + 12^2} = \sqrt{25 + 144} = \sqrt{169}
> $$
>
> A distância é **13**.

**3.** A distância de $(2, 1)$ a $(k, 5)$ é 5. Quanto vale $k$?

> [!resposta] Ver a resposta
>
> Ponha na fórmula, já ao quadrado: $(k - 2)^2 + (5 - 1)^2 = 5^2$.
>
> $$
> (k - 2)^2 + 16 = 25 \;\Rightarrow\; (k - 2)^2 = 9
> $$
>
> Dois números têm quadrado 9: $k - 2 = 3$ ou $k - 2 = -3$.
>
> São **dois** pontos: **$k = 5$ ou $k = -1$**.
