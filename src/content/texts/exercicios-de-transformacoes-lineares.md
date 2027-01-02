> [!analogia] A máquina honesta
>
> Uma transformação linear é uma máquina **honesta**: o dobro de laranja dá o dobro de suco, e juntar dois sacos dá o mesmo que espremer cada um e juntar os copos. Por isso basta testá-la em poucas entradas, as da base. O resto da vida dela já está decidido.

```figura
titulo: As colunas são as imagens das setas
plano: -3 5 -1.6 4.4
altura: igual
controle: g 0 1 1 0.1
leitura: {g} do caminho
seta neutro: 0 0 1 0
seta neutro: 0 0 0 1
poligono verde: 0 0 1+2*g g 1+g 1+3*g -g 1+2*g
seta ambar: 0 0 1+2*g g
seta lilas: 0 0 -g 1+2*g
```

## Um exercício feito do começo ao fim

Uma transformação que não está na lista: **$T(1, 0) = (1, 4)$ e $T(0, 1) = (2, -1)$. Ache a matriz e calcule $T(3, 5)$.**

```conta
Da base para qualquer vetor
\begin{pmatrix} 1 & 2 \\ 4 & -1 \end{pmatrix} | as imagens da base viram as **colunas**, na ordem
(3, 5) = 3(1, 0) + 5(0, 1) | escreva a entrada como mistura da base
T(3, 5) = 3\,T(1, 0) + 5\,T(0, 1) | a máquina é linear: a mesma mistura sai do outro lado
= 3(1, 4) + 5(2, -1) | troque pelas imagens conhecidas
= (3, 12) + (10, -5) = (13, 7) | some casa com casa
1 \cdot 3 + 2 \cdot 5 = 13 | prova real pela matriz, linha 1
4 \cdot 3 - 1 \cdot 5 = 7 | linha 2: o mesmo **$(13, 7)$**
```

## Fácil

**1.** $T(x, y) = (2x, x - y)$ é linear? E $T(x, y) = (x + 1, y)$?

> [!resposta] Ver a resolução
>
> Teste rápido: toda linear leva o zero no zero. Depois, olhe se as letras aparecem só multiplicadas por números.
>
> $(2x, x - y)$: $(0, 0) \to (0, 0)$, e cada casa é soma de letra vezes número. **Sim**, com matriz $\begin{pmatrix} 2 & 0 \\ 1 & -1 \end{pmatrix}$.
>
> $(x + 1, y)$: $(0, 0) \to (1, 0)$. O zero não foi para o zero: **não**.

**2.** Escreva a matriz de $T(x, y) = (3x - y, 2y)$.

> [!resposta] Ver a resolução
>
> Veja para onde vai cada vetor da base. Essas imagens são as colunas.
>
> $T(1, 0) = (3, 0)$ e $T(0, 1) = (-1, 2)$.
>
> $$
> \begin{pmatrix} 3 & -1 \\ 0 & 2 \end{pmatrix}
> $$
>
> Confira com letras: linha 1, $3x - y$. Linha 2, $0x + 2y$.

**3.** $T(1, 0) = (2, 1)$ e $T(0, 1) = (0, 3)$. Quanto é $T(4, 2)$?

> [!resposta] Ver a resolução
>
> $(4, 2) = 4(1, 0) + 2(0, 1)$. Como $T$ é linear, a mistura passa para as imagens:
>
> $$
> 4(2, 1) + 2(0, 3) = (8, 4) + (0, 6) = (8, 10)
> $$

**4.** $T$ é linear. Quanto é $T(\vec{0})$?

> [!resposta] Ver a resolução
>
> Escreva o zero como $0$ vezes um vetor qualquer: $\vec{0} = 0 \cdot \vec{v}$.
>
> A linear deixa o número sair: $T(0 \cdot \vec{v}) = 0 \cdot T(\vec{v}) = \vec{0}$.
>
> Então $T(\vec{0}) = \vec{0}$, sempre. Serve de teste: se o zero sai do lugar, não é linear.

**5.** Ache o núcleo de $T(x, y) = (x - y, 0)$.

> [!resposta] Ver a resolução
>
> O núcleo é quem vai para $(0, 0)$: $(x - y,\ 0) = (0, 0)$.
>
> A segunda casa já é zero. A primeira pede $x - y = 0$, ou seja, $x = y$.
>
> É a reta dos pontos $(t, t)$. Exemplo: $T(5, 5) = (0, 0)$.

## Médio

**6.** $T(x, y, z) = (x, y, 0)$. Diga o núcleo, a imagem e confira as dimensões.

> [!resposta] Ver a resolução
>
> **Núcleo:** $(x, y, 0) = (0, 0, 0)$ obriga $x = 0$ e $y = 0$, e o $z$ fica livre. É o eixo $z$, dimensão 1.
>
> **Imagem:** com $x$ e $y$ livres, saem todos os pontos $(x, y, 0)$. É o chão, dimensão 2.
>
> **Conferência:** o que some mais o que sobra é o que entrou, $1 + 2 = 3$.

**7.** $T(1, 1) = (3, 1)$ e $T(1, -1) = (1, 5)$. Ache a matriz.

> [!resposta] Ver a resolução
>
> A matriz pede $T(1, 0)$ e $T(0, 1)$. Escreva esses dois como misturas dos vetores conhecidos.
>
> $(1, 1) + (1, -1) = (2, 0)$, então $(1, 0)$ é metade da soma. A imagem é metade da soma das imagens:
>
> $$
> \frac{(3, 1) + (1, 5)}{2} = \frac{(4, 6)}{2} = (2, 3)
> $$
>
> $(1, 1) - (1, -1) = (0, 2)$, então $(0, 1)$ é metade da diferença:
>
> $$
> \frac{(3, 1) - (1, 5)}{2} = \frac{(2, -4)}{2} = (1, -2)
> $$
>
> Ponha em colunas: $\begin{pmatrix} 2 & 1 \\ 3 & -2 \end{pmatrix}$. Prova real: em $(1, 1)$ dá $(2 + 1,\ 3 - 2) = (3, 1)$.

**8.** Escreva a matriz da derivada, de $P_2$ (base $1, x, x^2$) para $P_1$.

> [!resposta] Ver a resolução
>
> Derive cada polinômio da base e escreva a ficha do resultado na ordem $1, x$.
>
> $1 \to 0$: ficha $(0, 0)$. $\ x \to 1$: ficha $(1, 0)$. $\ x^2 \to 2x$: ficha $(0, 2)$.
>
> Essas fichas são as colunas:
>
> $$
> \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \end{pmatrix}
> $$
>
> Teste em $5 + 3x + 4x^2$, ficha $(5, 3, 4)$: a matriz dá $(3, 8)$, que é $3 + 8x$. Derivando direto, $3 + 8x$.

**9.** Ache o núcleo e a imagem de $T(x, y, z) = (x + y, y + z)$.

> [!resposta] Ver a resolução
>
> **Núcleo:** $x + y = 0$ e $y + z = 0$. Da primeira, $y = -x$. Da segunda, $z = -y = x$.
>
> Sobra $x$ livre: $(x, -x, x) = x(1, -1, 1)$. Dimensão 1.
>
> **Imagem:** entram 3 dimensões e some 1, então saem $3 - 1 = 2$. Como a saída mora no plano, que tem dimensão 2, a imagem é o plano **todo**.
>
> Prova real: $T(1, -1, 1) = (0, 0)$.

**10.** Uma $T: \mathbb{R}^3 \to \mathbb{R}^2$ pode ser injetora? E uma $\mathbb{R}^2 \to \mathbb{R}^3$, sobrejetora?

> [!resposta] Ver a resolução
>
> Use entrada = núcleo + imagem, em dimensões.
>
> **$\mathbb{R}^3 \to \mathbb{R}^2$:** a imagem tem dimensão no máximo 2, então o núcleo tem pelo menos $3 - 2 = 1$. Há vetores diferentes do zero que vão para o zero: **não** é injetora.
>
> **$\mathbb{R}^2 \to \mathbb{R}^3$:** a imagem tem dimensão no máximo 2, porque só entram 2. Ela não cobre as 3 da saída: **não** é sobrejetora.

## Difícil

**11.** Escreva a matriz de $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$ na base $(1, 1)$, $(1, -1)$.

> [!resposta] Ver a resolução
>
> Veja o que a matriz faz com cada vetor da nova base.
>
> $(1, 1) \to (3 + 1,\ 1 + 3) = (4, 4) = 4(1, 1) + 0(1, -1)$: coordenadas $(4, 0)$.
>
> $(1, -1) \to (3 - 1,\ 1 - 3) = (2, -2) = 0(1, 1) + 2(1, -1)$: coordenadas $(0, 2)$.
>
> Coloque em colunas:
>
> $$
> \begin{pmatrix} 4 & 0 \\ 0 & 2 \end{pmatrix}
> $$
>
> Na base certa, a mesma máquina estica 4 vezes em uma direção e 2 na outra.

**12.** $T(p) = p(x + 1)$ em $P_2$. Ache a matriz. Ela tem inversa?

> [!resposta] Ver a resolução
>
> Troque $x$ por $x + 1$ em cada um da base e leia a ficha na ordem $1, x, x^2$.
>
> $1 \to 1$: $(1, 0, 0)$. $\ x \to 1 + x$: $(1, 1, 0)$. $\ x^2 \to (x + 1)^2 = 1 + 2x + x^2$: $(1, 2, 1)$.
>
> $$
> \begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{pmatrix}
> $$
>
> É triangular, com determinante $1 \cdot 1 \cdot 1 = 1 \ne 0$: **tem** inversa.
>
> A inversa é trocar $x$ por $x - 1$, andar de volta: $x^2 \to 1 - 2x + x^2$.

**13.** $P_3$ e as matrizes $2 \times 2$ são isomorfos? E $\mathbb{R}^4$ e $P_4$?

> [!resposta] Ver a resolução
>
> Dois espaços de dimensão finita são isomorfos quando têm a **mesma dimensão**.
>
> $P_3$ tem base $1, x, x^2, x^3$: dimensão 4. As matrizes $2 \times 2$ têm 4 casas: dimensão 4. **Sim.** Um tradutor: $a + bx + cx^2 + dx^3 \leftrightarrow \begin{pmatrix} a & b \\ c & d \end{pmatrix}$.
>
> $\mathbb{R}^4$ tem dimensão 4, e $P_4$ tem dimensão 5, porque o $1$ também conta. **Não.**

**14.** $P$ cumpre $P^2 = P$. Mostre que todo vetor se separa em uma parte na imagem e outra no núcleo.

> [!resposta] Ver a resolução
>
> Some e tire $P\vec{v}$, o que não muda nada:
>
> $$
> \vec{v} = P\vec{v} + (\vec{v} - P\vec{v})
> $$
>
> **Primeira parte:** $P\vec{v}$ é uma saída de $P$, então está na imagem.
>
> **Segunda parte:** aplique $P$ nela e use $P^2 = P$:
>
> $$
> P(\vec{v} - P\vec{v}) = P\vec{v} - P^2\vec{v} = P\vec{v} - P\vec{v} = \vec{0}
> $$
>
> Ela está no núcleo. Exemplo: $P(x, y) = (x, 0)$ separa $(3, 5)$ em $(3, 0) + (0, 5)$.
>
> Projeção é isso: guarda uma parte e apaga a outra.

**15.** Por que a derivada em $P_2$, repetida 3 vezes, dá sempre zero? Como se chama uma matriz assim?

> [!resposta] Ver a resolução
>
> Siga o polinômio mais geral, $ax^2 + bx + c$.
>
> Primeira derivada: $2ax + b$. Segunda: $2a$. Terceira: $0$.
>
> Cada derivada baixa um grau, e de grau 2 a terceira já não deixa nada. Para quaisquer $a$, $b$ e $c$ deu zero, então $D^3 = 0$.
>
> Matriz que tem alguma potência nula se chama **nilpotente**.

## Muito difícil

**16.** Em dimensão finita, $T: V \to V$ injetora é sobrejetora. Mostre, e dê contraexemplos com todos os polinômios.

> [!resposta] Ver a resolução
>
> **Dimensão finita $n$.** Injetora quer dizer que o núcleo é só o zero, dimensão 0.
>
> Pela conta das dimensões, a imagem tem $n - 0 = n$. Um subespaço de dimensão $n$ dentro de um espaço de dimensão $n$ é o espaço todo: **sobrejetora**.
>
> **Todos os polinômios (infinita).** Multiplicar por $x$: se $x p = x q$, então $p = q$, e é injetora. Mas $x p$ nunca tem termo sem $x$, e o polinômio $1$ não é alcançado.
>
> A derivada faz o contrário: alcança qualquer $p$ (derive uma primitiva dele), mas leva $5$ e $7$ no mesmo zero. Sobrejetora, e não injetora.
>
> O infinito quebra a regra, porque $n - 0 = n$ já não diz nada.

**17.** $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ e $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ têm o mesmo traço, o mesmo determinante e os mesmos autovalores. São semelhantes?

> [!resposta] Ver a resolução
>
> Confira os números. Traço: $1 + 1 = 2$ nas duas. Determinante: $1$ nas duas. As duas são triangulares, com autovalores 1 e 1.
>
> Agora use a definição: $B$ é semelhante a $I$ se $B = P^{-1}IP$. Mas $IP = P$:
>
> $$
> P^{-1}IP = P^{-1}P = I
> $$
>
> A única matriz semelhante a $I$ é a própria $I$. A outra é diferente dela, então **não** são semelhantes.
>
> Traço, determinante e autovalores iguais são necessários, e não garantem a semelhança.

**18.** Existe $T: \mathbb{R}^n \to \mathbb{R}^n$ com imagem **igual** ao núcleo?

> [!resposta] Ver a resolução
>
> Seja $k$ a dimensão comum do núcleo e da imagem. A conta das dimensões diz:
>
> $$
> k + k = n \Rightarrow n = 2k
> $$
>
> Então $n$ tem de ser **par**. Com $n$ ímpar não existe.
>
> Em $n = 2$, tome $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$, que leva $(x, y)$ em $(y, 0)$. Imagem: o eixo $x$. Núcleo: $y = 0$, também o eixo $x$. Iguais!
>
> Para $n = 4, 6, \ldots$, repita esse bloco na diagonal: cada par de casas funciona sozinho.

**19.** Existe matriz real com $T^2 = -I$? Em que tamanhos?

> [!resposta] Ver a resolução
>
> Tire o determinante dos dois lados. O do produto é o produto: $\det(T^2) = \det(T)^2$.
>
> $-I$ tem $n$ números $-1$ na diagonal, então $\det(-I) = (-1)^n$.
>
> $$
> \det(T)^2 = (-1)^n
> $$
>
> O lado esquerdo é um quadrado de número real, que não é negativo. Com $n$ ímpar o direito seria $-1$: impossível. Logo $n$ é **par**.
>
> Em $n = 2$, o giro de $90°$ serve:
>
> $$
> \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}^2 = \begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}
> $$
>
> Girar $90°$ duas vezes é girar $180°$, que é trocar o sinal. É o número $i$ vestido de matriz. Para outros pares, repita o bloco na diagonal.

**20.** $A$ tem posto 1. Mostre que $A^2 = \operatorname{tr}(A) \cdot A$ e calcule $\begin{pmatrix} 2 & 4 \\ 1 & 2 \end{pmatrix}^{10}$.

> [!resposta] Ver a resolução
>
> Posto 1 quer dizer coluna vezes linha: $A = \vec{u}\vec{v}^{\,T}$. Ao quadrado, junte o miolo:
>
> $$
> A^2 = \vec{u}(\vec{v}^{\,T}\vec{u})\vec{v}^{\,T} = (\vec{v} \cdot \vec{u})A
> $$
>
> O miolo é um número. E o traço de $A$ é a soma dos $u_iv_i$, que é esse mesmo número. Então $A^2 = \operatorname{tr}(A) \cdot A$.
>
> Repita: cada multiplicação por $A$ traz mais um traço. $A^3 = t A^2 = t^2A$, e em geral $A^n = t^{n-1}A$.
>
> **Aqui:** a linha 1 é o dobro da linha 2, posto 1. O traço é $2 + 2 = 4$.
>
> $$
> A^{10} = 4^9A = 262.144\,\begin{pmatrix} 2 & 4 \\ 1 & 2 \end{pmatrix}
> $$
>
> Confira o quadrado: $2 \cdot 2 + 4 \cdot 1 = 8$, que é $4 \cdot 2$.

## Errou algum? Volte aqui

- **1:** [O que é uma transformação linear](/conceitos/o-que-e-uma-transformacao-linear)
- **3, 4 e 7:** [Propriedades das transformações lineares](/conceitos/propriedades-das-transformacoes-lineares)
- **2, 8 e 12:** [Matriz de uma transformação](/conceitos/matriz-de-uma-transformacao)
- **5 e 9:** [Núcleo e imagem](/conceitos/nucleo-e-imagem)
- **6, 10, 16 e 18:** [Teorema do núcleo e da imagem](/conceitos/teorema-do-nucleo-e-da-imagem)
- **13:** [Transformações injetoras, sobrejetoras e isomorfismos](/conceitos/isomorfismos)
- **11:** [A matriz de uma transformação em outras bases](/conceitos/matriz-em-outras-bases)
- **17:** [Matrizes semelhantes](/conceitos/matrizes-semelhantes)
- **14, 15, 19 e 20:** [Matrizes idempotentes e nilpotentes](/conceitos/matrizes-idempotentes-e-nilpotentes)
