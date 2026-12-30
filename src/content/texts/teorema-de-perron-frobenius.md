> [!definicao]
>
> **Teorema de Perron.** Se todos os números de $A$ são **positivos**, então:

1. há um autovalor $r > 0$ **maior que todos os outros em módulo**;
2. o autovetor dele pode ser escolhido com **todas** as coordenadas positivas;
3. nenhum outro autovalor tem autovetor todo positivo.

> [!analogia] O campeonato em que todos jogam contra todos
>
> Cada time ganha pontos ao vencer, e vale mais vencer times **bons**. Mas quem são os bons? Os que venceram bons. Parece andar em círculos. O teorema diz que há **uma** resposta consistente, e só uma, com nota positiva para cada time.

```figura
titulo: As setas positivas vão se fechando em uma só
plano: -0.6 5.4 -0.6 4.6
altura: igual
controle: k 0 5 0 1
leitura: depois de {k} passos, o leque inteiro aponta para o autovetor
segmento ambar: 0 0 5.4 5.4
seta verde: 0 0 4*(3^k+1)/raiz((3^k+1)^2+(3^k-1)^2) 4*(3^k-1)/raiz((3^k+1)^2+(3^k-1)^2)
seta lilas: 0 0 4*(3^k-1)/raiz((3^k+1)^2+(3^k-1)^2) 4*(3^k+1)/raiz((3^k+1)^2+(3^k-1)^2)
```

A matriz é $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$. As setas dos eixos abrem um leque de 90°. A cada passo, ele cai **dentro** do anterior. Um leque que sempre se fecha acaba em uma linha.

## Conferir

**$A = \begin{pmatrix} 1 & 2 \\ 3 & 2 \end{pmatrix}$.**

### 1. Autovalores

$4$ e $-1$: o líder é $4$ ✓

### 2. Autovetor de 4

$(2, 3)$: todo positivo ✓

### 3. Autovetor de −1

$(1, -1)$: sinais misturados ✓

## Um chute rápido para o líder

$$
\text{menor soma de linha} \leq r \leq \text{maior soma de linha}
$$

No exemplo, as linhas somam 3 e 5, e $r = 4$. O mesmo vale com as colunas: 4 e 4, e então $r = 4$ **exato**.

## E se houver zeros?

Frobenius estendeu: zeros são permitidos, desde que se consiga ir de qualquer índice a qualquer outro seguindo casas não nulas. A matriz se diz **irredutível**: a cidade não tem bairros ilhados.

> [!nao] Zeros demais tiram a exclusividade
>
> $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ é irredutível, e tem autovalores $1$ e $-1$: **empate** em módulo. O líder existe, mas o [método da potência](/conceitos/metodo-da-potencia) fica pulando. Se alguma potência de $A$ é toda positiva, o empate não acontece.

## Onde ele garante a resposta

| Problema | O autovetor positivo é |
| --- | --- |
| [Markov](/conceitos/cadeias-de-markov) | a fração de tempo em cada estado |
| [PageRank](/conceitos/pagerank-como-autovetor) | a importância de cada página |
| [população](/conceitos/sistemas-dinamicos-discretos) | a proporção entre idades |
| [economia](/conceitos/modelo-de-leontief) | os preços em equilíbrio |

Em todos, uma resposta **negativa** não faria sentido. O teorema garante que ela não aparece, e que não há duas respostas em disputa.

> [!sim] Comparar aos pares
>
> Quer pesar critérios para uma compra? Diga “preço é 3 vezes mais importante que cor”, “cor é 2 vezes mais que marca”, e monte a tabela, toda positiva. O autovetor líder dá os pesos. É um método de decisão usado por empresas, chamado AHP.

## Treine

**1.** Autovetores de uma matriz positiva: $(1, -1, 0)$, $(1, 2, 1)$, $(1, 0, -1)$. Qual é o do líder?

> [!resposta] Ver a resposta
>
> $(1, 2, 1)$.

**2.** Linhas somam 10, 12 e 11. Onde está $r$?

> [!resposta] Ver a resposta
>
> Entre 10 e 12.

**3.** Todas as linhas somam 7. Líder e autovetor?

> [!resposta] Ver a resposta
>
> $7$, com $(1, 1, \dots, 1)$.
