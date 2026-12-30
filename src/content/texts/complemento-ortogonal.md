> [!definicao]
>
> O **complemento ortogonal** de um subespaço $U$ é o conjunto dos vetores perpendiculares a **todos** os de $U$:

$$
U^\perp = \{\,\vec{v} \;:\; \langle \vec{v}, \vec{u} \rangle = 0 \text{ para todo } \vec{u} \in U\,\}
$$

> [!analogia] O mastro e o convés
>
> O convés do navio é um plano. O mastro é perpendicular a **qualquer** linha pintada nele: para a frente, para o lado, na diagonal. Convés e mastro se completam. Para dizer onde está uma gaivota, bastam duas coisas: em cima de que ponto do convés, e a que altura no mastro.

```figura
titulo: O plano e a reta que o completam
plano: -3.8 4 -2.6 3.6
altura: igual
eixos: nenhum
passo: Um plano U, pela origem.
superficie3 verde: u v 0.3*u-0.2*v -2.3 2.3 -2.3 2.3
passo: O complemento: a reta perpendicular a ele.
superficie3 verde: u v 0.3*u-0.2*v -2.3 2.3 -2.3 2.3
segmento3 lilas: 0.75 -0.5 -2.5 -0.75 0.5 2.5
passo: Todo vetor é um pedaço de cada.
superficie3 verde: u v 0.3*u-0.2*v -2.3 2.3 -2.3 2.3
segmento3 lilas: 0.75 -0.5 -2.5 -0.75 0.5 2.5
seta3 ambar: 0 0 0 0.4 1.9 2
seta3 verde: 0 0 0 1 1.5 0
tracejado3 neutro: 1 1.5 0 0.4 1.9 2
```

## Achar

**$U$ gerado por $(1, 2, 0, 1)$ e $(0, 1, 1, 0)$.** Um vetor perpendicular aos dois é perpendicular a todas as misturas. Então basta impor **duas** condições:

### 1. As condições

$x + 2y + w = 0$ e $y + z = 0$

### 2. Livres

$z = s$ e $w = t$

### 3. Isole

$y = -s$, $x = 2s - t$

### 4. Base

$(2, -1, 1, 0)$ e $(-1, 0, 0, 1)$

É um [sistema homogêneo](/conceitos/sistemas-homogeneos): os geradores de $U$ viraram as **linhas**.

## As regras

| Fato | Escrita |
| --- | --- |
| dimensões se completam | $\dim U + \dim U^\perp = n$ |
| só o zero em comum | $U \cap U^\perp = \{\vec{0}\}$ |
| juntos, dão tudo | $U \oplus U^\perp = \mathbb{R}^n$ |
| complemento duas vezes | $(U^\perp)^\perp = U$ |

A terceira é a que mais se usa: **todo** vetor se parte, de um só jeito, em um pedaço em $U$ e outro em $U^\perp$. O primeiro é a [projeção](/conceitos/projecao-ortogonal).

> [!nao] Duas paredes não são complementares
>
> Uma parede e o chão se encontram em 90°, e mesmo assim não são complemento um do outro: a quina está **nos dois**, e não é perpendicular a si mesma. E $2 + 2 \neq 3$. O complemento do chão é uma **reta**.

## A ligação com matrizes

$A\vec{x} = \vec{0}$ diz que $\vec{x}$ é perpendicular a cada linha de $A$. Logo:

$$
\text{núcleo de } A = (\text{espaço linha})^\perp
$$

E, trocando $A$ por $A^T$, o núcleo de $A^T$ é o complemento do espaço **coluna**. São os [quatro subespaços](/conceitos/quatro-subespacos-fundamentais), em dois pares perpendiculares.

## Quando não há solução

Uma consequência elegante, a alternativa de Fredholm. $A\vec{x} = \vec{b}$ tem solução se $\vec{b}$ está no espaço coluna, isto é, se $\vec{b}$ é perpendicular a todo o núcleo de $A^T$. Para mostrar que um sistema é **impossível**, basta exibir **um** vetor $\vec{y}$ com $A^T\vec{y} = \vec{0}$ e $\vec{y} \cdot \vec{b} \neq 0$.

**$x + y = 1$, $x + y = 3$:** $\vec{y} = (1, -1)$ anula as linhas, e $\vec{y} \cdot \vec{b} = -2$. Impossível, com certificado.

> [!sim] No plano e no espaço
>
> O complemento da reta $ax + by = 0$ é a reta de direção $(a, b)$. O do plano $ax + by + cz = 0$ é a reta de $(a, b, c)$: a [normal](/conceitos/equacao-do-plano). Você já usava complementos sem o nome.

## Treine

**1.** Complemento do eixo $z$ no espaço.

> [!resposta] Ver a resposta
>
> O plano $xy$ inteiro.

**2.** $U$ tem dimensão 3 em $\mathbb{R}^7$. Dimensão de $U^\perp$?

> [!resposta] Ver a resposta
>
> $4$.

**3.** Complemento da reta de $(1, 2, 2)$.

> [!resposta] Ver a resposta
>
> O plano $x + 2y + 2z = 0$.
