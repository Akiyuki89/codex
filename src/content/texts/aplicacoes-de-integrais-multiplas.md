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

O do disco: $\int_0^{2\pi}\int_0^R r^2 \cdot \rho\, r\, dr\, d\theta = \rho\frac{\pi R^4}{2}$. Com $m = \rho\pi R^2$, sobra $\frac{1}{2}mR^2$.

A patinadora encolhe os braços e gira mais rápido: diminuiu o $d$.

> [!sim] A corrida ladeira abaixo
>
> Solte juntos um aro, um disco e uma bola. Ganha a **bola**, depois o disco, e o aro por último, seja qual for o peso ou o tamanho. Quem tem a massa mais perto do centro gasta menos energia girando.

## Valor médio

$$
\bar{f} = \frac{1}{\text{área}}\iint_R f\, dA
$$

**Distância média de um ponto do disco de raio 1 até o centro:** $\frac{1}{\pi}\int_0^{2\pi}\int_0^1 r \cdot r\, dr\, d\theta = \frac{2}{3}$. Mais que a metade: há mais área longe do centro.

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

Fora da faixa há dois triângulos de lado $\frac{3}{4}$: juntos, $\frac{9}{16}$. Chance: $\frac{7}{16} \approx 44\%$.

## Área de uma superfície torta

$$
S = \iint_R \sqrt{1 + f_x^2 + f_y^2}\, dA
$$

É o [comprimento de arco](/conceitos/comprimento-de-arco) com uma dimensão a mais. Quanto mais inclinado o telhado, mais telha por metro de chão.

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
> $6 \cdot \frac{1}{2} \cdot \frac{1}{2} = \frac{3}{2}$.

**2.** Quem é mais difícil de girar: um aro ou um disco de mesma massa e raio?

> [!resposta] Ver a resposta
>
> O aro, o dobro: toda a massa está longe.

**3.** Dois números ao acaso entre 0 e 1. Chance de a soma ser menor que 1?

> [!resposta] Ver a resposta
>
> Metade do quadrado: $\frac{1}{2}$.
