> [!definicao]
>
> Um subespaço $U$ é **invariante** por $A$ quando $A\vec{u}$ continua em $U$ para todo $\vec{u}$ de $U$. As setas podem mudar lá dentro, mas não saem.

> [!analogia] O condomínio fechado
>
> As crianças correm, trocam de lugar, vão da piscina ao parquinho. No fim do dia, continuam **dentro do condomínio**. O autovetor é mais rígido: ele nem sai da própria rua. O subespaço invariante deixa andar, desde que não passe do portão.

```figura
titulo: O giro respeita um eixo e um plano
plano: -3.6 3.8 -2.6 3.4
altura: igual
eixos: nenhum
vista: 30 22
controle: g 0 360 60 10
leitura: giro de {g}° em torno do eixo vertical
superficie3 neutro: u v 0 -2.2 2.2 -2.2 2.2
segmento3 lilas: 0 0 -2 0 0 3
seta3 lilas: 0 0 0 0 0 2
seta3 verde: 0 0 0 1.8 0 0
seta3 ambar: 0 0 0 1.8*cos(g*pi/180) 1.8*sen(g*pi/180) 0
```

O giro no espaço tem dois invariantes: o **eixo**, onde nada se mexe, e o **plano** do chão, onde tudo roda sem sair.

## Exemplos que existem sempre

| Subespaço | Por que é invariante |
| --- | --- |
| $\{\vec{0}\}$ e o espaço todo | óbvio |
| núcleo | vai para o zero, que está nele |
| imagem | $A$ de qualquer coisa está na imagem |
| cada [autoespaço](/conceitos/autoespacos-e-multiplicidade) | só estica |

```conta
As três últimas linhas, em contas
\vec{v} \in N(A): \; A(A\vec{v}) = A\vec{0} = \vec{0} | $A\vec{v}$ continua no núcleo
\vec{w} = A\vec{x}: \; A\vec{w} = A(A\vec{x}) | $A\vec{w}$ é $A$ de alguém: está na imagem
A\vec{v} = \lambda\vec{v}: \; A(\lambda\vec{v}) = \lambda(\lambda\vec{v}) | $A\vec{v}$ continua no mesmo autoespaço
```

E as retas invariantes são exatamente as direções dos [autovetores](/conceitos/autovalores-e-autovetores). Uma reta é $\{t\vec{v}\}$; ficar nela é $A\vec{v} = \lambda\vec{v}$ para algum número $\lambda$.

## Testar

**O plano $x + y + z = 0$ é invariante por $A = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 1 & 2 \\ 1 & 1 & 1 \end{pmatrix}$?** Basta testar uma base: se $A\vec{b}_1$ e $A\vec{b}_2$ ficam no plano, $A(a\vec{b}_1 + b\vec{b}_2) = aA\vec{b}_1 + bA\vec{b}_2$ também fica.

### 1. Base do plano

$(1, -1, 0)$ e $(0, 1, -1)$

### 2. Imagens

$(1, -1, 0)$ e $(1, -1, 0)$

### 3. Estão no plano?

$1 - 1 + 0 = 0$ ✓ nas duas

### 4. Conclua

É **invariante**

---

```conta
As imagens, casa a casa
(2 - 1, \; 0 - 1, \; 1 - 1) = (1, -1, 0) | $A$ em $(1, -1, 0)$
(0 + 1, \; 1 - 2, \; 1 - 1) = (1, -1, 0) | $A$ em $(0, 1, -1)$
1 - 1 + 0 = 0 | a imagem cumpre a equação do plano, nas duas
```

> [!sim] O atalho das colunas
>
> Todas as colunas dessa matriz somam 3. Então a soma das coordenadas é sempre multiplicada por 3. Quem somava zero continua somando zero.

```conta
O atalho, com letras
(2x + y) + (y + 2z) + (x + y + z) | some as três saídas
= 3x + 3y + 3z | junte letra por letra: cada coluna soma 3
= 3(x + y + z) = 3 \cdot 0 = 0 | se a entrada soma zero, a saída também
```

## Para que serve: partir em blocos

Suponha que $U$ e $W$ são invariantes e juntos dão o espaço todo ([soma direta](/conceitos/soma-e-intersecao-de-subespacos)). Use uma base feita de uma base de cada um. A matriz fica

$$
\begin{pmatrix} B & 0 \\ 0 & C \end{pmatrix}
$$

Um problema grande virou **dois pequenos** que não conversam. No giro da figura: um bloco $2 \times 2$ que gira e um $1 \times 1$ que vale 1.

```conta
De onde vêm os zeros
A\vec{u}_1 = b_{11}\vec{u}_1 + b_{21}\vec{u}_2 | $\vec{u}_1$ e $\vec{u}_2$ são a base de $U$: a imagem só usa os dois
(b_{11}, \; b_{21}, \; 0) | as coordenadas: **zero** na direção de $W$
A\vec{w} = c\,\vec{w} | $W$ é uma reta de base $\vec{w}$: a imagem só usa ele
(0, \; 0, \; c) | as coordenadas: zero nas direções de $U$
```

```conta
No exemplo de cima
A(1, 2, 1) = (4, 4, 4) | um vetor fora do plano: a soma triplicou, de 4 para 12
(1, -1, 0) \;\to\; (1, -1, 0) | o primeiro da base do plano fica
(0, 1, -1) \;\to\; (1, -1, 0) | o segundo vai para o primeiro
B = \begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix} | o bloco do plano: as colunas são $(1, 0)$ e $(1, 0)$, e os autovalores, 1 e 0
\lambda = 3 | o terceiro: o traço é 4, e $4 - 1 - 0 = 3$
```

Se só $U$ é invariante, sem par, sobra um bloco no canto: $\begin{pmatrix} B & * \\ 0 & C \end{pmatrix}$. Ainda ajuda: os autovalores são os de $B$ mais os de $C$.

> [!nao] O complemento pode não ser
>
> No [cisalhamento](/conceitos/cisalhamento) $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$, o eixo $x$ é invariante, e **nenhuma** outra reta é. Não há par, e a matriz não se parte. É o caso das [defeituosas](/conceitos/forma-de-jordan).

A conta: $(x, y) \to (x + y, \; y)$. Para ser múltiplo com $y \neq 0$, a segunda casa obriga o fator 1, e a primeira pede $x + y = x$, ou seja, $y = 0$.

## A história toda em uma frase

Diagonalizar é partir o espaço em **retas** invariantes. Quando não dá, parte-se em pedaços um pouco maiores. Toda a teoria dos autovalores é a busca dos menores pedaços invariantes.

## Treine

**1.** O eixo $y$ é invariante por $\begin{pmatrix} 3 & 0 \\ 5 & 2 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> $(0, 1) \to (3 \cdot 0 + 0 \cdot 1, \; 5 \cdot 0 + 2 \cdot 1) = (0, 2)$.
>
> Continua no eixo $y$: **sim**.

**2.** E o eixo $x$?

> [!resposta] Ver a resposta
>
> $(1, 0) \to (3, 5)$, a primeira coluna.
>
> A segunda casa não é zero: saiu do eixo. **Não**.

**3.** Que retas são invariantes por um giro de 45° no plano?

> [!resposta] Ver a resposta
>
> Toda seta anda 45°, e nenhuma volta para a própria reta: para isso o giro teria de ser de 0° ou 180°.
>
> **Nenhuma**. De fato, $\lambda^2 - \sqrt{2}\lambda + 1 = 0$ tem discriminante $2 - 4 = -2$: sem autovalor real.
