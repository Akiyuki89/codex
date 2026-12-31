> [!definicao]
>
> Em uma **árvore binária**, cada vértice tem no máximo **dois filhos**, chamados de **esquerdo** e **direito**. O lado importa: ter só o esquerdo é diferente de ter só o direito.

> [!analogia] O jogo das vinte perguntas
>
> Cada pergunta de sim ou não abre dois ramos. Com 1 pergunta, você separa 2 coisas. Com 2, quatro. Com 20, mais de **um milhão**. É por isso que o jogo parece mágica: a árvore é baixinha e larguíssima.

```figura
titulo: Cada nível dobra
plano: -0.25 8.25 -0.35 5.95
altura: igual
eixos: nenhum
segmento neutro: 3.69 4.95 2.31 3.85
segmento neutro: 4.31 4.95 5.69 3.85
segmento neutro: 1.79 3.26 1.21 2.34
segmento neutro: 2.21 3.26 2.79 2.34
segmento neutro: 5.79 3.26 5.21 2.34
segmento neutro: 6.21 3.26 6.79 2.34
segmento neutro: 0.88 1.62 0.57 0.61
segmento neutro: 1.12 1.62 1.43 0.61
segmento neutro: 2.88 1.62 2.57 0.61
segmento neutro: 3.12 1.62 3.43 0.61
segmento neutro: 4.88 1.62 4.57 0.61
segmento neutro: 5.12 1.62 5.43 0.61
segmento neutro: 6.88 1.62 6.57 0.61
segmento neutro: 7.12 1.62 7.43 0.61
disco ambar: 4 5.2 0.4 | 1
disco verde: 2 3.6 0.4 | 2
disco verde: 6 3.6 0.4 | 3
disco lilas: 1 2 0.4 | 4
disco lilas: 3 2 0.4 | 5
disco lilas: 5 2 0.4 | 6
disco lilas: 7 2 0.4 | 7
disco neutro: 0.5 0.4 0.22
disco neutro: 1.5 0.4 0.22
disco neutro: 2.5 0.4 0.22
disco neutro: 3.5 0.4 0.22
disco neutro: 4.5 0.4 0.22
disco neutro: 5.5 0.4 0.22
disco neutro: 6.5 0.4 0.22
disco neutro: 7.5 0.4 0.22
```

Um, dois, quatro, oito. Altura 3 e 15 vértices.

## Quanto cabe

No nível $k$ cabem no máximo $2^k$. Somando os níveis de 0 a $h$:

$$
n \le 1 + 2 + 4 + \cdots + 2^h = 2^{h+1} - 1
$$

Virando a conta: a altura é **ao menos** $\log_2(n + 1) - 1$. Um milhão de vértices podem caber em altura **19**.

> [!atencao] Podem, mas nem sempre cabem
>
> Se cada um tem um filho só, a árvore é uma **fila**, e um milhão de vértices dão altura 999.999. A vantagem só existe se ela estiver **equilibrada**.

## Folhas e internos

Na binária **cheia** (cada interno tem exatamente dois filhos), com $i$ internos:

$$
\text{folhas} = i + 1
$$

É o mata-mata: cada jogo é um interno, cada time é uma folha. 32 times, 31 jogos.

**Prova.** São $2i + 1$ vértices ao todo. Tire os $i$ internos: sobram $i + 1$. $\blacksquare$

## Numerar por andares

Dê números de cima para baixo, da esquerda para a direita, como na figura. Os filhos de $k$ são $2k$ e $2k + 1$, e o pai é $\lfloor k/2 \rfloor$. Não é preciso guardar as linhas: a **conta** acha os parentes. É assim que se guarda um *heap*.

## Quantas formas existem?

| Vértices | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Formas | 1 | 2 | 5 | 14 | 42 |

São os [números de Catalan](/conceitos/numeros-de-catalan). A raiz gasta um vértice; os outros se dividem entre a esquerda e a direita de todos os jeitos.

> [!sim] Para procurar
>
> Ponha os menores à esquerda e os maiores à direita de cada vértice, e você tem uma [árvore binária de busca](/conceitos/arvores-binarias-de-busca): cada comparação descarta um lado.

## Treine

**1.** Quantos vértices cabem em altura 5?

> [!resposta] Ver a resposta
>
> $2^6 - 1 = 63$

**2.** Uma binária cheia tem 20 folhas. Quantos internos?

> [!resposta] Ver a resposta
>
> **19**

**3.** Na numeração por andares, quem é o pai do 13? E os filhos?

> [!resposta] Ver a resposta
>
> Pai **6**; filhos **26 e 27**.
