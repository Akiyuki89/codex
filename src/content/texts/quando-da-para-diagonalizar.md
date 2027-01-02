> [!definicao]
>
> Uma matriz $A$ de tamanho $n$ é **diagonalizável** quando existe uma base feita só de [autovetores](/conceitos/autovalores-e-autovetores). Nessa base, a matriz fica **diagonal**:

$$
A = PDP^{-1}
$$

```conta
Por que é preciso uma base de autovetores
AP = PD | o mesmo que $A = PDP^{-1}$, quando $P$ tem inversa
A\vec{p}_1 = d_1\vec{p}_1 \quad A\vec{p}_2 = d_2\vec{p}_2 | compare coluna por coluna
\vec{p}_1, \; \vec{p}_2 | então as colunas de $P$ **são** autovetores
\det P \neq 0 | e $P$ só tem inversa se eles forem independentes: uma base
```

> [!analogia] Desembaraçar o fone
>
> O fio está todo enrolado e puxar uma ponta mexe em tudo. Desembaraçado, cada fio corre sozinho. Diagonalizar é achar o ângulo em que a transformação deixa de embaraçar: cada direção só estica, sem se importar com as outras. Alguns nós, porém, não desfazem.

```figura
titulo: Na grade certa, só estica
plano: -4.4 4.4 -3.6 3.6
altura: igual
passo: Uma grade nas direções dos autovetores, e um losango nela.
segmento neutro: -4 -4 4 4
segmento neutro: -4 4 4 -4
poligono verde: 0 0 1 1 2 0 1 -1
passo: A matriz estica 3 vezes em uma direção e 1 vez na outra. Não entorta.
segmento neutro: -4 -4 4 4
segmento neutro: -4 4 4 -4
poligono verde: 0 0 1 1 2 0 1 -1
poligono ambar: 0 0 3 3 4 2 1 -1
passo: O mesmo com um quadrado dos eixos: aí sim, entorta.
segmento neutro: -4 -4 4 4
segmento neutro: -4 4 4 -4
poligono verde: 0 0 1 0 1 1 0 1
poligono ambar: 0 0 2 1 3 3 1 2
```

## O teste, em ordem

### 1. Autovalores todos diferentes?

**Sim**: diagonalizável, acabou

### 2. É simétrica?

**Sim**: diagonalizável, e com [ângulos retos](/conceitos/teorema-espectral)

### 3. Há repetidos?

Para cada um, conte: $n - \text{posto}(A - \lambda I)$

### 4. Bateu com a repetição?

Em todos: diagonalizável. Faltou em um: não

---

Em palavras: a [multiplicidade geométrica](/conceitos/autoespacos-e-multiplicidade) precisa igualar a algébrica em todos os autovalores.

**O teste completo em $A = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 1 \\ 0 & 2 & 4 \end{pmatrix}$:**

```conta
Do polinômio até a resposta
(2 - \lambda)\left[(3 - \lambda)(4 - \lambda) - 2\right] | o determinante de $A - \lambda I$, pela linha 1
= -(\lambda - 2)^2(\lambda - 5) | $\lambda^2 - 7\lambda + 10 = (\lambda - 2)(\lambda - 5)$
\lambda = 2 \text{ (dupla)} \quad \lambda = 5 | há repetido: é preciso contar
A - 2I = \begin{pmatrix} 0 & 0 & 0 \\ 1 & 1 & 1 \\ 0 & 2 & 2 \end{pmatrix} | as linhas 2 e 3 não são múltiplas: posto 2
3 - 2 = 1 | só uma direção para o 2
1 < 2 | faltou uma: **não** diagonaliza
```

Agora troque só a última linha: $B = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 1 \\ 2 & 2 & 4 \end{pmatrix}$ tem o mesmo polinômio.

```conta
O mesmo teste em $B$
B - 2I = \begin{pmatrix} 0 & 0 & 0 \\ 1 & 1 & 1 \\ 2 & 2 & 2 \end{pmatrix} | a linha 3 é o dobro da linha 2: posto 1
3 - 1 = 2 | duas direções para o 2
2 = 2 | bateu com a repetição: **diagonaliza**
```

## Três casos

| Matriz | Autovalores | Diagonaliza? |
| --- | --- | --- |
| $\begin{pmatrix} 2 & 1 \\ 0 & 3 \end{pmatrix}$ | $2, 3$ | sim, diferentes |
| $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ | $2, 2$ | sim, já é |
| $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$ | $2, 2$ | **não** |

Na terceira, $A - 2I = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ tem posto 1. Só $2 - 1 = 1$ direção, e precisávamos de duas.

```conta
Outro jeito de ver que a terceira não dá
D = \begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix} = 2I | se desse, $D$ teria 2 e 2 na diagonal
A = P(2I)P^{-1} = 2PP^{-1} = 2I | o $2I$ atravessa qualquer $P$
\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix} \neq 2I | mas $A$ não é $2I$: contradição
```

> [!nao] Repetido não quer dizer impossível
>
> A segunda matriz tem autovalor repetido e é a mais diagonal de todas. Repetição só **obriga a conferir**.

> [!nao] Não tem a ver com ter inversa
>
> São perguntas independentes. $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ é diagonal e não tem inversa. $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ tem inversa e não diagonaliza. Inversa pergunta se **zero** é autovalor. Diagonalizar pergunta se há **autovetores** que cheguem.

## Com ou sem complexos

O giro de 90° não diagonaliza nos reais: não há autovetor. Nos [complexos](/conceitos/autovalores-complexos), sim, com $\pm i$ na diagonal. Quando a pergunta importa, diga em que números.

> [!sim] Quase todas diagonalizam
>
> Sorteie uma matriz: a chance de cair em autovalor repetido é zero. E, se cair, mudar um número em um bilionésimo resolve. As defeituosas são raras como uma moeda parada em pé. Mas aparecem em situações de **fronteira**, como a porta com mola no ponto exato em que para de balançar.

## Treine

**1.** $\begin{pmatrix} 1 & 5 & 7 \\ 0 & 2 & 9 \\ 0 & 0 & 3 \end{pmatrix}$ diagonaliza?

> [!resposta] Ver a resposta
>
> É triangular: os autovalores são os da diagonal, $1$, $2$ e $3$.
>
> Três diferentes em uma $3 \times 3$: **sim**, diagonaliza.

**2.** $\begin{pmatrix} 4 & 0 & 0 \\ 0 & 4 & 1 \\ 0 & 0 & 4 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> O 4 é triplo. Tirando 4 da diagonal, sobra só o 1: $A - 4I$ tem posto 1.
>
> $3 - 1 = 2$ direções, e eram precisas 3. **Não**.

**3.** $\begin{pmatrix} 7 & 2 & 0 \\ 2 & 7 & 5 \\ 0 & 5 & 7 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> $A^T = A$: os pares fora da diagonal são $2$ e $2$, $0$ e $0$, $5$ e $5$.
>
> **Sim**: é simétrica, e toda simétrica diagonaliza.
