> [!definicao]
>
> Em **coordenadas homogêneas**, o ponto $(x, y)$ se escreve $(x, y, 1)$, e em geral

$$
(X, Y, W) \;\text{ representa }\; \left(\frac{X}{W},\; \frac{Y}{W}\right)
$$

Com três dimensões, usam-se quatro números: $(x, y, z, 1)$.

> [!analogia] A receita para quantas pessoas?
>
> “6 ovos e 2 copos de leite” não diz muito. **Para quantas pessoas?** Se for para 2, são 3 ovos e 1 copo por pessoa. O último número é o divisor. $(6, 2, 2)$, $(3, 1, 1)$ e $(12, 4, 4)$ são a **mesma receita** em panelas diferentes.

```figura
titulo: Todos estes trios são o mesmo ponto
plano: -4 4.4 -2.4 4.6
altura: igual
eixos: nenhum
vista: 25 14
controle: k 0.3 2 1.6 0.1
leitura: ({1.5*k}, {k}, {k}) ÷ {k} = (1,5; 1)
eixos3 neutro: 3 3.6 3.8
superficie3 verde: u v 1 -1 2.4 -1 2.6
segmento3 lilas: 0 0 0 3 2 2
ponto3 ambar: 1.5 1 1
ponto3 lilas: 1.5*k k k
```

A folha verde está na altura $W = 1$: é o plano “de verdade”. Cada reta pela origem a fura em **um** ponto. Todos os trios dessa reta valem o mesmo ponto.

## O problema que isto resolve

Girar e esticar se fazem **multiplicando** por uma [matriz](/conceitos/rotacao-com-matrizes). Deslocar, não: é uma soma. Duas operações diferentes, e o encadeamento vira bagunça.

Com o 1 no fim, a soma se esconde na multiplicação:

$$
\begin{pmatrix} 1 & 0 & h \\ 0 & 1 & k \\ 0 & 0 & 1 \end{pmatrix} \begin{pmatrix} x \\ y \\ 1 \end{pmatrix} = \begin{pmatrix} x + h \\ y + k \\ 1 \end{pmatrix}
$$

O 1 do ponto “pega” o $h$ e o $k$ da última coluna e os soma.

> [!sim] A vantagem é juntar
>
> Gire, depois mova, depois estique: três matrizes. Multiplique as três **uma vez** e guarde uma só. Um milhão de pontos passam por ela, e não por três contas cada.

## Lugar ou direção?

O último número separa duas coisas que se escreviam igual:

| | Fim | Ao transladar |
| --- | --- | --- |
| ponto | $1$ | **anda** |
| vetor | $0$ | **não muda** |

Com 0 no fim, a coluna do deslocamento é multiplicada por zero. E faz sentido: a posição do carro muda quando ele anda, mas “para o norte” continua sendo norte.

As contas confirmam. Ponto menos ponto: $1 - 1 = 0$, um vetor. Ponto mais vetor: $1 + 0 = 1$, um ponto. Ponto mais ponto: $1 + 1 = 2$, que **não é** nenhum dos dois, a menos que você divida: aí é o [ponto médio](/conceitos/ponto-medio)!

## Voltar

**$(8, 6, 2)$ é que ponto?** Divida pelo último: $(4, 3)$.

> [!nao] Dividir não é opcional
>
> Depois de uma projeção o último número **não** é mais 1. Quem lê $(8, 6)$ direto desenha no lugar errado. É o erro mais comum de quem escreve o primeiro programa de 3D.

## O ponto no infinito

$(3, 2, 0,001)$ é $(3000, 2000)$, longe na direção $(3, 2)$. Com o último em zero, o ponto foi **para o infinito** naquela direção. Por isso a direção tem zero no fim: ela é um ponto infinitamente distante.

Nesse mundo ampliado, retas paralelas **se encontram**: em um ponto do infinito. Parece brincadeira, até você olhar para uma estrada reta e ver as bordas se juntarem no horizonte. É exatamente isso que a [perspectiva](/conceitos/projecao-em-perspectiva) desenha.

## Retas também ganham três números

A reta $ax + by + c = 0$ vira $(a, b, c)$, e “o ponto está na reta” vira um produto escalar: $(a, b, c) \cdot (x, y, 1) = 0$. Mais bonito: o cruzamento de duas retas é o [produto vetorial](/conceitos/produto-vetorial) delas.

**$x + y - 10 = 0$ e $x - y - 4 = 0$:** $(1, 1, -10) \times (1, -1, -4) = (-14, -6, -2)$. Divida por $-2$: $(7, 3)$. Sem resolver sistema.

## Treine

**1.** $(10, -5, 5)$ é que ponto?

> [!resposta] Ver a resposta
>
> $(2, -1)$.

**2.** $(4, 2, 1)$ e $(12, 6, 3)$ são o mesmo?

> [!resposta] Ver a resposta
>
> **Sim**: o segundo é 3 vezes o primeiro.

**3.** Matriz que move 5 para a esquerda e 7 para cima: qual é a última coluna?

> [!resposta] Ver a resposta
>
> $(-5, 7, 1)$.
