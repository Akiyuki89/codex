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
> Centro $5$, raio 1; centro $-3$, raio 2.

**2.** Ela tem inversa?

> [!resposta] Ver a resposta
>
> **Sim**: nenhum contém o zero.

**3.** Linhas de números positivos que somam 1. Qual o maior autovalor possível?

> [!resposta] Ver a resposta
>
> $1$: todos os discos vão no máximo até lá.
