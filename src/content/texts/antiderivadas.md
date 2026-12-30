> [!definicao]
>
> Uma **antiderivada**, ou **primitiva**, de $f$ é uma função $F$ cuja derivada é $f$. O conjunto de todas elas é a **integral indefinida**:

$$
\int f(x)\, dx = F(x) + C \quad\Leftrightarrow\quad F'(x) = f(x)
$$

> [!analogia] O jogo da resposta
>
> No jogo comum, dão a pergunta e você responde. Aqui dão a **resposta**, e você descobre a pergunta. “A derivada deu $2x$. Qual era a função?” $x^2$. Mas podia ser $x^2 + 5$, ou $x^2 - 100$. Alguém apagou o número solto, e a derivada não guarda essa informação.

```figura
titulo: Todas têm a mesma inclinação em cada x
plano: -3 3 -3 7
altura: 280
controle: C -2 3 0 0.5
leitura: F(x) = x² + {C}   e a derivada é sempre 2x
curva neutro: x^2-2
curva neutro: x^2+1
curva neutro: x^2+3
curva verde: x^2+C
segmento ambar: 0.5 C 1.5 C+2
ponto ambar: 1 1+C
```

## O “mais C”

Constantes têm derivada zero. Então, se $F$ serve, $F + 1$, $F - 7$ e $F + \pi$ também servem. E **não há outras**: duas funções com a mesma derivada diferem por uma constante, pelo [teorema do valor médio](/conceitos/teorema-do-valor-medio).

> [!nao] Esquecer o + C
>
> Sem ele, você deu **uma** resposta para uma pergunta que tem infinitas. Em equações diferenciais, esquecer o $C$ joga fora justamente a parte que se ajusta ao problema.

## A regra da potência, ao contrário

Derivar: desce o expoente e tira 1. Para voltar, faça o **contrário, na ordem contrária**: some 1 e **divida**.

$$
\int x^n\, dx = \frac{x^{n + 1}}{n + 1} + C \qquad (n \neq -1)
$$

| Integral | Conta | Resposta |
| --- | --- | --- |
| $\int x^3\, dx$ | expoente 4, divide por 4 | $\frac{x^4}{4} + C$ |
| $\int 1\, dx$ | $x^0$ vira $x^1$ | $x + C$ |
| $\int \sqrt{x}\, dx$ | $\frac{1}{2} + 1 = \frac{3}{2}$ | $\frac{2}{3}x^{\frac{3}{2}} + C$ |
| $\int \frac{1}{x^2}\, dx$ | $-2 + 1 = -1$ | $-\frac{1}{x} + C$ |

> [!atencao] E se n for −1?
>
> A regra dividiria por zero. O caso é especial: $\int \frac{1}{x}\, dx = \ln\lvert x \rvert + C$.

## Um exemplo inteiro

**$\int (6x^2 - 4x + 5)\, dx$.** Termo a termo:

$$
6 \cdot \frac{x^3}{3} - 4 \cdot \frac{x^2}{2} + 5x + C = 2x^3 - 2x^2 + 5x + C
$$

> [!sim] A prova dos nove
>
> Derive a resposta: $6x^2 - 4x + 5$. Voltou ao começo, está certo. Integral é a única parte do Cálculo em que você **sempre** consegue conferir sozinho.

## Descobrir o C

Basta **um** ponto conhecido.

**$f'(x) = 3x^2$ e $f(2) = 11$. Quem é $f$?**

### 1. Antiderive

$f(x) = x^3 + C$

### 2. Use o ponto

$8 + C = 11$

### 3. Resolva

$C = 3$

### 4. Escreva

$f(x) = x^3 + 3$

## Movimento: duas voltas

Uma pedra é solta de 45 m. A aceleração é $-10$. Ache a posição.

$$
v(t) = \int -10\, dt = -10t + C_1
$$

Solta, a velocidade começa em 0: $C_1 = 0$. Mais uma vez:

$$
s(t) = \int -10t\, dt = -5t^2 + C_2
$$

Começa em 45: $C_2 = 45$. Então $s(t) = 45 - 5t^2$, e ela chega ao chão em $t = 3$ s.

Cada constante tem um **significado**: a velocidade inicial e a posição inicial.

## O que não funciona

> [!nao] Integral do produto não é o produto das integrais
>
> $\int x \cdot x\, dx = \frac{x^3}{3}$, e não $\frac{x^2}{2} \cdot \frac{x^2}{2}$. Para produtos, abra a conta ou use [partes](/conceitos/integracao-por-partes).

## Indo mais fundo: nem toda função tem fórmula para a volta

Derivar é mecânico: sempre há uma regra. Antiderivar é um **quebra-cabeça**, e alguns não têm solução com as funções conhecidas. Estas três parecem inocentes:

$$
\int e^{-x^2}\, dx \qquad \int \frac{\operatorname{sen} x}{x}\, dx \qquad \int \sqrt{1 + x^3}\, dx
$$

A antiderivada **existe**: basta acumular a área embaixo da curva. O que não existe é uma fórmula dela feita de potências, exponenciais, logaritmos e funções trigonométricas. Isso foi provado no século XIX, por **Liouville**.

E a primeira é a **curva do sino**, a mais importante da estatística. Como não há fórmula, criou-se uma tabela, impressa no fim dos livros por gerações. É só uma função com nome próprio, como o seno já foi um dia.

## Treine

**1.** $\int (4x^3 + 2)\, dx$

> [!resposta] Ver a resposta
>
> $x^4 + 2x + C$.

**2.** $\int \frac{x^2 + 1}{x}\, dx$

> [!resposta] Ver a resposta
>
> $\int \left(x + \frac{1}{x}\right) dx = \frac{x^2}{2} + \ln\lvert x \rvert + C$.

**3.** $f'(x) = 2x - 1$ e $f(0) = 4$. Ache $f(3)$.

> [!resposta] Ver a resposta
>
> $f(x) = x^2 - x + 4$, então $f(3) = 10$.
