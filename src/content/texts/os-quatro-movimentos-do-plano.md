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

## Por que só quatro

**Teorema dos três espelhos.** Leve $A$ a $A'$ com um espelho (a [mediatriz](/conceitos/mediatriz-e-bissetriz)). Ajuste $B$ com outro, que passe por $A'$. Falta $C$: ou já está certo, ou um último espelho por $A'$ e $B'$ resolve. **No máximo três**. E então:

| Espelhos | Dá |
| --- | --- |
| 1 | reflexão |
| 2 paralelos | translação |
| 2 cruzados | rotação |
| 3 | reflexão ou deslizamento |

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
> **Rotação** em torno dele (ou nada).

**2.** Rotação de 90° seguida de reflexão. Direta ou inversa?

> [!resposta] Ver a resposta
>
> **Inversa**.

**3.** Cinco espelhos seguidos. Dá para fazer com quantos?

> [!resposta] Ver a resposta
>
> Com 1 ou 3.
