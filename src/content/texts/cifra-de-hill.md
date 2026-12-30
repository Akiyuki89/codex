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
> $21$.

**2.** $\begin{pmatrix} 2 & 1 \\ 0 & 1 \end{pmatrix}$ serve de chave?

> [!resposta] Ver a resposta
>
> $\det = 2$, par: **não**.

**3.** Que número vezes 5 dá resto 1 por 26?

> [!resposta] Ver a resposta
>
> $21$: $105 = 4 \cdot 26 + 1$.
