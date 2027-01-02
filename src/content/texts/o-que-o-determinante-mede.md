> [!definicao]
>
> O **determinante** de uma matriz quadrada é **um número** que diz por quanto ela multiplica as **áreas**, no plano, ou os **volumes**, no espaço. Para a $2 \times 2$:

$$
\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc
$$

> [!analogia] A foto no elástico
>
> Imprima uma foto em um pano elástico e puxe. Um quadradinho de 1 cm² da estampa passou a ter 3 cm². O botão da camisa, o olho, a mancha: **tudo** cresceu 3 vezes em área, não importa a forma. O determinante é esse 3. E se você amassar o pano até virar um fio, a área de tudo vai a **zero**.

```figura
titulo: A área do quadrado vira o determinante
plano: -2.4 5.6 -2.4 4.4
altura: igual
controle: a 0 3 2 0.5
controle: b -1 2 1 0.5
controle: c -1 2 0.5 0.5
controle: d 0 3 1.5 0.5
leitura: ad − bc = {a}·{d} − {b}·{c} = {a*d-b*c}
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 a c a+b c+d b d
seta ambar: 0 0 a c
seta lilas: 0 0 b d
```

O quadradinho cinza tem área 1. O verde é o que a matriz faz com ele. As duas setas são as **colunas** da matriz.

De onde sai o $ad - bc$? Ponha o paralelogramo dentro de um retângulo, e tire o que sobra em volta. As setas são $(a, c)$ e $(b, d)$:

```conta
O retângulo menos as sobras
(a + b)(c + d) | o retângulo que contém tudo: soma das larguras vezes soma das alturas
= ac + ad + bc + bd | abra os parênteses
2 \cdot \frac{ac}{2} = ac | sobram dois triângulos de lados $a$ e $c$
2 \cdot \frac{bd}{2} = bd | e dois triângulos de lados $b$ e $d$
2 \cdot bc | e dois retângulos de lados $b$ e $c$ nos cantos
ac + ad + bc + bd - ac - bd - 2bc | o retângulo grande menos todas as sobras
= ad - bc | $ac$ e $bd$ se cancelam, e $bc - 2bc = -bc$
```

```conta
Com números: as setas $(3, 1)$ e $(1, 2)$
(3 + 1)(1 + 2) = 12 | o retângulo que contém o paralelogramo
3 \cdot 1 + 1 \cdot 2 + 2 \cdot 1 \cdot 1 = 7 | as sobras: triângulos de 3 e de 2, retângulos de 2
12 - 7 = 5 | a área do paralelogramo
3 \cdot 2 - 1 \cdot 1 = 5 | a fórmula $ad - bc$: o mesmo 5
```

## Ler o número

| Determinante | O que aconteceu |
| --- | --- |
| $3$ | áreas triplicaram |
| $1$ | áreas iguais, a forma pode mudar |
| $\frac{1}{2}$ | encolheu pela metade |
| $0$ | esmagou: virou reta ou ponto |
| $-3$ | triplicou **e** virou do avesso |

## Alguns que dá para ver

- **Esticar** 2 na horizontal e 3 na vertical: $\det = 6$.
- **Girar**: $\det = 1$. Girar não muda área.
- **Espelhar**: $\det = -1$.
- **[Cisalhar](/conceitos/cisalhamento)**, como empurrar um baralho de lado: $\det = 1$. A base e a altura são as mesmas.

As quatro contas, uma por linha:

```conta
Os determinantes da lista
\begin{vmatrix} 2 & 0 \\ 0 & 3 \end{vmatrix} = 2 \cdot 3 - 0 \cdot 0 = 6 | esticar: o quadrado vira um retângulo de 2 por 3
\begin{vmatrix} 0 & -1 \\ 1 & 0 \end{vmatrix} = 0 \cdot 0 - (-1) \cdot 1 = 1 | girar 90°: menos com menos dá mais
\begin{vmatrix} -1 & 0 \\ 0 & 1 \end{vmatrix} = -1 \cdot 1 - 0 = -1 | espelhar na vertical: o sinal avisa a virada
\begin{vmatrix} 1 & 5 \\ 0 & 1 \end{vmatrix} = 1 \cdot 1 - 5 \cdot 0 = 1 | empurrar 5 para o lado: a área não muda
```

## Passo a passo

**Uma matriz com colunas $(3, 1)$ e $(1, 2)$ age em um terreno de 40 m². Qual a área nova?**

### 1. Determinante

$3 \cdot 2 - 1 \cdot 1 = 5$

### 2. Multiplique

$5 \cdot 40 = 200$ m²

A forma do terreno **não importa**: redondo, em L, com reentrâncias. Toda figura é feita de quadradinhos, e cada um cresceu 5 vezes.

## O sinal

Escreva a letra F em um papel transparente. Gire, estique, empurre: continua um F. Agora **vire** a folha: aparece um F ao contrário, e nenhum giro conserta. O determinante negativo é essa virada.

No desenho, com $\det > 0$, vai-se da primeira coluna para a segunda girando no sentido **anti-horário**. Com $\det < 0$, no horário.

> [!nao] Área negativa?
>
> Área é sempre positiva. O sinal é um **aviso a mais**. Para a área, use $|\det|$.

## Zero é o caso que importa

Se as duas colunas são **paralelas**, o paralelogramo não tem miolo. O plano inteiro caiu em uma reta. Muitos pontos viraram o mesmo, e não há como voltar: a matriz **não tem [inversa](/conceitos/matriz-inversa)**.

$$
\det A \neq 0 \iff A \text{ tem inversa}
$$

```conta
Paralelas dão zero
(a, c) \quad (ka, kc) | a segunda coluna é $k$ vezes a primeira: mesma direção
\begin{vmatrix} a & ka \\ c & kc \end{vmatrix} = a \cdot kc - ka \cdot c | o xis
= kac - kac = 0 | as duas parcelas são iguais: a área sumiu
\begin{vmatrix} 1 & 3 \\ 2 & 6 \end{vmatrix} = 1 \cdot 6 - 3 \cdot 2 = 0 | com números: $(3, 6)$ é o triplo de $(1, 2)$
```

Por isso o nome: ele **determina** se o sistema tem solução única.

## Em três dimensões

O cubo de lado 1 vira uma caixa torta, e o determinante é o volume dela. As três colunas são as arestas. É exatamente o [produto misto](/conceitos/produto-misto-e-volume).

```figura
titulo: O cubo e a caixa
plano: -3.4 3.6 -2 3.6
altura: igual
eixos: nenhum
controle: k -0.5 2.5 1.5 0.25
leitura: colunas (1.5, 0, 0), (0.5, 1.5, 0), (0.5, 0.5, {k})   volume = {2.25*k}
poligono3 neutro: 0 0 0 1.5 0 0 2 1.5 0 0.5 1.5 0
poligono3 verde: 0.5 0.5 k 2 0.5 k 2.5 2 k 1 2 k
segmento3 neutro: 1.5 0 0 2 0.5 k
segmento3 neutro: 2 1.5 0 2.5 2 k
segmento3 neutro: 0.5 1.5 0 1 2 k
seta3 ambar: 0 0 0 1.5 0 0
seta3 lilas: 0 0 0 0.5 1.5 0
seta3 verde: 0 0 0 0.5 0.5 k
```

> [!atencao] Onde ele volta no Cálculo
>
> Ao trocar de variável em uma integral dupla, cada pedacinho de área muda de tamanho. O fator de correção é o [jacobiano](/conceitos/jacobiano): um determinante.

## Treine

**1.** Determinante de colunas $(4, 0)$ e $(0, 2)$. O que faz com a área?

> [!resposta] Ver a resposta
>
> $$
> \begin{vmatrix} 4 & 0 \\ 0 & 2 \end{vmatrix} = 4 \cdot 2 - 0 \cdot 0 = 8
> $$
>
> Toda área fica **8 vezes** maior. Um terreno de 10 m² vira um de 80 m².

**2.** Colunas $(1, 2)$ e $(3, 6)$.

> [!resposta] Ver a resposta
>
> $$
> \begin{vmatrix} 1 & 3 \\ 2 & 6 \end{vmatrix} = 1 \cdot 6 - 3 \cdot 2 = 0
> $$
>
> As colunas são paralelas, porque $(3, 6) = 3\,(1, 2)$: tudo cai em **uma reta**.

**3.** Uma matriz tem $\det = -1$. Mudou a área?

> [!resposta] Ver a resposta
>
> A área é multiplicada por $|-1| = 1$: continua igual.
>
> **Não** mudou a área. O sinal de menos avisa que a figura virou do avesso.
