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
> $8$: multiplica por oito.

**2.** Colunas $(1, 2)$ e $(3, 6)$.

> [!resposta] Ver a resposta
>
> $6 - 6 = 0$: são paralelas, tudo cai em uma reta.

**3.** Uma matriz tem $\det = -1$. Mudou a área?

> [!resposta] Ver a resposta
>
> **Não**, só virou a figura do avesso.
