> [!definicao]
>
> O produto de matrizes é **associativo** e **distributivo**, mas em geral **não é comutativo**:

$$
(AB)C = A(BC) \qquad A(B + C) = AB + AC \qquad AB \neq BA
$$

> [!analogia] Meia e sapato
>
> Calçar a meia e depois o sapato: normal. O sapato e depois a meia: outro resultado, bem estranho. As mesmas duas ações, em ordem trocada. Matrizes são ações, e a ordem delas importa. Já somar é como pôr moedas no cofre: tanto faz qual entra primeiro.

```figura
titulo: As mesmas duas ações, em ordem trocada
plano: -3.6 4.4 -2.6 2.6
altura: igual
passo: A bandeira no começo.
poligono neutro: 0 0 2 0 2 1 0 1
ponto neutro: 2 0
passo: Girar 90° e depois espelhar no eixo y.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 0 2 1 2 1 0
ponto verde: 0 2
passo: Espelhar no eixo y e depois girar 90°. Parou em outro lugar.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 0 2 1 2 1 0
ponto verde: 0 2
poligono lilas: 0 0 0 -2 -1 -2 -1 0
ponto lilas: 0 -2
```

## A ordem importa

Com $A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ e $B = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}$:

$$
AB = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} \qquad BA = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}
$$

```conta
Os dois produtos, casa por casa
AB = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} | primeiro $A$ à esquerda
= \begin{pmatrix} 1+1 & 0+1 \\ 0+1 & 0+1 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} | linhas de $A$ com colunas de $B$
BA = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} | agora $B$ à esquerda
= \begin{pmatrix} 1+0 & 1+0 \\ 1+0 & 1+1 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix} | linhas de $B$ com colunas de $A$
\erro{2 \neq 1} | já a primeira casa é diferente: a ordem importa
```

Às vezes um dos dois **nem existe**: $(2 \times 3)(3 \times 5)$ funciona, e ao contrário, não.

Há casos felizes em que a ordem não importa: com a identidade, com potências da mesma matriz, com duas diagonais, com duas rotações do plano. Nesses, diz-se que elas **comutam**.

## O que continua valendo

| Regra | Escrita |
| --- | --- |
| reagrupar | $(AB)C = A(BC)$ |
| distribuir à esquerda | $A(B + C) = AB + AC$ |
| distribuir à direita | $(B + C)A = BA + CA$ |
| número passeia | $A(kB) = k(AB)$ |
| identidade | $AI = IA = A$ |

Distribuir **guarda o lado**. Quem estava à esquerda continua à esquerda.

Por que a distributiva vale? Olhe a primeira casa de $A(B + C)$, com matrizes $2 \times 2$:

```conta
A distributiva, em uma casa
a_{11}(b_{11} + c_{11}) + a_{12}(b_{21} + c_{21}) | linha 1 de $A$ com a coluna 1 de $B + C$
= a_{11}b_{11} + a_{11}c_{11} + a_{12}b_{21} + a_{12}c_{21} | abra os parênteses: são só números
= (\verde{a_{11}b_{11} + a_{12}b_{21}}) + (\lilas{a_{11}c_{11} + a_{12}c_{21}}) | junte os que têm $b$ e os que têm $c$
\verde{(AB)_{11}} + \lilas{(AC)_{11}} | o primeiro grupo é de $AB$; o segundo, de $AC$
```

As outras casas saem do mesmo jeito. E **reagrupar** pode porque os dois lados são a mesma fila de máquinas: $C$ age primeiro, depois $B$, depois $A$.

```conta
Reagrupar, com números
A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} \; B = \begin{pmatrix} 3 & 0 \\ 1 & 1 \end{pmatrix} \; C = \begin{pmatrix} 2 \\ 5 \end{pmatrix} | três matrizes em fila
AB = \begin{pmatrix} 3+2 & 0+2 \\ 0+1 & 0+1 \end{pmatrix} = \begin{pmatrix} 5 & 2 \\ 1 & 1 \end{pmatrix} | o produto da esquerda primeiro
(AB)C = \begin{pmatrix} 10+10 \\ 2+5 \end{pmatrix} = \begin{pmatrix} 20 \\ 7 \end{pmatrix} | e depois com $C$
BC = \begin{pmatrix} 6+0 \\ 2+5 \end{pmatrix} = \begin{pmatrix} 6 \\ 7 \end{pmatrix} | agora o da direita primeiro
A(BC) = \begin{pmatrix} 6+14 \\ 0+7 \end{pmatrix} = \begin{pmatrix} 20 \\ 7 \end{pmatrix} | o mesmo resultado, por outro caminho
```

> [!sim] Reagrupar pode economizar muito
>
> $A$ e $B$ são $1000 \times 1000$, e $\vec{x}$ é um vetor. $(AB)\vec{x}$ pede um bilhão de multiplicações. $A(B\vec{x})$, dois milhões. Mesmo resultado, 500 vezes menos trabalho.

## O que deixa de valer

### Produto zero

Pode ser zero sem que nenhuma seja zero:

$$
\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}
$$

### Cortar dos dois lados

De $AB = AC$ **não** se conclui $B = C$. Só se pode cortar $A$ quando ela tem [inversa](/conceitos/matriz-inversa).

```conta
Dois produtos iguais com matrizes diferentes
\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} = \begin{pmatrix} 4 & 6 \\ 4 & 6 \end{pmatrix} | $1 + 3$ e $2 + 4$ nas duas linhas
\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 3 & 4 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} 4 & 6 \\ 4 & 6 \end{pmatrix} | $3 + 1$ e $4 + 2$: deu igual
\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix} \neq \begin{pmatrix} 3 & 4 \\ 1 & 2 \end{pmatrix} | e as matrizes da direita são diferentes
```

### Produtos notáveis

```conta
O quadrado da soma
(A + B)^2 = (A + B)(A + B) | quadrado é o produto por ela mesma
= A(A + B) + B(A + B) | distribua, guardando o lado
= A^2 + AB + BA + B^2 | distribua de novo
AB + BA = 2AB | isto **só** vale quando $AB = BA$
```

Com as matrizes $A$ e $B$ do começo:

```conta
Conferir com números
A + B = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} | casa a casa
(A + B)^2 = \begin{pmatrix} 4+1 & 2+2 \\ 2+2 & 1+4 \end{pmatrix} = \begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix} | a resposta certa
A^2 = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} \quad B^2 = \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix} | $AA$ e $BB$
A^2 + B^2 + AB + BA = \begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix} | primeira casa: $1 + 1 + 2 + 1 = 5$
A^2 + B^2 + 2AB = \begin{pmatrix} 6 & 4 \\ 4 & 4 \end{pmatrix} | com $2AB$ a primeira casa dá $1 + 1 + 4 = 6$: **errado**
```

> [!nao] O erro clássico
>
> Escrever $(A + B)(A - B) = A^2 - B^2$. O certo é $A^2 - AB + BA - B^2$, e os termos do meio **não se cancelam**.

## Potências

$A^2 = AA$, $A^3 = AAA$, e $A^0 = I$. Só para matrizes **quadradas**. Vale $A^m A^n = A^{m+n}$, porque é tudo da mesma matriz: $A^2A^3 = (AA)(AAA) = A^5$.

**Atenção:** $(AB)^2 = ABAB$, e não $A^2B^2$.

```conta
O quadrado de um produto
(AB)^2 = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 5 & 3 \\ 3 & 2 \end{pmatrix} | com o $AB$ do começo do artigo
A^2B^2 = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix} = \begin{pmatrix} 5 & 2 \\ 2 & 1 \end{pmatrix} | os quadrados separados
\begin{pmatrix} 5 & 3 \\ 3 & 2 \end{pmatrix} \neq \begin{pmatrix} 5 & 2 \\ 2 & 1 \end{pmatrix} | faltou trocar o $B$ do meio com o $A$ do meio, e isso não pode
```

Uma curiosidade: há matrizes diferentes de zero cujo quadrado é zero. $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}^2 = 0$. Entre números, isso nunca acontece. Chamam-se **nilpotentes**.

## Multiplicar dos dois lados

Em uma equação, a mesma matriz tem de entrar pelo **mesmo lado**. De $X = Y$ vem $AX = AY$, ou $XA = YA$. Nunca $AX = YA$.

## Treine

**1.** Desenvolva $(A + I)^2$.

> [!resposta] Ver a resposta
>
> $(A + I)(A + I) = A^2 + AI + IA + I^2$.
>
> $AI = A$, $IA = A$ e $I^2 = I$.
>
> Fica **$A^2 + 2A + I$**. Aqui o 2 vale, porque $A$ e $I$ comutam.

**2.** $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}^3$.

> [!resposta] Ver a resposta
>
> $$
> \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix} \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix} = \begin{pmatrix} 4 & 0 \\ 0 & 9 \end{pmatrix}
> $$
>
> $$
> \begin{pmatrix} 4 & 0 \\ 0 & 9 \end{pmatrix} \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix} = \begin{pmatrix} 8 & 0 \\ 0 & 27 \end{pmatrix}
> $$
>
> Em diagonais, cada número faz a sua potência sozinho: $2^3$ e $3^3$.

**3.** Se $AB = 0$, posso dizer que $A = 0$ ou $B = 0$?

> [!resposta] Ver a resposta
>
> **Não.** O exemplo do artigo tem produto zero e nenhuma das duas é zero.
>
> Se $A$ tem inversa, aí sim: multiplique pela esquerda. $A^{-1}AB = A^{-1}0$ dá $B = 0$.
