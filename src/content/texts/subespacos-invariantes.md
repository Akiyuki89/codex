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

E as retas invariantes são exatamente as direções dos [autovetores](/conceitos/autovalores-e-autovetores).

## Testar

**O plano $x + y + z = 0$ é invariante por $A = \begin{pmatrix} 2 & 1 & 0 \\ 0 & 1 & 2 \\ 1 & 1 & 1 \end{pmatrix}$?** Basta testar uma base.

### 1. Base do plano

$(1, -1, 0)$ e $(0, 1, -1)$

### 2. Imagens

$(1, -1, 0)$ e $(1, -1, 0)$

### 3. Estão no plano?

$1 - 1 + 0 = 0$ ✓ nas duas

### 4. Conclua

É **invariante**

> [!sim] O atalho das colunas
>
> Todas as colunas dessa matriz somam 3. Então a soma das coordenadas é sempre multiplicada por 3. Quem somava zero continua somando zero.

## Para que serve: partir em blocos

Suponha que $U$ e $W$ são invariantes e juntos dão o espaço todo ([soma direta](/conceitos/soma-e-intersecao-de-subespacos)). Use uma base feita de uma base de cada um. A matriz fica

$$
\begin{pmatrix} B & 0 \\ 0 & C \end{pmatrix}
$$

Um problema grande virou **dois pequenos** que não conversam. No giro da figura: um bloco $2 \times 2$ que gira e um $1 \times 1$ que vale 1.

Se só $U$ é invariante, sem par, sobra um bloco no canto: $\begin{pmatrix} B & * \\ 0 & C \end{pmatrix}$. Ainda ajuda: os autovalores são os de $B$ mais os de $C$.

> [!nao] O complemento pode não ser
>
> No [cisalhamento](/conceitos/cisalhamento) $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$, o eixo $x$ é invariante, e **nenhuma** outra reta é. Não há par, e a matriz não se parte. É o caso das [defeituosas](/conceitos/forma-de-jordan).

## A história toda em uma frase

Diagonalizar é partir o espaço em **retas** invariantes. Quando não dá, parte-se em pedaços um pouco maiores. Toda a teoria dos autovalores é a busca dos menores pedaços invariantes.

## Treine

**1.** O eixo $y$ é invariante por $\begin{pmatrix} 3 & 0 \\ 5 & 2 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> $(0, 1) \to (0, 2)$: **sim**.

**2.** E o eixo $x$?

> [!resposta] Ver a resposta
>
> $(1, 0) \to (3, 5)$: **não**.

**3.** Que retas são invariantes por um giro de 45° no plano?

> [!resposta] Ver a resposta
>
> **Nenhuma**.
