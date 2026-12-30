> [!definicao]
>
> **Escalonar** é usar [operações elementares](/conceitos/operacoes-elementares) para criar **zeros embaixo** de cada pivô, até a matriz ter a forma de uma **escada**. Também se chama **eliminação de Gauss**.

> [!analogia] Esvaziar o armário de cima para baixo
>
> Você tira tudo da primeira prateleira e não mexe mais nela. Depois a segunda. Depois a terceira. Cada etapa deixa um problema **menor** que o anterior, do mesmo tipo. No fim resta uma caixa só, e abri-la é fácil. Aí você volta, guardando de baixo para cima.

```figura
titulo: A escada aparece
plano: 0 8 -0.4 4.4
altura: igual
eixos: nenhum
passo: Tudo cheio: três equações, três letras em cada uma.
retangulo neutro: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo neutro: 3.5 3 1 1 | 1
retangulo lilas: 5 3 1 1 | 6
retangulo neutro: 1.5 2 1 1 | 2
retangulo neutro: 2.5 2 1 1 | −1
retangulo neutro: 3.5 2 1 1 | 1
retangulo lilas: 5 2 1 1 | 3
retangulo neutro: 1.5 1 1 1 | 1
retangulo neutro: 2.5 1 1 1 | 2
retangulo neutro: 3.5 1 1 1 | −1
retangulo lilas: 5 1 1 1 | 2
passo: Coluna 1: zeros embaixo do primeiro pivô.
retangulo ambar: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo neutro: 3.5 3 1 1 | 1
retangulo lilas: 5 3 1 1 | 6
retangulo verde: 1.5 2 1 1 | 0
retangulo neutro: 2.5 2 1 1 | −3
retangulo neutro: 3.5 2 1 1 | −1
retangulo lilas: 5 2 1 1 | −9
retangulo verde: 1.5 1 1 1 | 0
retangulo neutro: 2.5 1 1 1 | 1
retangulo neutro: 3.5 1 1 1 | −2
retangulo lilas: 5 1 1 1 | −4
passo: Troque as linhas 2 e 3: um pivô 1 dá menos trabalho.
retangulo ambar: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo neutro: 3.5 3 1 1 | 1
retangulo lilas: 5 3 1 1 | 6
retangulo verde: 1.5 2 1 1 | 0
retangulo ambar: 2.5 2 1 1 | 1
retangulo neutro: 3.5 2 1 1 | −2
retangulo lilas: 5 2 1 1 | −4
retangulo verde: 1.5 1 1 1 | 0
retangulo neutro: 2.5 1 1 1 | −3
retangulo neutro: 3.5 1 1 1 | −1
retangulo lilas: 5 1 1 1 | −9
passo: Coluna 2: zero embaixo do segundo pivô. É a escada.
retangulo ambar: 1.5 3 1 1 | 1
retangulo neutro: 2.5 3 1 1 | 1
retangulo neutro: 3.5 3 1 1 | 1
retangulo lilas: 5 3 1 1 | 6
retangulo verde: 1.5 2 1 1 | 0
retangulo ambar: 2.5 2 1 1 | 1
retangulo neutro: 3.5 2 1 1 | −2
retangulo lilas: 5 2 1 1 | −4
retangulo verde: 1.5 1 1 1 | 0
retangulo verde: 2.5 1 1 1 | 0
retangulo ambar: 3.5 1 1 1 | −7
retangulo lilas: 5 1 1 1 | −21
```

## As jogadas da figura

O sistema é $x + y + z = 6$, $2x - y + z = 3$, $x + 2y - z = 2$.

### 1. Limpe a coluna 1

$L_2 - 2L_1$ e $L_3 - L_1$

### 2. Troque

$L_2 \leftrightarrow L_3$

### 3. Limpe a coluna 2

$L_3 + 3L_2$

### 4. Escada pronta

$-7z = -21$

## Descer a escada ao contrário

De baixo para cima, cada linha tem **uma letra nova**:

- $-7z = -21$, então $z = 3$;
- $y - 2z = -4$, então $y = 2$;
- $x + y + z = 6$, então $x = 1$.

Chama-se **substituição para trás**. Teste nas originais: $2 - 2 + 3 = 3$ e $1 + 4 - 3 = 2$. Certo.

> [!nao] Não estrague os zeros prontos
>
> Para limpar a coluna 2, use a linha **2**, e não a 1. A linha 1 tem número na primeira coluna, e somá-la traria de volta o que você já tinha zerado.

## Quando está escalonada

1. Linhas só de zeros ficam **embaixo**.
2. O primeiro número não nulo de cada linha, o **pivô**, está mais à **direita** que o da linha de cima.

Degraus largos podem acontecer: $\begin{pmatrix} 1 & 2 & 5 \\ 0 & 0 & 3 \end{pmatrix}$ está escalonada. O segundo pivô pulou uma coluna, e isso avisa que há uma letra [livre](/conceitos/forma-escalonada-reduzida).

> [!sim] Para fugir das frações
>
> Prefira pivô 1, trocando linhas ou somando duas. Se não houver, multiplique antes: para zerar o 3 com um pivô 2, faça $2L_2 - 3L_1$.

## O que a última linha conta

| Última linha | O sistema |
| --- | --- |
| $0\;0\;5 \mid 10$ | uma solução |
| $0\;0\;0 \mid 0$ | sobra liberdade: infinitas |
| $0\;0\;0 \mid 4$ | $0 = 4$: nenhuma |

O final aparece **sozinho**, sem perguntar antes. É outra vantagem do método.

## Quanto custa

Para $n$ equações com $n$ letras, são cerca de $\frac{2}{3}n^3$ contas. Com 3, uma folha de papel. Com 1.000, uns 670 milhões, e um computador faz em um piscar. Com 1 milhão, vira um problema sério, e se usam [métodos iterativos](/conceitos/metodos-iterativos-para-sistemas).

> [!atencao] O pivô pequeno
>
> Computadores arredondam. Dividir por um pivô minúsculo, como $0,0001$, amplia o erro mil vezes. Por isso o programa sempre troca as linhas para pôr o **maior** número da coluna no lugar do pivô, mesmo sem precisar.

## Treine

**1.** Resolva $x + 2y = 5$ e $3x + 4y = 11$.

> [!resposta] Ver a resposta
>
> $L_2 - 3L_1$: $-2y = -4$. $y = 2$ e $x = 1$.

**2.** $x + y + z = 2$, $y - z = 1$, $2z = 2$.

> [!resposta] Ver a resposta
>
> Já é escada: $z = 1$, $y = 2$, $x = -1$.

**3.** Escalone $x - y = 1$ e $2x - 2y = 5$. O que acontece?

> [!resposta] Ver a resposta
>
> $L_2 - 2L_1$: $0 = 3$. **Não há** solução.
