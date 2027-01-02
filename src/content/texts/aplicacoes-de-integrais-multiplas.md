> [!definicao]
>
> Toda aplicação segue a mesma receita: escreva o que vale **um pedacinho** e some com uma integral. Muda só a função que vai dentro.

> [!analogia] O mesmo garfo, pratos diferentes
>
> O garfo não muda quando muda o prato. A integral dupla é o garfo. Ponha dentro dela a densidade, e sai a massa. Ponha a distância ao quadrado, e sai a dificuldade de girar. Ponha a chance por metro quadrado, e sai uma probabilidade.

```figura
titulo: Uma chapa que pesa mais à direita
plano: -0.6 5 -0.6 3
altura: igual
marcas: 1 1
passo: A chapa, com densidade que cresce com x.
retangulo neutro: 0 0 4 2
retangulo lilas: 1 0 3 2
retangulo lilas: 2 0 2 2
retangulo lilas: 3 0 1 2
passo: O centro da figura fica no meio.
retangulo neutro: 0 0 4 2
ponto neutro: 2 1 | centro da figura @ 2 1.45
passo: O centro de massa puxa para o lado pesado.
retangulo neutro: 0 0 4 2
retangulo lilas: 1 0 3 2
retangulo lilas: 2 0 2 2
retangulo lilas: 3 0 1 2
ponto ambar: 7/3 1 | centro de massa @ 2.2 0.5
```

## Massa e centro de massa

$$
m = \iint_R \rho\, dA \qquad \bar{x} = \frac{1}{m}\iint_R x\rho\, dA \qquad \bar{y} = \frac{1}{m}\iint_R y\rho\, dA
$$

**Chapa $0 \le x \le 4$, $0 \le y \le 2$, com $\rho = 1 + \frac{x}{2}$.**

### 1. Massa

$2\int_0^4 \left(1 + \frac{x}{2}\right) dx = 16$

### 2. Momento em x

$2\int_0^4 \left(x + \frac{x^2}{2}\right) dx = \frac{112}{3}$

### 3. Divida

$\bar{x} = \frac{112}{48} = \frac{7}{3} \approx 2,33$

### 4. Em y

Simétrica: $\bar{y} = 1$

```conta
A massa
m = \int_0^4\int_0^2 \left(1 + \frac{x}{2}\right) dy\, dx | densidade vezes pedacinho de área
= \int_0^4 2\left(1 + \frac{x}{2}\right) dx = \int_0^4 (2 + x)\, dx | em $y$ nada muda: multiplique pela altura, 2
= \left[2x + \frac{x^2}{2}\right]_0^4 = 8 + 8 = 16 | em 0 tudo zera
```

```conta
O momento e o ponto de equilíbrio
\int_0^4\int_0^2 x\left(1 + \frac{x}{2}\right) dy\, dx = \int_0^4 (2x + x^2)\, dx | cada pedacinho pesa na posição $x$ dele
= \left[x^2 + \frac{x^3}{3}\right]_0^4 = 16 + \frac{64}{3} | integre e ponha o 4
= \frac{48 + 64}{3} = \frac{112}{3} | mesmo denominador
\bar{x} = \frac{112/3}{16} = \frac{112}{48} = \frac{7}{3} \approx 2,33 | divida pela massa; 112 e 48 por 16
```

O meio da chapa é 2. O equilíbrio foi para $2,33$, para o lado pesado.

## Momento de inércia: a dificuldade de girar

$$
I = \iint_R d^2\, \rho\, dA
$$

$d$ é a distância até o eixo. O **quadrado** faz toda a diferença: massa longe do eixo pesa muito mais no giro.

| Objeto, massa $m$ | $I$ em torno do centro |
| --- | --- |
| aro de raio $R$ | $mR^2$ |
| disco cheio | $\frac{1}{2}mR^2$ |
| esfera cheia | $\frac{2}{5}mR^2$ |
| vara de comprimento $L$ | $\frac{1}{12}mL^2$ |

```conta
De onde vem o $\frac{1}{2}mR^2$ do disco
I = \int_0^{2\pi}\int_0^R \verde{r^2} \cdot \rho \cdot \ambar{r}\, dr\, d\theta | distância ao quadrado, densidade e o $r$ das polares
\int_0^R \rho r^3\, dr = \rho\left[\frac{r^4}{4}\right]_0^R = \frac{\rho R^4}{4} | a de dentro; $\rho$ é constante
I = \frac{\rho R^4}{4} \cdot 2\pi = \frac{\rho\pi R^4}{2} | a volta inteira
m = \rho \cdot \pi R^2 | a massa: densidade vezes área
I = \frac{(\rho\pi R^2) \cdot R^2}{2} = \frac{1}{2}mR^2 | separe $R^4 = R^2 \cdot R^2$: apareceu a massa
m = 2,\; R = 3: \; I = \frac{2 \cdot 9}{2} = 9 \text{ kg·m}^2 | com números; um aro igual teria 18
```

```conta
E o $\frac{1}{12}mL^2$ da vara, girando pelo meio
I = \int_{-L/2}^{L/2} x^2 \cdot \frac{m}{L}\, dx | a massa por metro é $\frac{m}{L}$
= \frac{m}{L}\left[\frac{x^3}{3}\right]_{-L/2}^{L/2} = \frac{m}{L} \cdot \frac{2}{3} \cdot \frac{L^3}{8} | o cubo de $\frac{L}{2}$ é $\frac{L^3}{8}$, e as duas pontas somam
= \frac{2mL^3}{24L} = \frac{mL^2}{12} | um $L$ cancela e $\frac{2}{24} = \frac{1}{12}$
```

A patinadora encolhe os braços e gira mais rápido: diminuiu o $d$.

> [!sim] A corrida ladeira abaixo
>
> Solte juntos um aro, um disco e uma bola. Ganha a **bola**, depois o disco, e o aro por último, seja qual for o peso ou o tamanho. Quem tem a massa mais perto do centro gasta menos energia girando.

## Valor médio

$$
\bar{f} = \frac{1}{\text{área}}\iint_R f\, dA
$$

```conta
Distância média de um ponto do disco de raio 1 até o centro
\frac{1}{\pi}\int_0^{2\pi}\int_0^1 \verde{r} \cdot \ambar{r}\, dr\, d\theta | a distância é $r$; o outro $r$ é o da área; a área do disco é $\pi$
\int_0^1 r^2\, dr = \left[\frac{r^3}{3}\right]_0^1 = \frac{1}{3} | a de dentro
\frac{1}{\pi} \cdot \frac{1}{3} \cdot 2\pi = \frac{2}{3} | vezes a volta; o $\pi$ cancela
```

Mais que a metade: há mais área longe do centro.

## Probabilidade

Se $f(x, y)$ é uma **densidade de chance**, com total 1:

$$
P(\text{cair em } R) = \iint_R f\, dA
$$

**Duas pessoas marcam entre 12 h e 13 h. Cada uma chega em um instante ao acaso e espera 15 minutos. Qual a chance de se encontrarem?** O espaço é um quadrado de lado 1 hora. Encontram-se se $\lvert x - y \rvert \le \frac{1}{4}$:

```figura
titulo: A faixa em que as duas se encontram
plano: -0.15 1.3 -0.15 1.15
altura: igual
marcas: 0.25 0.25
retangulo neutro: 0 0 1 1
poligono verde: 0 0 0.25 0 1 0.75 1 1 0.75 1 0 0.25 | encontro
```

```conta
A área da faixa
\text{não se encontram: } y > x + \frac{1}{4} \text{ ou } y < x - \frac{1}{4} | um chegou mais de 15 minutos depois do outro
\int_0^{3/4}\int_{x + 1/4}^{1} 1\, dy\, dx = \int_0^{3/4} \left(\frac{3}{4} - x\right) dx | o triângulo de cima; $1 - \frac{1}{4} = \frac{3}{4}$
= \left[\frac{3x}{4} - \frac{x^2}{2}\right]_0^{3/4} = \frac{9}{16} - \frac{9}{32} = \frac{9}{32} | confere com $\frac{1}{2} \cdot \frac{3}{4} \cdot \frac{3}{4}$
2 \cdot \frac{9}{32} = \frac{9}{16} | os dois triângulos são iguais
1 - \frac{9}{16} = \frac{7}{16} \approx 44\% | o quadrado tem área 1: o resto é o encontro
```

## Área de uma superfície torta

$$
S = \iint_R \sqrt{1 + f_x^2 + f_y^2}\, dA
$$

É o [comprimento de arco](/conceitos/comprimento-de-arco) com uma dimensão a mais. Quanto mais inclinado o telhado, mais telha por metro de chão.

```conta
O telhado $z = 2x + 2y$ sobre um chão de $3 \times 4$ metros
f_x = 2 \qquad f_y = 2 | as duas inclinações são constantes
\sqrt{1 + 2^2 + 2^2} = \sqrt{9} = 3 | cada metro de chão pede 3 de telha
S = \iint_R 3\, dA = 3 \cdot 12 = 36 \text{ m}^2 | constante vezes a área do chão
```

> [!nao] Confundir densidade com massa
>
> Densidade é **por** metro quadrado. Só vira massa depois de multiplicar por área, e é a integral que faz isso.

> [!atencao] Confira a unidade
>
> kg/m² vezes m² dá kg. Se a unidade final não é a que você queria, falta ou sobra algo dentro da integral.

## Indo mais fundo: o tomógrafo

Um raio X comum soma a densidade do corpo ao longo de uma **linha** e entrega só o total. É uma integral, e o osso e o tumor ficam misturados no mesmo número. O tomógrafo gira em volta do paciente e mede milhares dessas somas, em todas as direções. A pergunta: conhecendo **todas as integrais** de uma função, dá para recuperar a função?

Em 1917, o matemático **Johann Radon** respondeu que sim, por curiosidade pura, e deu a fórmula. Ninguém ligou. Cinquenta anos depois, Allan Cormack chegou sozinho ao mesmo problema por causa da medicina, e Godfrey Hounsfield construiu a máquina. Dividiram o Nobel em 1979. Toda tomografia é uma integral múltipla sendo **desfeita**. A matemática esperou meio século na gaveta até alguém precisar dela.

## Treine

**1.** Massa de uma chapa quadrada de lado 1 com $\rho = 6xy$.

> [!resposta] Ver a resposta
>
> De dentro: $\int_0^1 6xy\, dy = \big[3xy^2\big]_0^1 = 3x$.
>
> De fora: $\int_0^1 3x\, dx = \left[\frac{3x^2}{2}\right]_0^1$ = **$\frac{3}{2}$**.

**2.** Quem é mais difícil de girar: um aro ou um disco de mesma massa e raio?

> [!resposta] Ver a resposta
>
> Aro: $mR^2$. Disco: $\frac{1}{2}mR^2$.
>
> Dividindo, $\frac{mR^2}{mR^2/2} = 2$.
>
> **O aro**, com o dobro: toda a massa dele está longe do centro.

**3.** Dois números ao acaso entre 0 e 1. Chance de a soma ser menor que 1?

> [!resposta] Ver a resposta
>
> A região é $y < 1 - x$, dentro do quadrado de lado 1.
>
> $$
> \int_0^1\int_0^{1-x} 1\, dy\, dx = \int_0^1 (1 - x)\, dx = 1 - \frac{1}{2}
> $$
>
> Chance de **$\frac{1}{2}$**: metade do quadrado.
