> [!definicao]
>
> A **circunferência** de centro $(a, b)$ e raio $r$ reúne os pontos que estão a uma distância $r$ do centro:

$$
(x - a)^2 + (y - b)^2 = r^2
$$

> [!analogia] O cachorro na corda
>
> O cachorro está preso a uma estaca, com a corda esticada. Ele corre em volta e desenha uma circunferência na grama. A **estaca** é o centro, a **corda** é o raio. Mudar a estaca leva o desenho para outro lugar. Trocar a corda muda o tamanho. Não há mais nada para mudar.

```figura
titulo: Mude a estaca e a corda
plano: -6 6 -5 5
altura: igual
controle: a -2 2 1 0.5
controle: b -2 2 1 0.5
controle: r 0.5 3 2 0.25
leitura: (x − ({a}))² + (y − ({b}))² = {r^2}
circulo verde: a b r
ponto ambar: a b
segmento lilas: a b a+r*0.8 b+r*0.6
```

## De onde vem

Parta da regra do cachorro: a [distância](/conceitos/distancia-entre-dois-pontos) do centro $(a, b)$ até o ponto $(x, y)$ é sempre $r$.

```conta
Da corda esticada para a equação
\text{distância de } (a, b) \text{ a } (x, y) = r | a regra, em palavras
\sqrt{(x - a)^2 + (y - b)^2} = r | escreva a fórmula da distância
(x - a)^2 + (y - b)^2 = r^2 | eleve os dois lados ao quadrado: a raiz some
```

A equação da circunferência é **a fórmula da distância**. Teste com centro $(3, -2)$, raio 5 e o ponto $(6, 2)$:

```conta
O ponto $(6, 2)$ está a 5 do centro $(3, -2)$?
6 - 3 = 3 | quanto andou de lado
2 - (-2) = 4 | quanto subiu: menos com menos dá mais
3^2 + 4^2 = 9 + 16 = 25 | os quadrados, somados
25 = 5^2 | é o raio ao quadrado: o ponto **está** na curva
```

## Escrever

**Centro $(3, -2)$, raio 5.**

### 1. O x menos 3

$(x - 3)^2$

### 2. O y menos −2

$(y + 2)^2$

### 3. O raio ao quadrado

$25$

### 4. Junte

$(x - 3)^2 + (y + 2)^2 = 25$

## Ler

**$(x + 1)^2 + (y - 4)^2 = 7$.** O centro é $(-1, 4)$ e o raio é $\sqrt{7} \approx 2,65$.

> [!nao] Dois erros em um exercício
>
> **Sinal:** $x + 1$ é $x - (-1)$, então o centro tem $-1$. **Raio:** o 7 é $r^2$. Quem responde “raio 7” desenha um círculo quase três vezes maior.

> [!sim] Pergunte o que zera
>
> Que $x$ faz $x + 1$ dar zero? $-1$. Que $y$ zera $y - 4$? $4$. O centro é o ponto que **zera os parênteses**.

## Na origem

Com centro $(0, 0)$ sobra a mais famosa:

$$
x^2 + y^2 = r^2
$$

É [Pitágoras](/conceitos/teorema-de-pitagoras), escrito para todos os pontos ao mesmo tempo. Com $r = 1$ é o [ciclo trigonométrico](/conceitos/ciclo-trigonometrico).

## Pistas que não dizem o raio

- **Centro e um ponto dela:** o raio é a distância entre os dois.
- **As pontas de um diâmetro:** o centro é o [ponto médio](/conceitos/ponto-medio), e o raio é metade da distância.
- **Encosta no eixo $x$:** o raio é a altura do centro, $|b|$.

```conta
Diâmetro de $(1, 2)$ a $(7, 10)$
\left(\frac{1 + 7}{2},\; \frac{2 + 10}{2}\right) = (4, 6) | o centro é o meio do diâmetro
\sqrt{(7 - 1)^2 + (10 - 2)^2} | o tamanho do diâmetro
= \sqrt{36 + 64} = 10 | uma ponta até a outra
r = \frac{10}{2} = 5 | o raio é metade
(x - 4)^2 + (y - 6)^2 = 25 | centro $(4, 6)$ e $5^2 = 25$
```

Teste com $(1, 2)$: $9 + 16 = 25$. Certo.

## Não é uma função

Isole o $y$ em $x^2 + y^2 = 25$, e aparecem **duas** respostas:

```conta
Dois $y$ para cada $x$
y^2 = 25 - x^2 | passe o $x^2$ para a direita
y = \pm\sqrt{25 - x^2} | dois números têm o mesmo quadrado: um positivo e um negativo
x = 3: \quad y = \pm\sqrt{25 - 9} = \pm\sqrt{16} | troque o $x$ por 3
y = 4 \quad\text{ou}\quad y = -4 | um ponto em cima e outro embaixo
```

Uma [função](/conceitos/o-que-e-uma-funcao-matematica) só pode dar uma saída. A de cima é uma função, a de baixo é outra, e a circunferência inteira é uma **equação**.

Quem quer percorrê-la usa o ângulo:

$$
x = a + r\cos t \qquad y = b + r\operatorname{sen} t
$$

É assim que um programa desenha um ponteiro ou uma roda.

```conta
Conferir que o ângulo anda na curva
x - a = r\cos t \qquad y - b = r\operatorname{sen} t | passe o centro para a esquerda
(x - a)^2 + (y - b)^2 = r^2\cos^2 t + r^2\operatorname{sen}^2 t | eleve ao quadrado e some
= r^2(\cos^2 t + \operatorname{sen}^2 t) | ponha $r^2$ em evidência
= r^2 | seno ao quadrado mais cosseno ao quadrado é sempre 1
```

> [!atencao] Circunferência ou círculo?
>
> A **circunferência** é o aro. O **círculo** é a pizza, com o recheio: $(x - a)^2 + (y - b)^2 \leq r^2$. No dia a dia as palavras se misturam, e a equação com igual é sempre o aro.

## Treine

**1.** Centro e raio de $(x - 5)^2 + y^2 = 36$.

> [!resposta] Ver a resposta
>
> $x - 5$ zera em $5$, e $y^2$ é $(y - 0)^2$: centro $(5, 0)$.
>
> $r^2 = 36$, então $r = \sqrt{36} = 6$.
>
> Centro **$(5, 0)$**, raio **6**.

**2.** Centro $(-2, 3)$, passando por $(1, 7)$.

> [!resposta] Ver a resposta
>
> O raio é a distância do centro ao ponto:
>
> $$
> r^2 = (1 + 2)^2 + (7 - 3)^2 = 9 + 16 = 25
> $$
>
> **$(x + 2)^2 + (y - 3)^2 = 25$**.

**3.** Centro $(4, -3)$, encostando no eixo $x$.

> [!resposta] Ver a resposta
>
> Encostar no eixo $x$ quer dizer que o raio é a altura do centro: $r = |-3| = 3$.
>
> $r^2 = 9$.
>
> **$(x - 4)^2 + (y + 3)^2 = 9$**.
