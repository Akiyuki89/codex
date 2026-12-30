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

## Usar para descobrir a forma

**O triângulo $A = (0, 0)$, $B = (4, 0)$, $C = (2, 5)$ tem lados iguais?**

$$
AB = 4 \qquad AC = \sqrt{4 + 25} = \sqrt{29} \qquad BC = \sqrt{4 + 25} = \sqrt{29}
$$

Dois lados iguais: é **isósceles**. Nenhuma régua foi usada.

Para saber se há um **ângulo reto**, veja se o quadrado do maior lado é a soma dos quadrados dos outros dois.

> [!sim] Só quer comparar? Pule a raiz
>
> Para saber qual loja é mais perto, compare os **quadrados** das distâncias. Quem tem o menor quadrado tem a menor distância. Jogos fazem isso milhares de vezes por segundo, porque a raiz dá trabalho.

## O ponto que falta

**Que ponto do eixo $x$ fica à mesma distância de $(1, 3)$ e de $(5, 1)$?**

Um ponto do eixo $x$ é $(k, 0)$. Iguale os quadrados:

$$
(k - 1)^2 + 9 = (k - 5)^2 + 1
$$

$$
-2k + 10 = -10k + 26
$$

$$
k = 2
$$

O ponto é $(2, 0)$. Confira: $1 + 9 = 10$ e $9 + 1 = 10$.

## Outras distâncias

A distância reta não é a única útil. Em uma cidade de quarteirões, ninguém atravessa prédios: vale $|x_2 - x_1| + |y_2 - y_1|$, a **distância do táxi**. Entre $(1, 1)$ e $(5, 4)$ ela é $4 + 3 = 7$. E no globo terrestre a linha reta passaria por dentro da Terra, então se usa um arco.

## Treine

**1.** Distância de $(1, 2)$ a $(7, 10)$.

> [!resposta] Ver a resposta
>
> $\sqrt{36 + 64} = 10$.

**2.** Distância de $(-3, -1)$ a $(2, 11)$.

> [!resposta] Ver a resposta
>
> $\sqrt{25 + 144} = 13$.

**3.** A distância de $(2, 1)$ a $(k, 5)$ é 5. Quanto vale $k$?

> [!resposta] Ver a resposta
>
> $(k - 2)^2 + 16 = 25$, então $k - 2 = \pm 3$. São **dois** pontos: $k = 5$ ou $k = -1$.
