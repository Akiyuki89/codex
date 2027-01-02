> [!definicao]
>
> Na **cifra de Hill**, letras viram números ($A = 0$, $B = 1$, …, $Z = 25$), agrupados em vetores, e

$$
\vec{c} = K\vec{m} \pmod{26}
$$

$K$ é a **chave**. “Mod 26” quer dizer ficar só com o **resto** da divisão por 26.

> [!analogia] O relógio de 26 horas
>
> No relógio comum, 10 horas mais 5 dá 3. O ponteiro **dá a volta**. Aqui o relógio tem 26 marcas, uma por letra. Depois do Z, volta ao A. Toda conta termina em uma letra.

```figura
titulo: O mostrador de 26 letras
plano: -3.4 3.4 -3.2 3.2
altura: igual
eixos: nenhum
controle: n 0 60 30 1
leitura: {n} no relógio de 26 é {n-26*piso(n/26)}
circulo neutro: 0 0 2.4
seta ambar: 0 0 2.1*sen(2*pi*n/26) 2.1*cos(2*pi*n/26)
texto verde: 0 2.8 | A = 0
texto neutro: 2.9 -0.17 | H = 7
texto neutro: 0 -2.8 | N = 13
texto neutro: -2.9 0.17 | U = 20
```

## Cifrar

**“SOL” não divide em pares; usemos “LUAR”, com $K = \begin{pmatrix} 3 & 3 \\ 2 & 5 \end{pmatrix}$.**

### 1. Em números

$L, U, A, R = 11, 20, 0, 17$

### 2. Primeiro par

$K(11, 20) = (93, 122)$, restos $(15, 18)$: **PS**

### 3. Segundo par

$K(0, 17) = (51, 85)$, restos $(25, 7)$: **ZH**

### 4. A mensagem

LUAR vira **PSZH**

---

```conta
O primeiro par, com os restos
3 \cdot 11 + 3 \cdot 20 = 33 + 60 = 93 | linha 1 da chave com o par $(11, 20)$
93 - 3 \cdot 26 = 93 - 78 = 15 | tire quantos 26 couberem: resto 15, a letra **P**
2 \cdot 11 + 5 \cdot 20 = 22 + 100 = 122 | linha 2 da chave
122 - 4 \cdot 26 = 122 - 104 = 18 | resto 18, a letra **S**
```

```conta
O segundo par
3 \cdot 0 + 3 \cdot 17 = 51 | linha 1 com $(0, 17)$
51 - 26 = 25 | a letra **Z**
2 \cdot 0 + 5 \cdot 17 = 85 | linha 2
85 - 3 \cdot 26 = 7 | a letra **H**
```

Note: uma letra sozinha não tem substituta fixa. Ela depende da **vizinha**. Era essa a novidade em 1929, quando Lester Hill a propôs.

## Decifrar

Precisa da inversa, no mundo do resto. $\det K = 9$. Em vez de $\frac{1}{9}$, procure o número que vezes 9 dá resto 1: $9 \cdot 3 = 27$, resto 1. Então “$\frac{1}{9}$” é **3**.

$$
K^{-1} = 3\begin{pmatrix} 5 & -3 \\ -2 & 3 \end{pmatrix}
$$

que, com os restos por 26, fica

$$
K^{-1} = \begin{pmatrix} 15 & 17 \\ 20 & 9 \end{pmatrix}
$$

```conta
De onde vêm esses quatro números
\det K = 3 \cdot 5 - 3 \cdot 2 = 9 | o xis de sempre
3 \cdot 5 = 15 | já está entre 0 e 25
3 \cdot (-3) = -9 \;\to\; -9 + 26 = 17 | número negativo: dê uma volta no relógio
3 \cdot (-2) = -6 \;\to\; -6 + 26 = 20 | outra volta
3 \cdot 3 = 9 | pronto: a matriz $\begin{pmatrix} 15 & 17 \\ 20 & 9 \end{pmatrix}$
```

```conta
Decifrar PS
15 \cdot 15 + 17 \cdot 18 = 225 + 306 = 531 | linha 1 com $(15, 18)$
531 - 20 \cdot 26 = 531 - 520 = 11 | resto 11: **L**
20 \cdot 15 + 9 \cdot 18 = 300 + 162 = 462 | linha 2
462 - 17 \cdot 26 = 462 - 442 = 20 | resto 20: **U**
```

Em resumo:

$K^{-1}(15, 18) = (531, 462)$, restos $(11, 20)$: **LU** ✓.

> [!nao] Determinante diferente de zero não basta
>
> Ele não pode ter fator comum com 26, isto é, não pode ser par nem múltiplo de 13. Com $\det = 4$, nenhum número vezes 4 dá resto 1, e duas mensagens diferentes viram a **mesma**.

## Por que não é segura

A cifra é **linear**, e linear se descobre com poucos exemplos. Se alguém conhece um pedaço da mensagem original e o seu correspondente cifrado, põe os pares nas colunas de $M$ e de $C$ e tem

$$
C = KM \;\Rightarrow\; K = CM^{-1}
$$

Dois pares de letras bastam para uma chave $2 \times 2$. A mesma álgebra que a criou a desmonta.

Veja com a mensagem de cima. Alguém sabe que LU virou PS e que AR virou ZH:

```conta
Achar a chave a partir de dois pares
M = \begin{pmatrix} 11 & 0 \\ 20 & 17 \end{pmatrix} \quad C = \begin{pmatrix} 15 & 25 \\ 18 & 7 \end{pmatrix} | os pares originais e os cifrados, em colunas
\det M = 11 \cdot 17 - 0 = 187 \;\to\; 5 | $187 - 7 \cdot 26 = 5$
21 \cdot 5 = 105 = 4 \cdot 26 + 1 | no relógio, o inverso de 5 é 21
M^{-1} = 21\begin{pmatrix} 17 & 0 \\ -20 & 11 \end{pmatrix} \;\to\; \begin{pmatrix} 19 & 0 \\ 22 & 23 \end{pmatrix} | $357 \to 19$, $-420 \to 22$ e $231 \to 23$
15 \cdot 19 + 25 \cdot 22 = 835 \;\to\; 3 | a casa $(1, 1)$ de $CM^{-1}$: $835 - 832$
K = \begin{pmatrix} 3 & 3 \\ 2 & 5 \end{pmatrix} | as outras casas saem igual: a chave foi descoberta
```

> [!sim] A lição que ficou
>
> As cifras modernas, como a AES, **usam** uma multiplicação de matriz para espalhar cada letra por todas as outras, exatamente a ideia de Hill. E entre uma multiplicação e outra põem uma troca **não linear**. É essa parte que impede o truque acima. É o mesmo papel da dobra em uma [rede neural](/conceitos/rede-neural-em-matrizes).

> [!atencao] Só para aprender
>
> Não proteja nada de verdade com esta cifra. Ela serve para entender matrizes e a aritmética dos restos.

## Treine

**1.** $47$ no relógio de 26.

> [!resposta] Ver a resposta
>
> Um 26 cabe em 47: $47 - 26 =$ **21**, a letra V.

**2.** $\begin{pmatrix} 2 & 1 \\ 0 & 1 \end{pmatrix}$ serve de chave?

> [!resposta] Ver a resposta
>
> $\det = 2 \cdot 1 - 1 \cdot 0 = 2$, que é par.
>
> Todo múltiplo de 2 tem resto par na divisão por 26, e o resto 1 nunca aparece.
>
> **Não** serve.

**3.** Que número vezes 5 dá resto 1 por 26?

> [!resposta] Ver a resposta
>
> Procure um múltiplo de 5 que seja um múltiplo de 26 mais 1: $27, 53, 79, 105$.
>
> O primeiro que divide por 5 é $105 = 5 \cdot 21$.
>
> Resposta: **21**.
