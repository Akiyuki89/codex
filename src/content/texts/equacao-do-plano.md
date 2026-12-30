> [!definicao]
>
> O plano que passa por $P_0 = (x_0, y_0, z_0)$ e é perpendicular ao vetor $\vec{n} = (a, b, c)$ tem equação

$$
a(x - x_0) + b(y - y_0) + c(z - z_0) = 0
$$

ou, juntando os números, $ax + by + cz = d$. O vetor $\vec{n}$ se chama **normal**.

> [!analogia] A mesa de um pé só
>
> Uma mesa redonda de bar, com o pé no meio. Incline o pé e o tampo inclina junto. Quem sabe a direção do **pé** sabe como está o **tampo** inteiro. Para descrever uma folha infinita, basta uma seta e um ponto onde ela encosta.

```figura
titulo: A seta manda, a folha obedece
plano: -4 4.4 -3 4.4
altura: igual
eixos: nenhum
controle: g -40 40 25 5
controle: h 0 90 20 10
leitura: normal ({sen(g*pi/180)*cos(h*pi/180)}; {sen(g*pi/180)*sen(h*pi/180)}; {cos(g*pi/180)})
eixos3 neutro: 3.6 3.8 3.8
superficie3 verde: u*cos(g*pi/180)*cos(h*pi/180)-v*sen(h*pi/180) u*cos(g*pi/180)*sen(h*pi/180)+v*cos(h*pi/180) 1-u*sen(g*pi/180) -1.8 1.8 -1.8 1.8
seta3 lilas: 0 0 1 2*sen(g*pi/180)*cos(h*pi/180) 2*sen(g*pi/180)*sen(h*pi/180) 1+2*cos(g*pi/180)
ponto3 ambar: 0 0 1
```

## De onde vem

Pegue um ponto qualquer $P$ da mesa. A seta $\overrightarrow{P_0P}$ está **deitada** no tampo, então faz 90° com o pé:

$$
\vec{n} \cdot \overrightarrow{P_0P} = 0
$$

Abra o [produto escalar](/conceitos/produto-escalar) e a equação aparece. É a mesma história da [equação geral da reta](/conceitos/equacao-geral-da-reta), com uma letra a mais.

## Montar

**Normal $(2, -1, 3)$, passando por $(1, 4, 2)$.**

### 1. Os coeficientes

$2x - y + 3z = d$

### 2. Ponha o ponto

$2 - 4 + 6 = 4$

### 3. Resposta

$2x - y + 3z = 4$

## Ler

Em $5x + 2z = 10$, a normal é $(5, 0, 2)$. O $y$ não aparece, então é livre: o plano é **paralelo ao eixo $y$**.

| Equação | O plano |
| --- | --- |
| $z = 3$ | deitado, a 3 de altura |
| $x + y = 2$ | em pé, como uma divisória |
| $x + y + z = 0$ | inclinado, pela origem |

> [!nao] A normal não está no plano
>
> $(2, -1, 3)$ é a seta que **fura** a folha. Quem procura uma direção dentro do plano precisa de algo com produto escalar zero com ela, como $(1, 2, 0)$.

## Desenhar pelos cortes

**$3x + 2y + 4z = 12$.** Zere duas letras de cada vez: corta em $x = 4$, $y = 6$ e $z = 3$. Marque os três pontos nos eixos e ligue:

```figura
titulo: O triângulo que o plano faz com os eixos
plano: -4 7 -3.6 4.4
altura: igual
eixos: nenhum
eixos3 neutro: 5 7 4.2
poligono3 verde: 4 0 0 0 6 0 0 0 3
ponto3 ambar: 4 0 0 | 4
ponto3 ambar: 0 6 0 | 6
ponto3 ambar: 0 0 3 | 3
```

Esse triângulo é só um pedaço: o plano continua para todos os lados.

## A mesma folha, várias equações

$x + 2y - z = 3$ e $2x + 4y - 2z = 6$ são o mesmo plano. Multiplicar **tudo** por um número só estica a seta. Se apenas o número da direita mudar, é um plano **paralelo**.

> [!sim] Paralelo em um segundo
>
> Paralelo a $2x - y + 3z = 4$ pela origem? Copie a normal e ponha zero: $2x - y + 3z = 0$.

## Também com duas direções

Um plano pode ser descrito por dentro: um ponto e **duas** setas deitadas nele, com dois controles:

$$
P = P_0 + s\,\vec{u} + t\,\vec{v}
$$

A reta tinha um botão; o plano tem dois. Para voltar à equação geral, faça $\vec{u} \times \vec{v}$: é a normal. É o caminho de [plano por três pontos](/conceitos/plano-por-tres-pontos).

## Treine

**1.** Normal de $x - 4y + 7z = 2$.

> [!resposta] Ver a resposta
>
> $(1, -4, 7)$.

**2.** Plano com normal $(1, 1, 1)$ por $(2, 0, 3)$.

> [!resposta] Ver a resposta
>
> $x + y + z = 5$.

**3.** O ponto $(1, 1, 1)$ está em $3x - 2y + z = 2$?

> [!resposta] Ver a resposta
>
> $3 - 2 + 1 = 2$. **Sim.**
