> [!definicao]
>
> Uma transformação linear $T: V \to W$ é

- **injetora**, se vetores diferentes vão para lugares diferentes: $N(T) = \{\vec{0}\}$;
- **sobrejetora**, se todo vetor de $W$ é alcançado: $\text{Im}(T) = W$;
- um **isomorfismo**, se é as duas coisas.

> [!analogia] O guarda-volumes
>
> **Injetora:** cada mala recebe um armário só dela. Pode haver armário vazio. **Sobrejetora:** nenhum armário fica vazio, mas pode haver dois donos no mesmo. **Isomorfismo:** uma mala por armário e nenhum vazio. Só neste caso, olhando o armário, você sabe exatamente de quem é a mala, e consegue devolver todas.

```figura
titulo: Três jeitos de ir
plano: -0.6 8.6 -0.4 5
altura: igual
eixos: nenhum
passo: Injetora: ninguém se confunde, e um lugar sobrou.
ponto verde: 1 4
ponto verde: 1 2.8
ponto verde: 1 1.6
ponto lilas: 7 4.2
ponto lilas: 7 3.2
ponto lilas: 7 2.2
ponto erro: 7 1.2
seta neutro: 1.3 4 6.7 4.2
seta neutro: 1.3 2.8 6.7 3.2
seta neutro: 1.3 1.6 6.7 2.2
passo: Sobrejetora: todos alcançados, e dois se misturaram.
ponto verde: 1 4.2
ponto verde: 1 3.2
ponto erro: 1 2.2
ponto erro: 1 1.2
ponto lilas: 7 4
ponto lilas: 7 2.8
ponto lilas: 7 1.6
seta neutro: 1.3 4.2 6.7 4
seta neutro: 1.3 3.2 6.7 2.8
seta erro: 1.3 2.2 6.7 1.7
seta erro: 1.3 1.2 6.7 1.5
passo: Isomorfismo: um para um, sem sobras. Dá para voltar.
ponto verde: 1 4
ponto verde: 1 2.8
ponto verde: 1 1.6
ponto lilas: 7 4
ponto lilas: 7 2.8
ponto lilas: 7 1.6
seta ambar: 1.3 4 6.7 4
seta ambar: 1.3 2.8 6.7 2.8
seta ambar: 1.3 1.6 6.7 1.6
```

## Por que basta olhar o zero

Se $T(\vec{u}) = T(\vec{v})$, então $T(\vec{u} - \vec{v}) = \vec{0}$, e $\vec{u} - \vec{v}$ está no núcleo. Núcleo só com o zero obriga $\vec{u} = \vec{v}$. Para funções comuns, seria preciso comparar todos os pares. Para as lineares, **só o zero**.

```conta
O argumento, linha a linha
T(\vec{u}) = T(\vec{v}) | suponha que dois vetores caem no mesmo lugar
T(\vec{u}) - T(\vec{v}) = \vec{0} | passe tudo para um lado
T(\vec{u} - \vec{v}) = \vec{0} | linearidade: junte dentro de $T$
\vec{u} - \vec{v} = \vec{0} | o núcleo só tem o zero
\vec{u} = \vec{v} | eram o mesmo vetor: ninguém divide lugar
```

## Testar com a matriz

Com $A$ de tamanho $m \times n$ e [posto](/conceitos/posto-de-uma-matriz) $r$:

| Tipo | Condição | Pivô em |
| --- | --- | --- |
| injetora | $r = n$ | toda coluna |
| sobrejetora | $r = m$ | toda linha |
| isomorfismo | $r = m = n$ | todas |

**$T(x, y) = (x,\; x + y,\; y)$.** Matriz $3 \times 2$, posto 2. Injetora, sim. Sobrejetora, não: a imagem é um plano dentro de $\mathbb{R}^3$.

```conta
Os dois testes desta
x = 0 \quad x + y = 0 \quad y = 0 | o núcleo: as três saídas iguais a zero
(x, y) = (0, 0) | só o zero: **injetora**
\text{saída } 2 = \text{saída } 1 + \text{saída } 3 | em toda imagem, a do meio é a soma das pontas
(1, 0, 0): \; 0 \neq 1 + 0 | este ponto não cumpre a regra e não é alcançado: não é sobrejetora
```

**$T(x, y, z) = (x - z,\; y)$.** Matriz $2 \times 3$, posto 2. Sobrejetora, sim. Injetora, não: $(1, 0, 1)$ vira zero.

```conta
Os dois testes desta
T(a, b, 0) = (a - 0, \; b) = (a, b) | todo alvo $(a, b)$ tem quem chegue: **sobrejetora**
x - z = 0 \quad y = 0 | o núcleo
(z, 0, z) = z(1, 0, 1) | uma reta inteira vira zero: não é injetora
T(3, 2, 1) = (2, 2) \quad T(4, 2, 2) = (2, 2) | dois pontos diferentes, o mesmo destino
```

> [!nao] De dimensão maior para menor nunca é injetora
>
> E de menor para maior nunca é sobrejetora. É o [teorema do núcleo e da imagem](/conceitos/teorema-do-nucleo-e-da-imagem). Antes da conta, olhe os tamanhos.

## O isomorfismo tem volta

Se $T$ é isomorfismo, existe $T^{-1}$, e ela também é **linear**. A matriz dela é a [inversa](/conceitos/matriz-inversa).

**$T(x, y) = (x + y,\; x - y)$.** Some e subtraia as saídas: $T^{-1}(a, b) = \left(\frac{a + b}{2},\; \frac{a - b}{2}\right)$.

```conta
Achar a volta
a = x + y \quad b = x - y | dê nome às duas saídas
a + b = 2x | some: o $y$ se cancela
a - b = 2y | subtraia: o $x$ se cancela
x = \frac{a + b}{2} \quad y = \frac{a - b}{2} | divida por 2: essa é $T^{-1}(a, b)$
```

```conta
Ir e voltar com $(5, 2)$
T(5, 2) = (5 + 2, \; 5 - 2) = (7, 3) | a ida
T^{-1}(7, 3) = \left(\frac{10}{2}, \; \frac{4}{2}\right) | $7 + 3 = 10$ e $7 - 3 = 4$
= (5, 2) | de volta ao ponto de partida
```

## Espaços com a mesma alma

Dois espaços são **isomorfos** quando existe um isomorfismo entre eles. E há um resultado surpreendente de tão simples:

$$
V \text{ e } W \text{ são isomorfos} \iff \dim V = \dim W
$$

Então são todos “o mesmo espaço”, com roupas diferentes:

- $\mathbb{R}^4$;
- as matrizes $2 \times 2$;
- os polinômios de grau até 3;
- as soluções de um sistema com 4 letras livres.

$$
\begin{pmatrix} a & b \\ c & d \end{pmatrix} \;\leftrightarrow\; (a, b, c, d)
$$

$$
(a, b, c, d) \;\leftrightarrow\; a + bx + cx^2 + dx^3
$$

Somar em um é somar no outro. A tradução é a de [coordenadas em uma base](/conceitos/coordenadas-em-uma-base).

```conta
A mesma soma com duas roupas
\begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix} + \begin{pmatrix} 4 & -1 \\ 5 & 1 \end{pmatrix} = \begin{pmatrix} 5 & 1 \\ 5 & 4 \end{pmatrix} | entre matrizes
(1, 2, 0, 3) + (4, -1, 5, 1) = (5, 1, 5, 4) | entre listas: os mesmos números
(1 + 2x + 3x^3) + (4 - x + 5x^2 + x^3) | entre polinômios
= 5 + x + 5x^2 + 4x^3 | e de novo 5, 1, 5, 4
```

**Por que a dimensão decide?** Se as dimensões são iguais, leve a base de um na base do outro, vetor por vetor: o núcleo é só o zero e a imagem é tudo. Se são diferentes, o teorema do núcleo e da imagem proíbe um dos dois.

> [!sim] Por que isso liberta
>
> Quem entende $\mathbb{R}^n$ entendeu **todos** os espaços de dimensão finita. Diante de um espaço estranho, escolha uma base, traduza para listas, resolva lá, e traduza de volta.

> [!nao] Isomorfo não é igual
>
> O isomorfismo preserva soma e múltiplo. Outras coisas podem se perder: matrizes se multiplicam entre si, e listas, não. Polinômios têm raízes, e listas, não.

## Treine

**1.** $T: \mathbb{R}^3 \to \mathbb{R}^3$ com $\det A = 5$. É isomorfismo?

> [!resposta] Ver a resposta
>
> $\det A = 5 \neq 0$: a matriz tem inversa.
>
> Então $T(\vec{v}) = \vec{0}$ só para $\vec{v} = A^{-1}\vec{0} = \vec{0}$, e todo $\vec{b}$ é alcançado por $A^{-1}\vec{b}$.
>
> **Sim**.

**2.** As matrizes $2 \times 3$ são isomorfas a qual $\mathbb{R}^n$?

> [!resposta] Ver a resposta
>
> São $2 \cdot 3 = 6$ números livres: a dimensão é 6.
>
> Mesma dimensão, isomorfos: $\mathbb{R}^6$.

**3.** $T(x, y) = (x + 2y,\; 2x + 4y)$ é injetora?

> [!resposta] Ver a resposta
>
> Núcleo: $x + 2y = 0$ dá $x = -2y$. A segunda equação é o dobro da primeira.
>
> Com $y = -1$, $x = 2$: $T(2, -1) = (2 - 2, \; 4 - 4) = (0, 0)$.
>
> **Não**: $(2, -1)$ vai para zero.
