> [!definicao]
>
> A **reflexão com deslizamento** é refletir em uma reta e, em seguida, transladar em uma direção **paralela** a ela.

> [!analogia] Pegadas na areia
>
> Olhe a trilha de alguém andando. O pé esquerdo é o direito **virado** no espelho e **adiantado** de um passo. Nem só espelho, nem só translação: os dois ao mesmo tempo. Quem anda na praia desenha uma reflexão com deslizamento a cada passo.

```figura
titulo: Andar é refletir e deslizar
plano: -1 13 -3 3
altura: igual
eixos: nenhum
passo: Uma pegada.
segmento neutro: -1 0 13 0
poligono verde: 0 0.6 1.6 0.5 2.2 1 1.6 1.5 0.2 1.3
passo: Reflita na linha do caminho.
segmento neutro: -1 0 13 0
poligono verde: 0 0.6 1.6 0.5 2.2 1 1.6 1.5 0.2 1.3
poligono neutro: 0 -0.6 1.6 -0.5 2.2 -1 1.6 -1.5 0.2 -1.3
passo: E deslize um passo.
segmento neutro: -1 0 13 0
poligono verde: 0 0.6 1.6 0.5 2.2 1 1.6 1.5 0.2 1.3
poligono lilas: 3 -0.6 4.6 -0.5 5.2 -1 4.6 -1.5 3.2 -1.3
passo: Repita, e a trilha segue.
segmento neutro: -1 0 13 0
poligono verde: 0 0.6 1.6 0.5 2.2 1 1.6 1.5 0.2 1.3
poligono lilas: 3 -0.6 4.6 -0.5 5.2 -1 4.6 -1.5 3.2 -1.3
poligono verde: 6 0.6 7.6 0.5 8.2 1 7.6 1.5 6.2 1.3
poligono lilas: 9 -0.6 10.6 -0.5 11.2 -1 10.6 -1.5 9.2 -1.3
```

## Em coordenadas

Espelho no eixo $x$, passo $d$: $(x, y) \to (x + d,\; -y)$. Espelho em $y = k$: $(x + d,\; 2k - y)$.

**Leve $(1, 5)$ com espelho em $y = 2$ e passo 4.**

### 1. Reflita

$(1, -1)$

### 2. Deslize

$(5, -1)$

### 3. Na outra ordem

$(5, 5) \to (5, -1)$ ✓: igual

## O que ela tem de próprio

- **Ninguém fica parado**, ao contrário da reflexão e da rotação.
- Uma **reta** fica no lugar (o espelho), mas os pontos dela andam.
- Duas vezes seguidas: $(x + 2d, y)$, uma translação pura.
- É **inversa**: vira a figura do avesso.

## Achar o espelho escondido

Dadas uma figura e a cópia virada, onde está o eixo? **Os meios dos segmentos $PP'$ estão todos nele.** Pegue dois pontos, ache os meios e ligue.

**$A(0, 1) \to A'(4, 3)$ e $B(0, 0) \to B'(5, 3)$:** meios $(2, 2)$ e $(2,5;\; 1,5)$. O eixo é $x + y = 4$.

Confira: refletir $(0, 0)$ nesse eixo dá $(4, 4)$, e daí até $(5, 3)$ é o passo $(1, -1)$, **paralelo** ao eixo ✓. Com $A$: $(3, 4)$, mais $(1, -1)$, dá $(4, 3)$ ✓.

> [!nao] E se o passo não é paralelo?
>
> Refletir e transladar em direção **qualquer** também dá uma reflexão com deslizamento. A parte do vetor perpendicular ao espelho só empurra o espelho, pela metade dela. Se não sobra parte paralela, é uma reflexão comum.

> [!sim] Folhas e frisos
>
> Folhas que nascem alternadas no ramo, a borda de um zíper, a trança de um cesto, um friso grego: todos têm essa simetria. Dos 7 tipos possíveis de friso, quem os classifica olha primeiro para ela.

## Treine

**1.** $(2, 3)$ com espelho no eixo $x$ e passo 5.

> [!resposta] Ver a resposta
>
> $(7, -3)$.

**2.** Quatro passos de uma pessoa que anda 0,7 m por passo. Que movimento?

> [!resposta] Ver a resposta
>
> Translação de $2,8$ m: número **par**.

**3.** Refletir em $y = 0$ e transladar por $(0, 6)$.

> [!resposta] Ver a resposta
>
> Reflexão comum em $y = 3$.
