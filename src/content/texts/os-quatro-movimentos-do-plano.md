> [!definicao]
>
> Toda [isometria](/conceitos/isometrias) do plano é **uma** destas quatro:

| | Tem ponto parado | Não tem |
| --- | --- | --- |
| **direta** | rotação | translação |
| **inversa** | reflexão | deslizamento |

> [!analogia] Dois L na mesa
>
> Jogue dois L iguais de papelão na mesa, de qualquer jeito. Você sempre leva um até o outro com **um só** movimento: ou um deslize, ou um giro com o alfinete certo. Se um deles caiu virado, com um espelho, ou um espelho e um deslize. Nunca precisa de mais.

```figura
titulo: Que movimento foi?
plano: -1 12 -1.4 6.4
altura: igual
eixos: nenhum
passo: Mesma posição, outro lugar: translação.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 3 0 3
poligono verde: 6 2 8 2 8 2.8 6.8 2.8 6.8 5 6 5
seta lilas: 0 3 6 5
passo: Inclinou, sem virar: rotação, em torno do ponto âmbar.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 3 0 3
poligono verde: 8 0 8 2 7.2 2 7.2 0.8 5 0.8 5 0
ponto ambar: 4 4
passo: Virou, e a linha âmbar é o espelho entre os dois: reflexão.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 3 0 3
poligono verde: 8 0 6 0 6 0.8 7.2 0.8 7.2 3 8 3
segmento ambar: 4 -1 4 5
passo: Virou e adiantou: reflexão com deslizamento.
poligono neutro: 0 0 2 0 2 0.8 0.8 0.8 0.8 3 0 3
poligono verde: 8 2.4 6 2.4 6 3.2 7.2 3.2 7.2 5.4 8 5.4
segmento ambar: 4 -1 4 6
```

## O teste, em duas perguntas

### 1. Virou do avesso?

ande $A \to B \to C$ nas duas. O sentido da volta trocou? É inversa

### 2. Se é direta

os lados continuam paralelos? **translação**. Se não, **rotação**

### 3. Se é inversa

o segmento $PP'$ é perpendicular à linha dos meios? **reflexão**. Se não, **deslizamento**

## Em números

$$
\vec{x}\,' = Q\vec{x} + \vec{b}
$$

- $\det Q = 1$ e $Q = I$: translação.
- $\det Q = 1$ e $Q \neq I$: rotação. O centro resolve $(I - Q)\vec{c} = \vec{b}$.
- $\det Q = -1$: olhe a parte de $\vec{b}$ ao longo do espelho. Zero, reflexão. Senão, deslizamento.

**$x' = -y + 8$, $y' = x$:** $Q$ é o giro de 90°. Centro: $c_1 + c_2 = 8$ e $c_2 = c_1$. $C = (4, 4)$ ✓: é a figura.

```conta
O centro do giro
x = -y + 8 \qquad y = x | no centro, o ponto é igual à imagem
x = -x + 8 | troque o $y$ por $x$
x = 4,\; y = 4 | o alfinete
(4, 4) \to (-4 + 8,\; 4) = (4, 4) | confira: ele não sai do lugar
```

E um caso com avesso, **$x' = y + 3$, $y' = x + 1$**:

```conta
Reflexão ou deslizamento?
\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}: \quad \det = -1 | virou do avesso; é o espelho $y = x$
\vec{b} = (3, 1) | o deslocamento
\vec{b} \cdot (1, 1) = 4 \neq 0 | tem parte **ao longo** do espelho: deslizamento
\frac{4}{2}(1, 1) = (2, 2) | essa parte: é o passo
(3, 1) - (2, 2) = (1, -1) | o resto só empurra o espelho
\left(\tfrac{x + y + 3}{2},\; \tfrac{y + x + 1}{2}\right) | os meios: todos em $y = x - 1$, o eixo
```

## Por que só quatro

**Teorema dos três espelhos.** Leve $A$ a $A'$ com um espelho (a [mediatriz](/conceitos/mediatriz-e-bissetriz)). Ajuste $B$ com outro, que passe por $A'$. Falta $C$: ou já está certo, ou um último espelho por $A'$ e $B'$ resolve. **No máximo três**. E então:

| Espelhos | Dá |
| --- | --- |
| 1 | reflexão |
| 2 paralelos | translação |
| 2 cruzados | rotação |
| 3 | reflexão ou deslizamento |

Veja o teorema funcionando no giro de cima, com $A(0, 0) \to (8, 0)$, $B(2, 0) \to (8, 2)$ e $C(0, 3) \to (5, 0)$:

```conta
Dois espelhos bastam para ele
x = 4: \quad A(0, 0) \to (8, 0) | a mediatriz de $AA'$ acerta o $A$
B(2, 0) \to (6, 0) \qquad C(0, 3) \to (8, 3) | o primeiro espelho leva os outros para cá
(6, 0) \to (8, 2): \quad \text{espelho } x + y = 8 | passa por $(8, 0)$, e por isso não estraga o $A$
(8, 3) \to (8 - 3,\; 8 - 8) = (5, 0) | nesse espelho, $(x, y)$ vira $(8 - y,\; 8 - x)$: o $C$ **já** caiu no lugar
```

Dois espelhos que se cruzam: é uma rotação. Eles se cruzam em $x = 4$ e $x + y = 8$, no ponto $(4, 4)$: o centro. O ângulo entre eles é 45°, e o giro é o dobro, 90°.

> [!nao] Direta tem número par de espelhos
>
> Cada espelho vira a figura. Dois, desviram. Por isso nenhuma sequência de giros e deslizes, por mais longa, faz uma luva direita servir na mão esquerda.

## No espaço

São **seis**: as versões 3D dessas quatro, mais o **parafuso** (girar e avançar no eixo) e a rotação com reflexão. O teorema de Chasles: todo movimento de um corpo sólido, sem espelho, é um parafuso. Um braço de robô é programado com isso.

> [!sim] Escher
>
> O artista holandês enchia cadernos com peixes e lagartos que se encaixam, anotando ao lado de cada desenho quais dos quatro movimentos o repetiam. Sem saber, refez a classificação dos [cristalógrafos](/conceitos/mosaicos).

## Treine

**1.** Uma isometria direta deixa $(3, 3)$ parado. O que é?

> [!resposta] Ver a resposta
>
> Direta com ponto parado: na tabela, **rotação**.
>
> Ou nada, se todos os pontos ficaram parados.

**2.** Rotação de 90° seguida de reflexão. Direta ou inversa?

> [!resposta] Ver a resposta
>
> Rotação: $\det = 1$. Reflexão: $\det = -1$.
>
> O produto é $1 \cdot (-1) = -1$: **inversa**.

**3.** Cinco espelhos seguidos. Dá para fazer com quantos?

> [!resposta] Ver a resposta
>
> Cinco é ímpar: o resultado é inverso.
>
> No máximo três bastam, e o número tem de continuar ímpar.
>
> Com **1 ou 3**.
