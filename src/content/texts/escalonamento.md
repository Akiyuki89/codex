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

---

Agora a mesma coisa com a matriz inteira em cada passo. Confira cada número:

```conta
Do sistema até a escada
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 2 & -1 & 1 & 3 \\ 1 & 2 & -1 & 2 \end{array}\right) | cada equação em uma linha; o pivô é o 1 do canto
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & -3 & -1 & -9 \\ 1 & 2 & -1 & 2 \end{array}\right) | $L_2 \to L_2 - 2L_1$: $2 - 2$, $-1 - 2$, $1 - 2$ e $3 - 12$
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & -3 & -1 & -9 \\ 0 & 1 & -2 & -4 \end{array}\right) | $L_3 \to L_3 - L_1$: $1 - 1$, $2 - 1$, $-1 - 1$ e $2 - 6$
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & 1 & -2 & -4 \\ 0 & -3 & -1 & -9 \end{array}\right) | $L_2 \leftrightarrow L_3$: o pivô vira 1, e não há frações
\left(\begin{array}{rrr|r} 1 & 1 & 1 & 6 \\ 0 & 1 & -2 & -4 \\ 0 & 0 & -7 & -21 \end{array}\right) | $L_3 \to L_3 + 3L_2$: $-3 + 3$, $-1 - 6$ e $-9 - 12$
```

## Descer a escada ao contrário

De baixo para cima, cada linha tem **uma letra nova**:

```conta
Subir degrau por degrau
-7z = -21 | a última linha só tem $z$
z = 3 | divida por $-7$: menos com menos dá mais
y - 2 \cdot 3 = -4 | linha 2, já com $z = 3$
y = -4 + 6 = 2 | o 6 passa somando
x + 2 + 3 = 6 | linha 1, com $y = 2$ e $z = 3$
x = 6 - 5 = 1 | o 5 passa subtraindo: a solução é $(1, 2, 3)$
```

Chama-se **substituição para trás**. Teste nas originais: $1 + 2 + 3 = 6$, $2 - 2 + 3 = 3$ e $1 + 4 - 3 = 2$. Certo.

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

```conta
Zerar o 3 sem frações
\begin{pmatrix} 2 & 5 \\ 3 & 4 \end{pmatrix} | pivô 2, e queremos zerar o 3
L_2 - \frac{3}{2}L_1 | o caminho direto teria a fração $\frac{3}{2}$
2L_2 = (6, 8) \quad 3L_1 = (6, 15) | multiplique cruzado: as duas linhas passam a começar por 6
\begin{pmatrix} 2 & 5 \\ 0 & -7 \end{pmatrix} | $L_2 \to 2L_2 - 3L_1$: $6 - 6$ e $8 - 15$
```

## O que a última linha conta

| Última linha | O sistema |
| --- | --- |
| $0\;0\;5 \mid 10$ | uma solução |
| $0\;0\;0 \mid 0$ | sobra liberdade: infinitas |
| $0\;0\;0 \mid 4$ | $0 = 4$: nenhuma |

O final aparece **sozinho**, sem perguntar antes. É outra vantagem do método.

## Quanto custa

Para $n$ equações com $n$ letras, são cerca de $\frac{2}{3}n^3$ contas. Com 3, uma folha de papel. Com 1.000, uns 670 milhões, e um computador faz em um piscar. Com 1 milhão, vira um problema sério, e se usam [métodos iterativos](/conceitos/metodos-iterativos-para-sistemas).

```conta
De onde vem o $\frac{2}{3}n^3$
2n \text{ contas por linha} | em cada um dos $n$ números: uma multiplicação e uma subtração
2n \cdot n = 2n^2 | limpar a primeira coluna mexe em cerca de $n$ linhas
2(n-1)^2, \; 2(n-2)^2, \; \ldots | depois o problema encolhe: uma linha e uma coluna a menos
2\left(n^2 + (n-1)^2 + \cdots + 1^2\right) | some as etapas: uma soma de quadrados
\approx 2 \cdot \frac{n^3}{3} = \frac{2}{3}n^3 | para $n$ grande, a soma dos quadrados fica perto de $\frac{n^3}{3}$
\frac{2}{3} \cdot 1.000^3 \approx 667.000.000 | o caso de 1.000 equações
```

> [!atencao] O pivô pequeno
>
> Computadores arredondam. Dividir por um pivô minúsculo, como $0,0001$, amplia o erro mil vezes. Por isso o programa sempre troca as linhas para pôr o **maior** número da coluna no lugar do pivô, mesmo sem precisar.

## Treine

**1.** Resolva $x + 2y = 5$ e $3x + 4y = 11$.

> [!resposta] Ver a resposta
>
> $L_2 \to L_2 - 3L_1$:
>
> $$
> \left(\begin{array}{rr|r} 1 & 2 & 5 \\ 3 & 4 & 11 \end{array}\right) \to \left(\begin{array}{rr|r} 1 & 2 & 5 \\ 0 & -2 & -4 \end{array}\right)
> $$
>
> A linha 2 diz $-2y = -4$, então $y = 2$.
>
> A linha 1 diz $x + 2 \cdot 2 = 5$, então $x = 1$.
>
> Confira: $3 \cdot 1 + 4 \cdot 2 = 11$.

**2.** $x + y + z = 2$, $y - z = 1$, $2z = 2$.

> [!resposta] Ver a resposta
>
> Já é escada. Comece por baixo: $2z = 2$ dá $z = 1$.
>
> Depois $y - 1 = 1$, então $y = 2$.
>
> Por fim $x + 2 + 1 = 2$, então $x = -1$.
>
> Solução: **$(-1, 2, 1)$**.

**3.** Escalone $x - y = 1$ e $2x - 2y = 5$. O que acontece?

> [!resposta] Ver a resposta
>
> $L_2 \to L_2 - 2L_1$, conta por conta: $2 - 2 = 0$, $-2 - 2 \cdot (-1) = 0$ e $5 - 2 \cdot 1 = 3$.
>
> A linha nova diz $0x + 0y = 3$, ou seja, $0 = 3$.
>
> Impossível: **não há** solução. São duas retas paralelas.
