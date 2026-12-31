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

## Fácil

**1.** $T(x, y) = (2x, x - y)$ é linear? E $T(x, y) = (x + 1, y)$?

> [!resposta] Ver a resolução
>
> A primeira, **sim**: só letras vezes números, somadas.
>
> A segunda, **não**: leva $(0, 0)$ em $(1, 0)$.

**2.** Escreva a matriz de $T(x, y) = (3x - y, 2y)$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 3 & -1 \\ 0 & 2 \end{pmatrix}$

**3.** $T(1, 0) = (2, 1)$ e $T(0, 1) = (0, 3)$. Quanto é $T(4, 2)$?

> [!resposta] Ver a resolução
>
> $4(2, 1) + 2(0, 3) = (8, 10)$

**4.** $T$ é linear. Quanto é $T(\vec{0})$?

> [!resposta] Ver a resolução
>
> $T(0 \cdot \vec{v}) = 0 \cdot T(\vec{v}) = \vec{0}$. Sempre.

**5.** Ache o núcleo de $T(x, y) = (x - y, 0)$.

> [!resposta] Ver a resolução
>
> $x = y$: a reta $(t, t)$.

## Médio

**6.** $T(x, y, z) = (x, y, 0)$. Diga o núcleo, a imagem e confira as dimensões.

> [!resposta] Ver a resolução
>
> Núcleo: eixo $z$, dimensão 1. Imagem: o chão, dimensão 2.
>
> $1 + 2 = 3$.

**7.** $T(1, 1) = (3, 1)$ e $T(1, -1) = (1, 5)$. Ache a matriz.

> [!resposta] Ver a resolução
>
> $(1, 0) = \frac{(1, 1) + (1, -1)}{2}$, que vai para $(2, 3)$.
>
> $(0, 1) = \frac{(1, 1) - (1, -1)}{2}$, que vai para $(1, -2)$.
>
> $\begin{pmatrix} 2 & 1 \\ 3 & -2 \end{pmatrix}$

**8.** Escreva a matriz da derivada, de $P_2$ (base $1, x, x^2$) para $P_1$.

> [!resposta] Ver a resolução
>
> $1 \to 0$, $\ x \to 1$, $\ x^2 \to 2x$.
>
> $\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \end{pmatrix}$

**9.** Ache o núcleo e a imagem de $T(x, y, z) = (x + y, y + z)$.

> [!resposta] Ver a resolução
>
> $y = -x$ e $z = -y = x$: núcleo gerado por $(1, -1, 1)$.
>
> $3 - 1 = 2$: a imagem é o plano **todo**.

**10.** Uma $T: \mathbb{R}^3 \to \mathbb{R}^2$ pode ser injetora? E uma $\mathbb{R}^2 \to \mathbb{R}^3$, sobrejetora?

> [!resposta] Ver a resolução
>
> A primeira: núcleo com dimensão pelo menos $3 - 2 = 1$. **Não.**
>
> A segunda: imagem com dimensão no máximo 2. **Não.**

## Difícil

**11.** Escreva a matriz de $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$ na base $(1, 1)$, $(1, -1)$.

> [!resposta] Ver a resolução
>
> $(1, 1) \to (4, 4)$: 4 vezes ele. $(1, -1) \to (2, -2)$: 2 vezes ele.
>
> $\begin{pmatrix} 4 & 0 \\ 0 & 2 \end{pmatrix}$. Na base certa, é só esticar.

**12.** $T(p) = p(x + 1)$ em $P_2$. Ache a matriz. Ela tem inversa?

> [!resposta] Ver a resolução
>
> $1 \to 1$, $\ x \to 1 + x$, $\ x^2 \to 1 + 2x + x^2$.
>
> $\begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{pmatrix}$, com determinante 1.
>
> Tem: é $p(x - 1)$, andar de volta.

**13.** $P_3$ e as matrizes $2 \times 2$ são isomorfos? E $\mathbb{R}^4$ e $P_4$?

> [!resposta] Ver a resolução
>
> Dimensões 4 e 4: **sim**. Basta copiar os quatro números.
>
> Dimensões 4 e 5: **não**.

**14.** $P$ cumpre $P^2 = P$. Mostre que todo vetor se separa em uma parte na imagem e outra no núcleo.

> [!resposta] Ver a resolução
>
> $\vec{v} = P\vec{v} + (\vec{v} - P\vec{v})$.
>
> A primeira está na imagem. A segunda: $P\vec{v} - P^2\vec{v} = \vec{0}$, está no núcleo.
>
> Projeção é isso: guarda uma parte e apaga a outra.

**15.** Por que a derivada em $P_2$, repetida 3 vezes, dá sempre zero? Como se chama uma matriz assim?

> [!resposta] Ver a resolução
>
> Cada derivada baixa um grau: $2 \to 1 \to 0 \to$ nada.
>
> $D^3 = 0$: matriz **nilpotente**.

## Muito difícil

**16.** Em dimensão finita, $T: V \to V$ injetora é sobrejetora. Mostre, e dê contraexemplos com todos os polinômios.

> [!resposta] Ver a resolução
>
> Injetora: núcleo 0. Então a imagem tem dimensão $n$: é tudo.
>
> Polinômios: multiplicar por $x$ é injetora, mas não alcança o $1$.
>
> A derivada alcança todos, mas apaga as constantes: sobrejetora e não injetora. O infinito quebra a regra.

**17.** $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ e $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ têm o mesmo traço, o mesmo determinante e os mesmos autovalores. São semelhantes?

> [!resposta] Ver a resolução
>
> Semelhante a $I$ é $P^{-1}IP = I$: só ela mesma.
>
> **Não.** Os números iguais são necessários, mas não bastam.

**18.** Existe $T: \mathbb{R}^n \to \mathbb{R}^n$ com imagem **igual** ao núcleo?

> [!resposta] Ver a resolução
>
> $\dim \operatorname{Nuc} + \dim \operatorname{Im} = n$, com as duas iguais: $n$ tem de ser **par**.
>
> Em $n = 2$: $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$, em que as duas são o eixo $x$.
>
> Para outros pares, repita esse bloco na diagonal.

**19.** Existe matriz real com $T^2 = -I$? Em que tamanhos?

> [!resposta] Ver a resolução
>
> $\det(T)^2 = \det(-I) = (-1)^n$. Um quadrado não é negativo: $n$ tem de ser **par**.
>
> Em $n = 2$, é o giro de $90°$.
>
> É o número $i$ vestido de matriz.

**20.** $A$ tem posto 1. Mostre que $A^2 = \operatorname{tr}(A) \cdot A$ e calcule $\begin{pmatrix} 2 & 4 \\ 1 & 2 \end{pmatrix}^{10}$.

> [!resposta] Ver a resolução
>
> $A = \vec{u}\vec{v}^{\,T}$. Então $A^2 = \vec{u}(\vec{v} \cdot \vec{u})\vec{v}^{\,T} = (\vec{v} \cdot \vec{u})A$, e $\vec{v} \cdot \vec{u}$ é o traço.
>
> Traço 4: $A^{10} = 4^9A$.
>
> $262.144\begin{pmatrix} 2 & 4 \\ 1 & 2 \end{pmatrix}$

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
