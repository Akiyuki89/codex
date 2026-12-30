> [!definicao]
>
> Multiplicar duas matrizes $n \times n$ pela definição faz $n^3$ multiplicações. Existem caminhos com **menos**, e truques de ordem que não mudam a resposta.

> [!analogia] A viagem em grupo
>
> Oito pessoas precisam de oito passagens. Alguém descobre um jeito de ir com sete, combinando as bagagens. Economiza uma. Parece pouco. Mas se cada passageiro for, ele mesmo, um grupo de oito, e assim por diante, a economia se **multiplica** em cada nível.

```figura
titulo: O custo cresce, e a diferença também
plano: 0 10 0 1000
altura: 300
eixos: xy
controle: n 1 10 8 1
leitura: tamanho 2^{n}: Strassen faz {100*(7/8)^n}% das multiplicações da escola
curva erro: x^3 | n³ @ 7 520
curva verde: x^2.807 | Strassen @ 9 300
curva neutro: x^2 | n² @ 8.8 140
```

## Primeiro, a ordem dos parênteses

$ABC$ dá o mesmo de qualquer jeito, mas não **custa** o mesmo. Multiplicar $(p \times q)$ por $(q \times r)$ custa $pqr$.

**$A$: $10 \times 1000$, $B$: $1000 \times 5$, $C$: $5 \times 500$.**

### 1. (AB)C

$10 \cdot 1000 \cdot 5 + 10 \cdot 5 \cdot 500 = 75.000$

### 2. A(BC)

$1000 \cdot 5 \cdot 500 + 10 \cdot 1000 \cdot 500 = 7.500.000$

### 3. Compare

**100 vezes** mais caro

> [!sim] Vetor no fim? Comece por ele
>
> $ABC\vec{x}$: faça $C\vec{x}$, depois $B$, depois $A$. Nunca sai uma matriz no caminho. Só essa mania já economiza mais que qualquer algoritmo esperto.

## Strassen: sete em vez de oito

Para $2 \times 2$, a escola usa 8 multiplicações. Em 1969, Volker Strassen mostrou que **7** bastam:

$$
\begin{aligned} m_1 &= (a + d)(e + h) \\ m_2 &= (c + d)e \\ m_3 &= a(f - h) \\ m_4 &= d(g - e) \\ m_5 &= (a + b)h \\ m_6 &= (c - a)(e + f) \\ m_7 &= (b - d)(g + h) \end{aligned}
$$

E as quatro casas da resposta:

$$
\begin{aligned} \text{linha 1:}\; & m_1 + m_4 - m_5 + m_7, \\ & m_3 + m_5 \\ \text{linha 2:}\; & m_2 + m_4, \\ & m_1 - m_2 + m_3 + m_6 \end{aligned}
$$

Ele nunca troca a ordem de um produto. Por isso as letras podem ser **[blocos](/conceitos/matrizes-em-blocos)**, matrizes também. Aplique dentro de si mesmo: em tamanho $n$, são cerca de $n^{2,81}$ multiplicações.

| $n$ | Escola | Strassen |
| --- | --- | --- |
| 1.024 | 1,07 bilhão | 0,28 bilhão |

> [!nao] Mais rápido no papel
>
> São mais somas, mais memória e um pouco mais de erro de arredondamento. Só compensa em matrizes de centenas ou milhares de linhas, e parando a recursão antes de chegar ao $2 \times 2$.

## O recorde

O expoente vem caindo desde então: está perto de $2,37$. Mas esses métodos só ganhariam em matrizes que não cabem no universo. Ninguém sabe se dá para chegar a $2$. É um dos grandes problemas em aberto da computação.

## O que acelera de verdade

A memória é lenta, e a conta é rápida. Programas bons partem as matrizes em **blocos** que cabem na memória próxima do processador, e fazem todos os produtos daquele bloco antes de buscar outro. São os mesmos $n^3$ produtos, dezenas de vezes mais rápido. E uma placa de vídeo faz milhares ao mesmo tempo, que é o motivo de a inteligência artificial depender delas.

## Treine

**1.** Custo de $(20 \times 30)(30 \times 40)$.

> [!resposta] Ver a resposta
>
> $24.000$.

**2.** Melhor ordem para $A_{2 \times 100}B_{100 \times 3}C_{3 \times 50}$.

> [!resposta] Ver a resposta
>
> $(AB)C$: $600 + 300 = 900$.

**3.** Com $n$ dobrado, quantas vezes mais custa a escola? E Strassen?

> [!resposta] Ver a resposta
>
> $8$ e $7$.
