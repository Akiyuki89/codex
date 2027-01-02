> [!definicao]
>
> Para testar $\vec{v}_1, \dots, \vec{v}_k$, ponha-os como **colunas** de uma matriz $A$ e [escalone](/conceitos/escalonamento). São LI **exatamente** quando há pivô em **todas** as colunas.

> [!analogia] O teste da chamada
>
> O professor quer saber se alguém respondeu por um colega. Chama um por um e risca quem já foi contado. No fim, se cada nome tem **a sua** marca, todos estavam lá. Se sobrou nome sem marca, aquele era repetido. O pivô é a marca.

```figura
titulo: Três colunas, dois pivôs
plano: -0.4 9.4 -0.4 4.2
altura: igual
eixos: nenhum
passo: Os três vetores, em pé.
retangulo verde: 0.4 2.2 1 1 | 1
retangulo verde: 0.4 1.2 1 1 | 2
retangulo verde: 0.4 0.2 1 1 | 1
retangulo lilas: 1.6 2.2 1 1 | 1
retangulo lilas: 1.6 1.2 1 1 | 3
retangulo lilas: 1.6 0.2 1 1 | 0
retangulo neutro: 2.8 2.2 1 1 | 3
retangulo neutro: 2.8 1.2 1 1 | 7
retangulo neutro: 2.8 0.2 1 1 | 2
passo: Escalonada: a terceira coluna ficou sem pivô. São dependentes.
retangulo verde: 0.4 2.2 1 1 | 1
retangulo verde: 0.4 1.2 1 1 | 2
retangulo verde: 0.4 0.2 1 1 | 1
retangulo lilas: 1.6 2.2 1 1 | 1
retangulo lilas: 1.6 1.2 1 1 | 3
retangulo lilas: 1.6 0.2 1 1 | 0
retangulo neutro: 2.8 2.2 1 1 | 3
retangulo neutro: 2.8 1.2 1 1 | 7
retangulo neutro: 2.8 0.2 1 1 | 2
seta neutro: 4.1 1.7 5.1 1.7
retangulo ambar: 5.4 2.2 1 1 | 1
retangulo neutro: 5.4 1.2 1 1 | 0
retangulo neutro: 5.4 0.2 1 1 | 0
retangulo neutro: 6.6 2.2 1 1 | 1
retangulo ambar: 6.6 1.2 1 1 | 1
retangulo neutro: 6.6 0.2 1 1 | 0
retangulo erro: 7.8 2.2 1 1 | 3
retangulo erro: 7.8 1.2 1 1 | 1
retangulo erro: 7.8 0.2 1 1 | 0
```

```conta
Por que o pivô decide
a\vec{v}_1 + b\vec{v}_2 + c\vec{v}_3 = \vec{0} | a pergunta da independência
A\begin{pmatrix} a \\ b \\ c \end{pmatrix} = \vec{0} | a mistura das colunas é a matriz vezes a coluna das medidas
\text{pivô em toda coluna} | nenhuma letra livre: só $a = b = c = 0$, e são **LI**
\text{coluna sem pivô} | uma letra livre: há medidas que não são zero, e são **LD**
```

## O teste, com contas

**$(1, 2, 1)$, $(1, 3, 0)$ e $(3, 7, 2)$.**

### 1. Colunas

$\begin{pmatrix} 1 & 1 & 3 \\ 2 & 3 & 7 \\ 1 & 0 & 2 \end{pmatrix}$

### 2. Limpe a coluna 1

$0\;1\;1$ e $0\;{-1}\;{-1}$

### 3. Limpe a coluna 2

$0\;0\;0$

### 4. Leia

Pivôs em 1 e 2. **LD**

---

```conta
A matriz em cada passo
\begin{pmatrix} 1 & 1 & 3 \\ 2 & 3 & 7 \\ 1 & 0 & 2 \end{pmatrix} | um vetor em cada coluna
\begin{pmatrix} 1 & 1 & 3 \\ 0 & 1 & 1 \\ 0 & -1 & -1 \end{pmatrix} | $L_2 \to L_2 - 2L_1$ e $L_3 \to L_3 - L_1$
\begin{pmatrix} 1 & 1 & 3 \\ 0 & 1 & 1 \\ 0 & 0 & 0 \end{pmatrix} | $L_3 \to L_3 + L_2$: $-1 + 1$ duas vezes
\text{2 pivôs, 3 colunas} | a coluna 3 ficou sem pivô: o terceiro vetor sobra
```

## Quem sobra, e quem o faz

Resolva $A\vec{x} = \vec{0}$ na escada:

```conta
Da escada até a receita
x_2 + x_3 = 0 \;\Rightarrow\; x_2 = -x_3 | linha 2; a letra $x_3$ é livre
x_1 + x_2 + 3x_3 = 0 | linha 1
x_1 = -x_2 - 3x_3 | isole o $x_1$
= x_3 - 3x_3 = -2x_3 | troque $x_2$ por $-x_3$: menos com menos dá mais
x_3 = -1: \; x_2 = 1, \; x_1 = 2 | escolha $-1$, para o terceiro vetor aparecer com sinal de menos
```

$$
2\vec{v}_1 + 1\vec{v}_2 - \vec{v}_3 = \vec{0} \;\;\Rightarrow\;\; \vec{v}_3 = 2\vec{v}_1 + \vec{v}_2
$$

Confira: $(2, 4, 2) + (1, 3, 0) = (3, 7, 2)$ ✓. A escada não só acusou a sobra: **deu a receita** dela.

> [!sim] Os que ficam
>
> As colunas **com** pivô, na matriz **original**, formam um subconjunto independente que gera o mesmo. Aqui, $\vec{v}_1$ e $\vec{v}_2$.

> [!nao] Volte à matriz original
>
> A escada diz **quais** colunas. Os vetores a guardar são os originais, e não as colunas da escada, que já foram mexidas.

## O atalho do determinante

Se são $n$ vetores de $n$ coordenadas, a matriz é quadrada:

$$
\det \neq 0 \iff \text{LI}
$$

```conta
O teste com $(1, 0, 1)$, $(0, 1, 1)$, $(1, 1, 0)$
\begin{vmatrix} 1 & 0 & 1 \\ 0 & 1 & 1 \\ 1 & 1 & 0 \end{vmatrix} | os três vetores em colunas
= (0 + 0 + 0) - (1 + 1 + 0) | Sarrus: o que desce menos o que sobe
= -2 | não é zero: **LI**
```

Rápido, e só diz sim ou não. Não mostra a receita.

Se há mais vetores que coordenadas, nem calcule: LD. Se há menos, não dá determinante, use a escada.

## Colunas ou linhas?

Dá para pôr os vetores como **linhas** também: são LI se nenhuma linha zerar. É bom para achar uma base com números simples. Mas perde-se quem é quem. Para saber **qual** vetor sobra, use colunas.

## Com polinômios e funções

**$1 + x$, $x + x^2$ e $1 - x^2$.** Passe para [fichas](/conceitos/polinomios-e-funcoes-como-vetores): $(1, 1, 0)$, $(0, 1, 1)$, $(1, 0, -1)$.

```conta
O determinante das fichas
\begin{vmatrix} 1 & 0 & 1 \\ 1 & 1 & 0 \\ 0 & 1 & -1 \end{vmatrix} | uma ficha em cada coluna
= (-1 + 0 + 1) - (0 + 0 + 0) | Sarrus
= 0 | zero: **LD**
(1 + x) - (x + x^2) = 1 - x^2 | de fato, o terceiro é o primeiro menos o segundo
```

**$\operatorname{sen} x$ e $\cos x$** não têm ficha curta. Escolher bons valores de $x$ resolve:

```conta
Testar em dois valores de $x$
a\operatorname{sen} x + b\cos x = 0 | suponha que vale para **todo** $x$
a \cdot 0 + b \cdot 1 = 0 \;\Rightarrow\; b = 0 | ponha $x = 0$: o seno é 0 e o cosseno é 1
a \cdot 1 + b \cdot 0 = 0 \;\Rightarrow\; a = 0 | ponha $x = \frac{\pi}{2}$: o seno é 1 e o cosseno é 0
a = b = 0 | só a mistura nula dá a função zero: **LI**
```

## Com letra

**Para que $k$ os vetores $(1, k)$ e $(k, 4)$ são LD?**

```conta
O determinante com o $k$ dentro
\begin{vmatrix} 1 & k \\ k & 4 \end{vmatrix} = 1 \cdot 4 - k \cdot k | os vetores em colunas
= 4 - k^2 | LD quando isto é zero
k^2 = 4 \;\Rightarrow\; k = 2 \text{ ou } k = -2 | dois números têm quadrado 4
k = 2: \; (1, 2) \text{ e } (2, 4) | confira: o segundo é o dobro do primeiro
k = -2: \; (1, -2) \text{ e } (-2, 4) | e aqui é $-2$ vezes
```

## Treine

**1.** $(1, 1, 0)$, $(0, 1, 1)$ são LI?

> [!resposta] Ver a resposta
>
> $a\,(1, 1, 0) + b\,(0, 1, 1) = (a,\; a + b,\; b)$.
>
> Para dar $(0, 0, 0)$, a primeira casa pede $a = 0$ e a última, $b = 0$.
>
> **Sim**, são LI.

**2.** A escada de 4 colunas tem 3 pivôs. O que concluir?

> [!resposta] Ver a resposta
>
> $4 - 3 = 1$ coluna ficou sem pivô: **LD**.
>
> As três colunas de pivô, na matriz original, geram o mesmo que as quatro. A outra sobra.

**3.** $(1, 2, 3)$, $(4, 5, 6)$, $(7, 8, 9)$.

> [!resposta] Ver a resposta
>
> O do meio é a média dos outros: $\frac{(1, 2, 3) + (7, 8, 9)}{2} = \frac{(8, 10, 12)}{2} = (4, 5, 6)$.
>
> Logo, $(1, 2, 3) - 2\,(4, 5, 6) + (7, 8, 9) = (0, 0, 0)$.
>
> **LD**, e o determinante confirma: dá 0.
