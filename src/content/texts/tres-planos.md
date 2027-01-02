> [!definicao]
>
> Três planos formam um [sistema](/conceitos/quantas-solucoes-tem-um-sistema) de três equações. Os pontos comuns são as **soluções**: um ponto, uma reta, um plano ou nada.

> [!analogia] Olhe em volta
>
> O **canto** da sala: duas paredes e o chão, um ponto só. As **páginas** de um livro aberto: muitas folhas, uma reta em comum, a lombada. Os **andares** do prédio: nunca se tocam. E a barraca de camping, com dois lados e o chão: cada dois se cruzam, e não há ponto dos três.

```figura
titulo: Quatro jeitos
plano: -3.4 3.4 -2.4 3
altura: igual
eixos: nenhum
vista: 35 22
passo: Canto da sala: um ponto.
superficie3 verde: u v 0 -1.6 1.6 -1.6 1.6
superficie3 lilas: 0 u v -1.6 1.6 -1.6 1.6
superficie3 neutro: u 0 v -1.6 1.6 -1.6 1.6
ponto3 ambar: 0 0 0
passo: Páginas de livro: uma reta.
superficie3 verde: u 0 v -1.8 1.8 -1.6 1.6
superficie3 lilas: 0.6*u u v -1.6 1.6 -1.6 1.6
superficie3 neutro: 0.6*u -u v -1.6 1.6 -1.6 1.6
segmento3 ambar: 0 0 -1.8 0 0 1.8
passo: Barraca: dois a dois se cruzam, os três nunca.
superficie3 verde: u v -1.2 -1.7 1.7 -1.6 1.6
superficie3 lilas: u v 0.5-1.3*u -0.5 1.6 -1.6 1.6
superficie3 neutro: u v 0.5+1.3*u -1.6 0.5 -1.6 1.6
passo: Andares: paralelos, nada em comum.
superficie3 verde: u v -1.3 -1.6 1.6 -1.6 1.6
superficie3 lilas: u v 0 -1.6 1.6 -1.6 1.6
superficie3 neutro: u v 1.3 -1.6 1.6 -1.6 1.6
```

## A primeira pergunta

Ponha os três normais em uma matriz e calcule o [determinante](/conceitos/calcular-determinantes).

- $\det \neq 0$: **um ponto**. Fim.
- $\det = 0$: os normais estão em um mesmo plano, e falta decidir.

## Quando o determinante é zero

Escalone.

| Sobrou | Desenho |
| --- | --- |
| $0 = 0$ | têm uma **reta** (ou um plano) em comum |
| $0 = 5$ | **nada** em comum |

E, sem ponto comum, olhe os pares: há dois paralelos? Se não há, é o **prisma** da barraca.

## Passo a passo

**$x + y + z = 6$; $x - y + 2z = 5$; $2x + 3z = k$.**

### 1. Determinante

$\begin{vmatrix} 1 & 1 & 1 \\ 1 & -1 & 2 \\ 2 & 0 & 3 \end{vmatrix} = 0$

### 2. Repare

o terceiro normal é a soma dos dois primeiros

### 3. Some as duas primeiras equações

$2x + 3z = 11$

### 4. Conclua

$k = 11$: **uma reta**. Outro $k$: **prisma**

```conta
As contas do exemplo
1(-3 - 0) - 1(3 - 4) + 1(0 + 2) | abra o determinante pela primeira linha
= -3 + 1 + 2 = 0 | zero: não há ponto único
(x + y + z) + (x - y + 2z) = 6 + 5 | some as duas primeiras equações
2x + 3z = 11 | o lado esquerdo é igual ao da terceira
k = 11: \quad 0 = 0 | a terceira não traz nada novo: **uma reta**
k = 20: \quad 11 = 20 | mentira: **nenhum** ponto comum
```

Para $k = 11$, a reta sai das duas primeiras. A direção é $(1, 1, 1) \times (1, -1, 2) = (3, -1, -2)$, e com $z = 1$ vem $x = 4$, $y = 1$. A reta é $(4 + 3t,\; 1 - t,\; 1 - 2t)$.

É o “feixe”: a terceira página do livro é uma [mistura](/conceitos/feixe-de-planos) das duas primeiras. Empurre-a um pouco, e o livro vira barraca.

## Achar o ponto

**$x = 2$, $x + y = 5$, $x + y + z = 9$:**

```conta
De cima para baixo
x = 2 | já está pronto
2 + y = 5 \;\Rightarrow\; y = 3 | ponha o $x$ na segunda
2 + 3 + z = 9 \;\Rightarrow\; z = 4 | ponha os dois na terceira
(2, 3, 4) | o ponto comum
```

Em geral, escalone, ou use a fórmula com produtos vetoriais, comum em computação gráfica:

$$
P = \frac{1}{D}\left(d_1\vec{a} + d_2\vec{b} + d_3\vec{c}\right)
$$

com $\vec{a} = \vec{n}_2 \times \vec{n}_3$, $\vec{b} = \vec{n}_3 \times \vec{n}_1$, $\vec{c} = \vec{n}_1 \times \vec{n}_2$ e $D = \vec{n}_1 \cdot \vec{a}$.

```conta
Por que a fórmula funciona
\vec{n}_1 \cdot \vec{b} = 0 \quad \vec{n}_1 \cdot \vec{c} = 0 | $\vec{b}$ e $\vec{c}$ são vetoriais com $\vec{n}_1$: perpendiculares a ele
\vec{n}_1 \cdot P = \frac{1}{D}(d_1\,\vec{n}_1 \cdot \vec{a} + 0 + 0) | o escalar de $\vec{n}_1$ com a fórmula: só sobra o primeiro
\vec{n}_1 \cdot P = \frac{d_1 D}{D} = d_1 | $P$ está no primeiro plano; nos outros é igual
```

```conta
Com os três planos do exemplo
\vec{a} = (1, 1, 0) \times (1, 1, 1) = (1, -1, 0) | segundo normal vezes terceiro
\vec{b} = (1, 1, 1) \times (1, 0, 0) = (0, 1, -1) | terceiro vezes primeiro
\vec{c} = (1, 0, 0) \times (1, 1, 0) = (0, 0, 1) | primeiro vezes segundo
D = (1, 0, 0) \cdot (1, -1, 0) = 1 | o determinante
2(1, -1, 0) + 5(0, 1, -1) + 9(0, 0, 1) | cada $d$ com o seu vetor
= (2, 3, 4) | o mesmo ponto
```

> [!nao] Dois paralelos já decidem
>
> Se $\pi_1$ e $\pi_2$ são paralelos distintos, não há ponto comum, faça o terceiro o que fizer. Antes de calcular o determinante, olhe se algum normal é múltiplo de outro.

> [!sim] Perto de zero também é problema
>
> Se os três planos são **quase** páginas de livro, o ponto existe, e um errinho nos dados o joga longe. É o [número de condição](/conceitos/numero-de-condicao), em forma de papel.

> [!atencao] Quem usa
>
> A tomografia, o GPS e o programa que descobre o canto de uma sala por câmera resolvem “três planos” o tempo todo.

## Treine

**1.** $x = 1$, $y = 2$, $z = 3$. O que têm em comum?

> [!resposta] Ver a resposta
>
> O determinante dos normais é 1: um ponto só.
>
> Cada equação já dá uma coordenada: $(1, 2, 3)$.

**2.** $x + y = 1$, $x + y = 2$, $z = 0$?

> [!resposta] Ver a resposta
>
> Subtraia as duas primeiras: $0 = 1$. Mentira.
>
> **Nada**: os dois primeiros são paralelos.

**3.** $x = 0$, $y = 0$, $x + y = 0$?

> [!resposta] Ver a resposta
>
> A terceira é a soma das duas primeiras: não traz nada novo.
>
> Sobram $x = 0$ e $y = 0$, com $z$ livre: $(0, 0, t)$.
>
> O eixo $z$ inteiro.
