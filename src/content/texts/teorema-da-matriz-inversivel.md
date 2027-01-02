> [!definicao]
>
> Para uma matriz **quadrada** $A$, de tamanho $n$, estas frases são **equivalentes**: ou todas são verdadeiras, ou todas são falsas.

> [!analogia] Os sintomas de saúde
>
> Temperatura normal, bom apetite, sono bom, disposição. Em um corpo são, vêm **juntos**. Se um falhar, os outros também vão mal. Você não precisa examinar doze coisas: mede a que for mais fácil. A matriz inversível é a que está sã.

```figura
titulo: Sã ou doente
plano: -3.4 5.4 -2.4 4
altura: igual
controle: d -1 3 2 0.5
leitura: colunas (2, 1) e (1, {d})   determinante = {2*d-1}
poligono verde: 0 0 2 1 3 1+d 1 d
seta ambar: 0 0 2 1
seta lilas: 0 0 1 d
```

Só em $d = 0,5$ as setas se alinham e a matriz adoece. Aí falha tudo de uma vez: área, inversa, solução única.

## A lista

**Sobre a própria matriz**

1. $A$ tem inversa.
2. $\det A \neq 0$.
3. A forma reduzida de $A$ é a identidade.
4. $A$ tem $n$ pivôs. O [posto](/conceitos/posto-de-uma-matriz) é $n$.

**Sobre sistemas**

5. $A\vec{x} = \vec{b}$ tem **uma** solução para **todo** $\vec{b}$.
6. $A\vec{x} = \vec{0}$ só tem a solução nula.

**Sobre as colunas**

7. São [independentes](/conceitos/dependencia-linear): nenhuma é mistura das outras.
8. [Geram](/conceitos/conjunto-gerador) o espaço todo.
9. Formam uma [base](/conceitos/base-de-um-espaco-vetorial).

**Sobre a transformação**

10. Pontos diferentes vão para lugares diferentes.
11. Todo lugar é alcançado.
12. Zero **não** é [autovalor](/conceitos/autovalores-e-autovetores).

E valem as mesmas para as **linhas**, porque $\det A^T = \det A$.

## Por que andam juntas

Siga uma volta:

- Tem inversa? Então $\vec{x} = A^{-1}\vec{b}$: uma solução sempre.
- Uma solução para todo $\vec{b}$? Vale para $\vec{0}$: só a nula.
- Só a nula? Não há letra livre: $n$ pivôs.
- $n$ pivôs em $n$ colunas? A reduzida é a identidade.
- Reduzida é a identidade? As jogadas que levam até ela [montam a inversa](/conceitos/matrizes-elementares).

A volta fechou. De qualquer frase se chega a qualquer outra.

Veja as frases em duas matrizes, uma sã e uma doente:

```conta
A sã: $A = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$
\det A = 2 - 1 = 1 | frase 2: não é zero
A^{-1} = \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix} | frase 1: troque a diagonal, vire os sinais, divida por 1
\begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} \to \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} \to \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | frase 3: $L_1 - L_2$, depois $L_2 - L_1$
\text{2 pivôs} | frase 4: um em cada coluna
A\vec{x} = \vec{0} \;\Rightarrow\; \vec{x} = A^{-1}\vec{0} = \vec{0} | frase 6: só a nula
```

```conta
A doente: $B = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$
\det B = 4 - 4 = 0 | a frase 2 falhou
\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix} \to \begin{pmatrix} 1 & 2 \\ 0 & 0 \end{pmatrix} | $L_2 - 2L_1$: falhou a 3, e só há 1 pivô
2\begin{pmatrix} 1 \\ 2 \end{pmatrix} - 1\begin{pmatrix} 2 \\ 4 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | falhou a 7: uma coluna é o dobro da outra
B\begin{pmatrix} 2 \\ -1 \end{pmatrix} = \begin{pmatrix} 2-2 \\ 4-4 \end{pmatrix} = \begin{pmatrix} 0 \\ 0 \end{pmatrix} | falhou a 6: $(2, -1)$ também vai para zero
x + 2y = 1 \quad 2x + 4y = 3 | falhou a 5: o dobro da primeira daria 2, e não 3
```

## Usar

**$A$ é $3 \times 3$ e a terceira coluna é a soma das duas primeiras. O sistema $A\vec{x} = \vec{0}$ tem solução não nula?**

### 1. Que frase falhou?

As colunas não são independentes

### 2. Então falham todas

Inclusive a de número 6

### 3. Resposta

**Sim**, há outras

---

E dá para apontar uma:

```conta
A solução não nula
\vec{c}_3 = \vec{c}_1 + \vec{c}_2 | o que o problema contou sobre as colunas
\vec{c}_1 + \vec{c}_2 - \vec{c}_3 = \vec{0} | passe $\vec{c}_3$ para o outro lado
1\,\vec{c}_1 + 1\,\vec{c}_2 - 1\,\vec{c}_3 = A\begin{pmatrix} 1 \\ 1 \\ -1 \end{pmatrix} | matriz vezes vetor é a mistura das colunas
A\,(1, 1, -1) = \vec{0} | os números da mistura são a solução
```

Com números: nas colunas $(1, 0, 2)$, $(3, 1, 1)$ e $(4, 1, 3)$, a terceira é a soma. E $1 + 3 - 4 = 0$, $0 + 1 - 1 = 0$, $2 + 1 - 3 = 0$.

> [!sim] Escolha a mais barata
>
> $2 \times 2$: determinante. Grande: conte pivôs. Teoria: independência das colunas. Computador: posto.

> [!nao] Só para quadradas
>
> Uma $3 \times 2$ pode ter colunas independentes e **não** resolver todo $\vec{b}$. As frases se separam. Antes de usar o teorema, confira se há tantas linhas quanto colunas.

## O outro lado

Trocando cada frase pela negação, tem-se a lista da matriz **singular**: $\det = 0$, alguma coluna sobrando, $A\vec{x} = \vec{0}$ com infinitas soluções, e $A\vec{x} = \vec{b}$ com nenhuma ou infinitas, **nunca** uma.

## Quase singular

No papel, o determinante é zero ou não é. No computador, há matrizes que **quase** são singulares: as colunas são quase paralelas. Um errinho em $\vec{b}$ vira um erro enorme em $\vec{x}$. O nome dessa doença em grau leve é [mau condicionamento](/conceitos/numero-de-condicao).

```conta
Um errinho que vira um errão
x + y = 2 \quad x + 1,01y = 2 | duas retas quase paralelas
0,01y = 0 \;\Rightarrow\; y = 0, \; x = 2 | subtraia a primeira da segunda
x + y = 2 \quad x + 1,01y = 2,01 | agora mude só o último número, de 2 para 2,01
0,01y = 0,01 \;\Rightarrow\; y = 1, \; x = 1 | a resposta pulou de $(2, 0)$ para $(1, 1)$
```

## Treine

**1.** $A\vec{x} = (1, 2, 3)$ tem infinitas soluções, com $A$ quadrada. Quanto é $\det A$?

> [!resposta] Ver a resposta
>
> Com $\det A \neq 0$, a frase 5 garantiria **uma** solução para todo lado direito.
>
> Como há infinitas, a frase 5 falhou, e a 2 falha junto: $\det A =$ **0**.

**2.** $\det A = 0,001$. Tem inversa?

> [!resposta] Ver a resposta
>
> **Sim**: $0,001$ é pequeno, mas não é zero.
>
> A inversa tem determinante $\frac{1}{0,001} = 1.000$: ela aumenta muito as áreas.

**3.** $A$ e $B$ quadradas e $AB$ inversível. $A$ é inversível?

> [!resposta] Ver a resposta
>
> Como $AB$ tem inversa, $\det(AB) \neq 0$.
>
> Pelo teorema de Binet, $\det A \cdot \det B \neq 0$.
>
> Se $\det A$ fosse 0, o produto seria 0. Logo $\det A \neq 0$: **sim**, $A$ é inversível.
