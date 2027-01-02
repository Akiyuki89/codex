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

```conta
Mover $(3, 4)$: 5 para a direita, 2 para baixo
1 \cdot 3 + 0 \cdot 4 + 5 \cdot 1 = 8 | primeira linha da matriz vezes $(3, 4, 1)$
0 \cdot 3 + 1 \cdot 4 - 2 \cdot 1 = 2 | segunda linha: o $-2$ entra pelo 1
0 \cdot 3 + 0 \cdot 4 + 1 \cdot 1 = 1 | terceira linha: o 1 continua no fim
(8, 2, 1) | o ponto $(8, 2)$
```

> [!sim] A vantagem é juntar
>
> Gire, depois mova, depois estique: três matrizes. Multiplique as três **uma vez** e guarde uma só. Um milhão de pontos passam por ela, e não por três contas cada.

Por exemplo, girar 90° e depois mover 5 para a direita:

```conta
Juntar duas matrizes em uma
\begin{pmatrix} 1 & 0 & 5 \\ 0 & 1 & 0 \\ 0 & 0 & 1 \end{pmatrix} \begin{pmatrix} 0 & -1 & 0 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{pmatrix} | mover vezes girar: a da direita age primeiro
= \begin{pmatrix} 0 & -1 & 5 \\ 1 & 0 & 0 \\ 0 & 0 & 1 \end{pmatrix} | linha vezes coluna
(2, 1, 1) \to (-1 + 5,\; 2,\; 1) | aplique a matriz única
= (4, 2, 1) | em duas etapas: $(2, 1) \to (-1, 2) \to (4, 2)$. **Igual**
```

## Lugar ou direção?

O último número separa duas coisas que se escreviam igual:

| | Fim | Ao transladar |
| --- | --- | --- |
| ponto | $1$ | **anda** |
| vetor | $0$ | **não muda** |

Com 0 no fim, a coluna do deslocamento é multiplicada por zero. E faz sentido: a posição do carro muda quando ele anda, mas “para o norte” continua sendo norte.

```conta
A mesma matriz em uma direção
1 \cdot 3 + 0 \cdot 4 + 5 \cdot 0 = 3 | o 5 foi multiplicado por zero
0 \cdot 3 + 1 \cdot 4 - 2 \cdot 0 = 4 | o $-2$ também
(3, 4, 0) | a direção não mudou
```

As contas confirmam. Ponto menos ponto: $1 - 1 = 0$, um vetor. Ponto mais vetor: $1 + 0 = 1$, um ponto. Ponto mais ponto: $1 + 1 = 2$, que **não é** nenhum dos dois, a menos que você divida: aí é o [ponto médio](/conceitos/ponto-medio)!

## Voltar

**$(8, 6, 2)$ é que ponto?** Divida pelo último: $\frac{8}{2} = 4$ e $\frac{6}{2} = 3$. É o ponto $(4, 3)$.

> [!nao] Dividir não é opcional
>
> Depois de uma projeção o último número **não** é mais 1. Quem lê $(8, 6)$ direto desenha no lugar errado. É o erro mais comum de quem escreve o primeiro programa de 3D.

## O ponto no infinito

$(3, 2, 0,001)$ é $(3000, 2000)$, longe na direção $(3, 2)$. Com o último em zero, o ponto foi **para o infinito** naquela direção. Por isso a direção tem zero no fim: ela é um ponto infinitamente distante.

Nesse mundo ampliado, retas paralelas **se encontram**: em um ponto do infinito. Parece brincadeira, até você olhar para uma estrada reta e ver as bordas se juntarem no horizonte. É exatamente isso que a [perspectiva](/conceitos/projecao-em-perspectiva) desenha.

## Retas também ganham três números

A reta $ax + by + c = 0$ vira $(a, b, c)$, e “o ponto está na reta” vira um produto escalar: $(a, b, c) \cdot (x, y, 1) = 0$. Mais bonito: o cruzamento de duas retas é o [produto vetorial](/conceitos/produto-vetorial) delas.

Por quê? O ponto comum tem escalar zero com as **duas** retas, ou seja, é perpendicular aos dois trios. Quem faz isso é o produto vetorial.

**$x + y - 10 = 0$ e $x - y - 4 = 0$:**

```conta
O cruzamento sem sistema
(1, 1, -10) \times (1, -1, -4) | os três números de cada reta
1 \cdot (-4) - (-10)(-1) = -14 | tampe a primeira coluna
-(1 \cdot (-4) - (-10) \cdot 1) = -6 | tampe a segunda e troque o sinal
1 \cdot (-1) - 1 \cdot 1 = -2 | tampe a terceira
\left(\frac{-14}{-2}, \frac{-6}{-2}\right) = (7, 3) | divida pelo último número
```

Confira: $7 + 3 = 10$ e $7 - 3 = 4$.

## Treine

**1.** $(10, -5, 5)$ é que ponto?

> [!resposta] Ver a resposta
>
> Divida pelo último número: $\frac{10}{5} = 2$ e $\frac{-5}{5} = -1$.
>
> É o ponto $(2, -1)$.

**2.** $(4, 2, 1)$ e $(12, 6, 3)$ são o mesmo?

> [!resposta] Ver a resposta
>
> $(4, 2, 1)$ é o ponto $(4, 2)$.
>
> $(12, 6, 3)$: $\frac{12}{3} = 4$ e $\frac{6}{3} = 2$.
>
> **Sim**: o segundo é 3 vezes o primeiro.

**3.** Matriz que move 5 para a esquerda e 7 para cima: qual é a última coluna?

> [!resposta] Ver a resposta
>
> Esquerda é $h = -5$; para cima é $k = 7$.
>
> A última coluna é $(-5, 7, 1)$.
>
> Teste na origem: $(0, 0, 1)$ vira $(-5, 7, 1)$.
