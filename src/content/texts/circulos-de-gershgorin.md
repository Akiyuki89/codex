> [!definicao]
>
> Para cada linha da matriz, desenhe no plano [complexo](/conceitos/numeros-complexos) um disco com **centro** no número da diagonal e **raio** igual à soma dos módulos dos outros números da linha. **Todo autovalor está em pelo menos um dos discos.**

> [!analogia] O cachorro na corda
>
> Cada cachorro está amarrado a uma estaca (a diagonal) com uma corda (o resto da linha). Você não sabe exatamente onde ele está agora. Mas sabe onde ele **não** está. Corda curta, quase certeza.

```figura
titulo: Um círculo por linha
plano: -4.6 12.6 -4.6 4.6
altura: igual
controle: r 0 1 1 0.1
leitura: fora da diagonal multiplicado por {r}
circulo verde: 9 0 2*r
circulo lilas: 4 0 1.5*r
circulo ambar: -2 0 2*r
ponto verde: 9 0
ponto lilas: 4 0
ponto ambar: -2 0
```

A matriz da figura:

$$
\begin{pmatrix} 9 & 1 & -1 \\ 0,5 & 4 & 1 \\ 1 & 1 & -2 \end{pmatrix}
$$

Leve o controle a zero: os círculos viram pontos, e a matriz diagonal mostra os autovalores exatos.

## Passo a passo

### 1. Linha 1

centro $9$, raio $1 + 1 = 2$: de $7$ a $11$

### 2. Linha 2

centro $4$, raio $0,5 + 1 = 1,5$: de $2,5$ a $5,5$

### 3. Linha 3

centro $-2$, raio $2$: de $-4$ a $0$

### 4. Conclua

Os três discos não se tocam: **um autovalor em cada**, e todos reais

---

```conta
Conferir o disco do meio pelo polinômio
\begin{vmatrix} 9-\lambda & 1 & -1 \\ 0,5 & 4-\lambda & 1 \\ 1 & 1 & -2-\lambda \end{vmatrix} | $\det(A - \lambda I)$: zera nos autovalores
6,5 \cdot (-7,75) + 3,25 + 1 = -46,125 | em $\lambda = 2,5$, uma ponta do disco da linha 2, aberto pela linha 1
3,5 \cdot 10,25 + 4,75 - 2 = 38,625 | em $\lambda = 5,5$, a outra ponta
-46,125 < 0 < 38,625 | trocou de sinal: **zerou** no meio do caminho, há um autovalor ali
```

Por que reais? Os complexos vêm [aos pares](/conceitos/autovalores-complexos), um espelho do outro, e estariam no mesmo disco. Só cabe um por disco.

> [!nao] Um disco pode ficar vazio
>
> Se os discos se sobrepõem, a garantia é para o **grupo**: três discos grudados têm três autovalores juntos, talvez todos no mesmo canto.

## Por que é verdade

Seja $\vec{v}$ um autovetor e $v_i$ a maior coordenada, em módulo. A linha $i$ diz

$$
(\lambda - a_{ii})v_i = \sum_{j \neq i} a_{ij}v_j
$$

Cada $|v_j|$ é no máximo $|v_i|$. Divida por $|v_i|$: $|\lambda - a_{ii}| \leq \sum |a_{ij}|$. É o disco.

```conta
As etapas, em uma $3 \times 3$
a_{11}v_1 + a_{12}v_2 + a_{13}v_3 = \lambda v_1 | a linha 1 de $A\vec{v} = \lambda\vec{v}$, com $v_1$ a maior
a_{12}v_2 + a_{13}v_3 = (\lambda - a_{11})v_1 | passe o termo da diagonal
|\lambda - a_{11}||v_1| \leq |a_{12}||v_2| + |a_{13}||v_3| | módulo da soma não passa da soma dos módulos
\leq \left(|a_{12}| + |a_{13}|\right)|v_1| | $|v_2|$ e $|v_3|$ não passam de $|v_1|$
|\lambda - a_{11}| \leq |a_{12}| + |a_{13}| | divida por $|v_1|$, que não é zero: a distância ao centro cabe no **raio**
```

```conta
Ver em $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$
|\lambda - 4| \leq 1 | o disco da linha 1: de 3 a 5
|\lambda - 3| \leq 2 | o da linha 2: de 1 a 5
\lambda = 5: \; |5 - 4| = 1 | o autovalor 5 está na borda do primeiro
\lambda = 2: \; |2 - 3| = 1 \leq 2 | o 2 está no segundo
```

## O melhor uso: garantir inversa

Se em cada linha a diagonal é **maior** que a soma do resto, em módulo, nenhum disco chega ao zero. Então zero não é autovalor, e a matriz **tem inversa**. Chama-se matriz de **diagonal dominante**.

$\begin{pmatrix} 10 & 2 & -3 \\ 1 & 8 & 4 \\ 2 & 2 & -7 \end{pmatrix}$: $5 < 10$, $5 < 8$, $4 < 7$. Tem inversa, sem calcular o determinante. E os [métodos iterativos](/conceitos/metodos-iterativos-para-sistemas) convergem nela.

> [!sim] Tente também pelas colunas
>
> $A$ e $A^T$ têm os mesmos autovalores. Faça os discos pelas colunas e fique com a **interseção** das duas respostas.

## Treine

**1.** Discos de $\begin{pmatrix} 5 & 1 \\ 2 & -3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Linha 1: diagonal $5$, resto $|1| = 1$. Centro $5$, raio 1: de 4 a 6.
>
> Linha 2: diagonal $-3$, resto $|2| = 2$. Centro $-3$, raio 2: de $-5$ a $-1$.

**2.** Ela tem inversa?

> [!resposta] Ver a resposta
>
> Os discos vão de 4 a 6 e de $-5$ a $-1$: nenhum contém o zero.
>
> Zero não é autovalor: **sim**, tem inversa. De fato, $\det = -15 - 2 = -17$.

**3.** Linhas de números positivos que somam 1. Qual o maior autovalor possível?

> [!resposta] Ver a resposta
>
> Se a diagonal é $a$, o resto da linha soma $1 - a$: esse é o raio.
>
> O disco vai, à direita, até $a + (1 - a) = 1$.
>
> $1$: todos os discos vão no máximo até lá. E ele é atingido, em $(1, 1, \dots, 1)$.
