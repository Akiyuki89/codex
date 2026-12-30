> [!definicao]
>
> A propriedade mais importante é a do **produto**, chamada teorema de **Binet**:

$$
\det(AB) = \det A \cdot \det B
$$

> [!analogia] Duas fotocópias seguidas
>
> A primeira máquina aumenta a área para o dobro. A segunda, para o triplo. A cópia da cópia tem **seis** vezes a área original. Ninguém precisa medir nada: os aumentos se multiplicam. O determinante é o aumento, e o produto de matrizes é uma máquina depois da outra.

```figura
titulo: Duas ampliações em sequência
plano: -0.6 7 -0.8 4
altura: igual
passo: Um quadrado de área 1.
poligono neutro: 0 0 1 0 1 1 0 1
passo: B tem determinante 2: área 2.
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 2 0 3 1 1 1
passo: A tem determinante 3: a área 2 vira 6.
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 2 0 3 1 1 1
poligono lilas: 0 0 2 0 3 3 1 3
```

## O que as jogadas de linha fazem

| Jogada | O determinante |
| --- | --- |
| trocar duas linhas | troca de **sinal** |
| multiplicar uma linha por $k$ | fica vezes $k$ |
| somar múltiplo de outra | **não muda** |

A terceira é a mais útil, e a figura explica: empurrar o topo de um paralelogramo para o lado mantém a base e a altura.

```figura
titulo: Empurrar de lado não muda a área
plano: -3 7 -0.8 3.4
altura: igual
controle: k -1.5 1.5 0.5 0.25
leitura: colunas (3, 0) e ({1+3*k}, 2)   determinante = 6
poligono neutro: 0 0 3 0 4 2 1 2
poligono verde: 0 0 3 0 4+3*k 2 1+3*k 2
```

As três valem também para **colunas**.

## As outras

| Regra | Escrita |
| --- | --- |
| transposta | $\det A^T = \det A$ |
| inversa | $\det A^{-1} = \frac{1}{\det A}$ |
| potência | $\det A^n = (\det A)^n$ |
| identidade | $\det I = 1$ |
| número na frente | $\det(kA) = k^n \det A$ |

A da inversa sai da do produto: $\det A \cdot \det A^{-1} = \det I = 1$.

> [!nao] O expoente do k
>
> Em $\det(2A)$ com $A$ de tamanho 3, **cada uma** das três linhas foi dobrada: o resultado é $2^3 = 8$ vezes, e não 2. Faz sentido: dobre os três lados de uma caixa e o volume fica oito vezes maior.

> [!nao] A soma não tem regra
>
> $\det(A + B) \neq \det A + \det B$. Com $A = B = I$, de tamanho 2: $\det(2I) = 4$, e $1 + 1 = 2$.

## Passo a passo

**$A$ e $B$ são $3 \times 3$, com $\det A = 2$ e $\det B = 5$. Quanto é $\det(3A^{-1}B^2)$?**

### 1. O 3 na frente

$3^3 = 27$

### 2. A inversa

$\frac{1}{2}$

### 3. O quadrado

$5^2 = 25$

### 4. Multiplique

$27 \cdot \frac{25}{2} = 337,5$

Sem conhecer **nenhum** número das matrizes.

## Quando é zero

- Uma linha ou coluna nula.
- Duas linhas iguais: troque-as, e o sinal devia mudar, mas a matriz é a mesma. Só o zero é igual ao próprio oposto.
- Uma linha que é [mistura das outras](/conceitos/dependencia-linear).

O último engloba os dois primeiros: o determinante é zero **exatamente** quando as linhas têm alguma repetição de informação.

> [!sim] Ponha em evidência
>
> $\begin{vmatrix} 20 & 40 \\ 3 & 7 \end{vmatrix} = 20\begin{vmatrix} 1 & 2 \\ 3 & 7 \end{vmatrix} = 20$. Tire o fator de **uma** linha por vez.

## AB e BA são diferentes, os determinantes não

$\det(AB) = \det A \cdot \det B = \det(BA)$. Os números comutam, mesmo que as matrizes não. Um caso muito usado: $\det(P^{-1}AP) = \det A$. Olhar a mesma transformação em [outra base](/conceitos/matrizes-semelhantes) não muda o quanto ela aumenta as áreas.

## Treine

**1.** $\det A = 7$. Troquei duas linhas e dobrei uma. Quanto ficou?

> [!resposta] Ver a resposta
>
> $-14$.

**2.** $\det A = 3$, com $A$ de tamanho 2. Quanto é $\det(5A)$?

> [!resposta] Ver a resposta
>
> $25 \cdot 3 = 75$.

**3.** Se $A^2 = I$, quanto pode valer $\det A$?

> [!resposta] Ver a resposta
>
> $(\det A)^2 = 1$: $1$ ou $-1$.
