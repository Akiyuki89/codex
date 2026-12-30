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

## Quem sobra, e quem o faz

Resolva $A\vec{x} = \vec{0}$ na escada: $x_3$ é livre. $x_2 = -x_3$ e $x_1 = -x_2 - 3x_3 = -2x_3$. Com $x_3 = -1$: $(2, 1, -1)$.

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

$(1, 0, 1)$, $(0, 1, 1)$, $(1, 1, 0)$: $\det = -2$. **LI.** Rápido, e só diz sim ou não. Não mostra a receita.

Se há mais vetores que coordenadas, nem calcule: LD. Se há menos, não dá determinante, use a escada.

## Colunas ou linhas?

Dá para pôr os vetores como **linhas** também: são LI se nenhuma linha zerar. É bom para achar uma base com números simples. Mas perde-se quem é quem. Para saber **qual** vetor sobra, use colunas.

## Com polinômios e funções

**$1 + x$, $x + x^2$ e $1 - x^2$.** Passe para [fichas](/conceitos/polinomios-e-funcoes-como-vetores): $(1, 1, 0)$, $(0, 1, 1)$, $(1, 0, -1)$. O determinante é zero: **LD**. De fato, o terceiro é o primeiro menos o segundo.

**$\operatorname{sen} x$ e $\cos x$** não têm ficha curta. Suponha $a\operatorname{sen} x + b\cos x = 0$ para **todo** $x$. Em $x = 0$: $b = 0$. Em $x = \frac{\pi}{2}$: $a = 0$. **LI.** Escolher bons valores de $x$ resolve.

## Com letra

**Para que $k$ os vetores $(1, k)$ e $(k, 4)$ são LD?** $4 - k^2 = 0$: $k = 2$ ou $k = -2$.

## Treine

**1.** $(1, 1, 0)$, $(0, 1, 1)$ são LI?

> [!resposta] Ver a resposta
>
> **Sim**: dois vetores, e nenhum é múltiplo do outro.

**2.** A escada de 4 colunas tem 3 pivôs. O que concluir?

> [!resposta] Ver a resposta
>
> **LD**, e três deles bastam.

**3.** $(1, 2, 3)$, $(4, 5, 6)$, $(7, 8, 9)$.

> [!resposta] Ver a resposta
>
> $\det = 0$: **LD**. O do meio é a média dos outros dois.
