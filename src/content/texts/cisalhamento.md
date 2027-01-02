> [!definicao]
>
> O **cisalhamento** horizontal de fator $k$ desloca cada ponto na direção $x$, na medida da sua **altura**:

$$
\begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} x + ky \\ y \end{pmatrix}
$$

> [!analogia] O baralho na mesa
>
> Uma pilha de cartas bem alinhada. Empurre o topo para a direita com a mão. A carta de baixo fica, a do meio anda um pouco, a de cima anda mais. A pilha ficou **torta**. Mas é o mesmo baralho, com a mesma altura e o mesmo volume.

```figura
titulo: Empurre a pilha
plano: -3 5.4 -0.8 3.6
altura: igual
controle: k -1.5 1.5 0.75 0.25
leitura: fator {k}: na altura 1 anda {k}, na altura 3 anda {3*k}
poligono neutro: 0 0 2 0 2 3 0 3
poligono verde: 0 0 2 0 2+3*k 3 3*k 3
segmento neutro: k 1 2+k 1
segmento neutro: 2*k 2 2+2*k 2
seta ambar: 0 0 1 0
seta lilas: 0 0 k 1
```

## Ler a matriz

- Coluna 1: $(1, 0)$. A seta horizontal **não se mexe**.
- Coluna 2: $(k, 1)$. A vertical deitou, mas continua na altura 1.

O vertical é o par: $\begin{pmatrix} 1 & 0 \\ k & 1 \end{pmatrix}$, em que o $x$ manda o $y$ subir.

> [!nao] O k de cima é horizontal
>
> $k$ na linha de cima mexe no $x$. Confira com a conta, e não com a posição visual da letra.

```conta
As duas em $(2, 3)$, com $k = 2$
\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 2 \\ 3 \end{pmatrix} = \begin{pmatrix} 8 \\ 3 \end{pmatrix} | horizontal: $2 + 2 \cdot 3 = 8$. Andou 6 para o lado, na mesma altura
\begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix}\begin{pmatrix} 2 \\ 3 \end{pmatrix} = \begin{pmatrix} 2 \\ 7 \end{pmatrix} | vertical: $2 \cdot 2 + 3 = 7$. Subiu 4, no mesmo $x$
```

## Um exemplo

**Leve o retângulo de cantos $(0, 0)$, $(4, 0)$, $(4, 2)$, $(0, 2)$ com $k = 1,5$.**

### 1. Base

Altura 0: não anda

### 2. Topo

Altura 2: anda $1,5 \cdot 2 = 3$

### 3. Novos cantos

$(7, 2)$ e $(3, 2)$

### 4. Área

Base 4, altura 2: **8**, como antes

---

```conta
Os quatro cantos, um a um
(0, 0) \;\to\; (0 + 1,5 \cdot 0, \; 0) = (0, 0) | altura 0: fica
(4, 0) \;\to\; (4 + 1,5 \cdot 0, \; 0) = (4, 0) | altura 0: fica
(4, 2) \;\to\; (4 + 1,5 \cdot 2, \; 2) = (7, 2) | altura 2: anda 3
(0, 2) \;\to\; (0 + 1,5 \cdot 2, \; 2) = (3, 2) | altura 2: anda 3
4 \cdot 2 - 0 \cdot 3 = 8 | a área pelo determinante dos lados $(4, 0)$ e $(3, 2)$
```

A área de um paralelogramo é base vezes altura, e nenhuma mudou. Por isso $\det = 1$.

Em geral: $\begin{vmatrix} 1 & k \\ 0 & 1 \end{vmatrix} = 1 \cdot 1 - k \cdot 0 = 1$, seja qual for o $k$.

## Já apareceu antes

$\begin{pmatrix} 1 & 0 \\ -3 & 1 \end{pmatrix}$ é a [matriz elementar](/conceitos/matrizes-elementares) da jogada $L_2 \to L_2 - 3L_1$. Escalonar é **cisalhar** até a figura ficar alinhada com os eixos. Fica claro por que essa jogada não altera o [determinante](/conceitos/determinante-por-escalonamento).

## Juntar e desfazer

Dois cisalhamentos no mesmo sentido se somam:

$$
\begin{pmatrix} 1 & a \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & b \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & a + b \\ 0 & 1 \end{pmatrix}
$$

```conta
Por que os fatores somam
1 \cdot 1 + a \cdot 0 = 1 | linha 1 com coluna 1
1 \cdot b + a \cdot 1 = a + b | linha 1 com coluna 2: aqui aparece a soma
0 \cdot 1 + 1 \cdot 0 = 0 | linha 2 com coluna 1
0 \cdot b + 1 \cdot 1 = 1 | linha 2 com coluna 2
```

E para desfazer, $-k$. Empurrar de volta: com $a = k$ e $b = -k$, a soma é $0$, e sobra a identidade. Em um ponto: $(2, 3) \to (8, 3)$ com $k = 2$, e $(8 - 2 \cdot 3, \; 3) = (2, 3)$ com $k = -2$.

> [!sim] Girar com três empurrões
>
> Toda rotação menor que 180° é a composição de **três** cisalhamentos: horizontal, vertical, horizontal. Computadores antigos giravam imagens assim, porque empurrar uma linha inteira de pontos é muito rápido.

```conta
90° em três empurrões
\begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix} \quad \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} \quad \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix} | horizontal $-1$, vertical $+1$, horizontal $-1$
(3, 1) \;\to\; (3 - 1, \; 1) = (2, 1) | o $x$ perde o $y$
(2, 1) \;\to\; (2, \; 1 + 2) = (2, 3) | o $y$ ganha o $x$
(2, 3) \;\to\; (2 - 3, \; 3) = (-1, 3) | o $x$ perde o $y$ de novo
(3, 1) \;\to\; (-1, 3) | é exatamente o giro de 90°
```

## Onde ele está

- **Itálico falso:** quando a fonte não tem itálico, o programa cisalha as letras normais.
- **Terremotos:** as ondas mais destrutivas empurram o chão de lado, em camadas. O nome é o mesmo.
- **Tesoura:** corta por cisalhamento, com duas lâminas empurrando em sentidos opostos.
- **Sombras em desenho:** a sombra de um muro no chão é ele, achatado e cisalhado.

## O teimoso

O cisalhamento é o exemplo clássico de matriz que **não** se [diagonaliza](/conceitos/quando-da-para-diagonalizar). Só uma direção fica no lugar, a horizontal, e faltaria outra para montar uma base. Guarde $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ na memória: ela aparece em toda prova sobre [autovetores](/conceitos/autovalores-e-autovetores).

```conta
Procurar direções que não giram
(x + y, \; y) = \lambda(x, y) | a imagem é um múltiplo do próprio vetor?
y = \lambda y | a segunda casa: ou $\lambda = 1$, ou $y = 0$
\lambda = 1: \; x + y = x \;\Rightarrow\; y = 0 | no primeiro caso, também sai $y = 0$
(x, 0) | só a **horizontal**, nos dois casos
```

## Treine

**1.** Imagem de $(2, 5)$ com $k = 2$, horizontal.

> [!resposta] Ver a resposta
>
> O $x$ anda $k$ vezes a altura: $2 + 2 \cdot 5 = 12$. A altura fica 5.
>
> $(12, 5)$.

**2.** Que pontos não se mexem?

> [!resposta] Ver a resposta
>
> Não se mexer é $(x + ky, \; y) = (x, y)$, ou seja, $ky = 0$.
>
> Com $k \neq 0$, sobra $y = 0$: os de altura zero, o eixo $x$ inteiro.

**3.** Matriz que leva $(1, 0)$ em $(1, 4)$ e deixa $(0, 1)$ parado.

> [!resposta] Ver a resposta
>
> Os destinos são as colunas: $(1, 4)$ e $(0, 1)$.
>
> $$
> \begin{pmatrix} 1 & 0 \\ 4 & 1 \end{pmatrix}
> $$
>
> $(x, y) \to (x, \; 4x + y)$: cisalhamento vertical.
