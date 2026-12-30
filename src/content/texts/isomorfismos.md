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

## Testar com a matriz

Com $A$ de tamanho $m \times n$ e [posto](/conceitos/posto-de-uma-matriz) $r$:

| Tipo | Condição | Pivô em |
| --- | --- | --- |
| injetora | $r = n$ | toda coluna |
| sobrejetora | $r = m$ | toda linha |
| isomorfismo | $r = m = n$ | todas |

**$T(x, y) = (x,\; x + y,\; y)$.** Matriz $3 \times 2$, posto 2. Injetora, sim. Sobrejetora, não: a imagem é um plano dentro de $\mathbb{R}^3$.

**$T(x, y, z) = (x - z,\; y)$.** Matriz $2 \times 3$, posto 2. Sobrejetora, sim. Injetora, não: $(1, 0, 1)$ vira zero.

> [!nao] De dimensão maior para menor nunca é injetora
>
> E de menor para maior nunca é sobrejetora. É o [teorema do núcleo e da imagem](/conceitos/teorema-do-nucleo-e-da-imagem). Antes da conta, olhe os tamanhos.

## O isomorfismo tem volta

Se $T$ é isomorfismo, existe $T^{-1}$, e ela também é **linear**. A matriz dela é a [inversa](/conceitos/matriz-inversa).

**$T(x, y) = (x + y,\; x - y)$.** Some e subtraia as saídas: $T^{-1}(a, b) = \left(\frac{a + b}{2},\; \frac{a - b}{2}\right)$.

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
> **Sim**.

**2.** As matrizes $2 \times 3$ são isomorfas a qual $\mathbb{R}^n$?

> [!resposta] Ver a resposta
>
> $\mathbb{R}^6$.

**3.** $T(x, y) = (x + 2y,\; 2x + 4y)$ é injetora?

> [!resposta] Ver a resposta
>
> **Não**: $(2, -1)$ vai para zero.
