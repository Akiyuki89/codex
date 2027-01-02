> [!definicao]
>
> O **conjunto das partes** de $A$, escrito $\mathcal{P}(A)$, é o conjunto de **todos os subconjuntos** de $A$. Se $A$ tem $n$ elementos, $\mathcal{P}(A)$ tem $2^n$.

> [!analogia] A pizza que você monta
>
> Três coberturas: queijo, milho e azeitona. Quais pizzas dá para pedir? Sem nada; só queijo; só milho; só azeitona; os pares; e a completa. São 8. Cada cobertura faz uma pergunta: “vai ou não vai?”. Três perguntas de sim ou não: $2 \cdot 2 \cdot 2$.

```figura
titulo: As 8 partes de {a, b, c}
plano: 0 10 0 7.4
altura: 300
eixos: nenhum
segmento neutro: 4.46 1.1 2.14 2.4
segmento neutro: 5 1.42 5 2.08
segmento neutro: 5.54 1.1 7.86 2.4
segmento neutro: 1.6 3.32 1.6 4.08
segmento neutro: 4.47 3.01 2.13 4.39
segmento neutro: 2.13 3.01 4.47 4.39
segmento neutro: 7.87 3.01 5.53 4.39
segmento neutro: 5.53 3.01 7.87 4.39
segmento neutro: 8.4 3.32 8.4 4.08
segmento neutro: 2.14 5 4.46 6.3
segmento neutro: 5 5.32 5 5.98
segmento neutro: 7.86 5 5.54 6.3
disco ambar: 5 0.8 0.62 | ∅
disco verde: 1.6 2.7 0.62 | a
disco verde: 5 2.7 0.62 | b
disco verde: 8.4 2.7 0.62 | c
disco lilas: 1.6 4.7 0.62 | ab
disco lilas: 5 4.7 0.62 | ac
disco lilas: 8.4 4.7 0.62 | bc
disco ambar: 5 6.6 0.62 | abc
```

Cada linha para cima acrescenta **um** elemento.

## Contar

| Tamanho | Quantas partes de $\{a, b, c\}$ |
| --- | --- |
| 0 | 1 (o vazio) |
| 1 | 3 |
| 2 | 3 |
| 3 | 1 (ele todo) |

Uma linha do [triângulo de Pascal](/conceitos/triangulo-de-pascal). Soma: $8 = 2^3$.

$$
|\mathcal{P}(A)| = 2^{|A|}
$$

```conta
Por que a cada elemento o número dobra
\mathcal{P}(\varnothing) = \{\varnothing\} | sem elementos: **uma** parte, e $2^0 = 1$
\mathcal{P}(\{a\}) = \{\varnothing, \{a\}\} | as partes velhas, e as mesmas com o $a$: 2
\varnothing,\; \{a\},\; \verde{\{b\}},\; \verde{\{a, b\}} | entra o $b$: as 2 velhas, e as mesmas 2 **com** o $b$
\text{velhas} + \text{velhas com o novo} = 2 \times \text{velhas} | cada elemento novo copia a lista e dobra o total
2 \cdot 2 \cdots 2 = 2^n | uma dobra para cada elemento
```

## Os dois que todo mundo esquece

- O **vazio** $\varnothing$ é parte de qualquer conjunto.
- O **próprio** $A$ é parte de $A$.

> [!atencao] Elemento ou subconjunto?
>
> Com $A = \{1, 2\}$: $1 \in A$, mas $\{1\} \subseteq A$. E $\{1\} \in \mathcal{P}(A)$. As chaves mudam tudo: 1 é a laranja, $\{1\}$ é um saco com uma laranja.

## Partes viram zeros e uns

Ponha os elementos em fila e escreva 1 para “entra”, 0 para “fica fora”:

$$
\{a, c\} \;\leftrightarrow\; 101
$$

As oito partes de $\{a, b, c\}$, na ordem dos números de 0 a 7:

$$
\begin{array}{cc|cc} 000 & \varnothing & 100 & \{a\} \\ 001 & \{c\} & 101 & \{a, c\} \\ 010 & \{b\} & 110 & \{a, b\} \\ 011 & \{b, c\} & 111 & \{a, b, c\} \end{array}
$$

Cada parte é um número binário de $n$ casas, e cada número é uma parte. É por isso que são $2^n$, e é assim que o computador guarda permissões e opções marcadas.

## Partes das partes

$\mathcal{P}(\varnothing) = \{\varnothing\}$, com **1** elemento. $\mathcal{P}(\{\varnothing\}) = \{\varnothing, \{\varnothing\}\}$, com 2. Depois 4, 16, 65.536… Do nada absoluto se fabricam conjuntos enormes.

## Treine

**1.** Liste $\mathcal{P}(\{x, y\})$.

> [!resposta] Ver a resposta
>
> São $2^2 = 4$ partes. De tamanho 0: $\varnothing$. De tamanho 1: $\{x\}$ e $\{y\}$. De tamanho 2: $\{x, y\}$.
>
> $1 + 2 + 1 = 4$ ✓

**2.** Um aplicativo tem 10 opções de liga e desliga. Quantas configurações?

> [!resposta] Ver a resposta
>
> Cada opção tem 2 estados, e são 10: $2 \cdot 2 \cdots 2 = 2^{10} =$ **$1.024$**.

**3.** $|\mathcal{P}(A)| = 64$. Quantos elementos tem $A$?

> [!resposta] Ver a resposta
>
> $2^n = 64$. Dobre a partir do 1: $2, 4, 8, 16, 32, 64$.
>
> Foram 6 dobras: **$6$** elementos.
