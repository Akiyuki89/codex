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

```conta
Por que não há outras
F' = f \quad \text{e} \quad G' = f | suponha duas antiderivadas da mesma função
(G - F)' = G' - F' = f - f = 0 | a diferença entre elas tem derivada zero em todo ponto
G - F = C | quem nunca sobe nem desce é constante
G = F + C | logo, toda antiderivada é a primeira mais um número
```

Com números: $x^2 + 5$ e $x^2 - 100$ têm derivada $2x$. A diferença entre elas é $105$, sempre a mesma, em qualquer $x$.

> [!nao] Esquecer o + C
>
> Sem ele, você deu **uma** resposta para uma pergunta que tem infinitas. Em equações diferenciais, esquecer o $C$ joga fora justamente a parte que se ajusta ao problema.

## A regra da potência, ao contrário

Derivar: desce o expoente e tira 1. Para voltar, faça o **contrário, na ordem contrária**: some 1 e **divida**.

$$
\int x^n\, dx = \frac{x^{n + 1}}{n + 1} + C \qquad (n \neq -1)
$$

```conta
De onde vem a regra
(x^{n+1})' = (n + 1)\,x^{n} | derive $x^{n+1}$: o expoente desce e perde 1
\frac{(x^{n+1})'}{n + 1} = x^n | divida os dois lados por $n + 1$, que não pode ser zero
\left(\frac{x^{n+1}}{n + 1}\right)' = x^n | dividir por um número pode ser feito antes de derivar
\int x^n\, dx = \frac{x^{n+1}}{n + 1} + C | leia ao contrário: achamos quem tem derivada $x^n$
```

```conta
Com números: $\int x^3\, dx$
3 + 1 = 4 | some 1 ao expoente
\int x^3\, dx = \frac{x^4}{4} + C | divida pelo expoente novo
\left(\frac{x^4}{4}\right)' = \frac{4x^3}{4} = x^3 | prova real: o 4 que desce cancela o 4 de baixo
```

| Integral | Conta | Resposta |
| --- | --- | --- |
| $\int x^3\, dx$ | expoente 4, divide por 4 | $\frac{x^4}{4} + C$ |
| $\int 1\, dx$ | $x^0$ vira $x^1$ | $x + C$ |
| $\int \sqrt{x}\, dx$ | $\frac{1}{2} + 1 = \frac{3}{2}$ | $\frac{2}{3}x^{\frac{3}{2}} + C$ |
| $\int \frac{1}{x^2}\, dx$ | $-2 + 1 = -1$ | $-\frac{1}{x} + C$ |

As duas últimas linhas da tabela, com todos os passos:

```conta
$\int \sqrt{x}\, dx$
\sqrt{x} = x^{\frac{1}{2}} | raiz quadrada é expoente $\frac{1}{2}$
\frac{1}{2} + 1 = \frac{3}{2} | some 1 ao expoente
\frac{x^{\frac{3}{2}}}{\frac{3}{2}} = \frac{2}{3}x^{\frac{3}{2}} | dividir por $\frac{3}{2}$ é multiplicar por $\frac{2}{3}$
\left(\frac{2}{3}x^{\frac{3}{2}}\right)' = \frac{2}{3} \cdot \frac{3}{2}\,x^{\frac{1}{2}} = \sqrt{x} | prova real: as frações se cancelam
```

```conta
$\int \frac{1}{x^2}\, dx$
\frac{1}{x^2} = x^{-2} | quem está embaixo sobe com o expoente negativo
-2 + 1 = -1 | some 1 ao expoente
\frac{x^{-1}}{-1} = -\frac{1}{x} | divida por $-1$: troca o sinal
\left(-x^{-1}\right)' = -(-1)\,x^{-2} = \frac{1}{x^2} | prova real: menos com menos dá mais
```

> [!atencao] E se n for −1?
>
> A regra dividiria por zero. O caso é especial: $\int \frac{1}{x}\, dx = \ln\lvert x \rvert + C$.

```conta
Por que $\frac{1}{x}$ dá logaritmo (para $x > 0$)
e^{\ln x} = x | $\ln x$ é o expoente que leva $e$ até $x$
e^{\ln x} \cdot (\ln x)' = 1 | derive os dois lados; na esquerda, regra da cadeia
x \cdot (\ln x)' = 1 | troque $e^{\ln x}$ por $x$, pela primeira linha
(\ln x)' = \frac{1}{x} | divida por $x$
\int \frac{1}{x}\, dx = \ln x + C | leia ao contrário
```

## Um exemplo inteiro

**$\int (6x^2 - 4x + 5)\, dx$.** Cada termo tem a sua conta.

```conta
Termo a termo
\int 6x^2\, dx = 6 \cdot \frac{x^3}{3} = 2x^3 | o 6 espera do lado de fora; expoente 2 vira 3
\int 4x\, dx = 4 \cdot \frac{x^2}{2} = 2x^2 | $x$ é $x^1$: o expoente vira 2
\int 5\, dx = 5x | quem tem derivada 5 é $5x$
2x^3 - 2x^2 + 5x + C | junte, com os sinais de antes, e um $C$ só no fim
```

```conta
A prova real
(2x^3)' = 6x^2 | $2 \cdot 3 = 6$
(-2x^2)' = -4x | $-2 \cdot 2 = -4$
(5x)' = 5 \qquad (C)' = 0 | a constante some
6x^2 - 4x + 5 | voltou à função do começo
```

> [!sim] A prova dos nove
>
> Derivar a resposta tem que devolver a função do começo. Integral é a única parte do Cálculo em que você **sempre** consegue conferir sozinho.

## Descobrir o C

Um ponto conhecido resolve.

**$f'(x) = 3x^2$ e $f(2) = 11$. Quem é $f$?**

### 1. Antiderive

$f(x) = x^3 + C$

### 2. Use o ponto

$8 + C = 11$

### 3. Resolva

$C = 3$

### 4. Escreva

$f(x) = x^3 + 3$

Confira as duas pistas: $f(2) = 8 + 3 = 11$ e $f'(x) = 3x^2$.

## Movimento: duas voltas

Uma pedra é solta de 45 m. A aceleração é $-10$. Ache a posição.

```conta
Da aceleração para a velocidade
v(t) = \int -10\, dt = -10t + C_1 | a velocidade é a antiderivada da aceleração
v(0) = -10 \cdot 0 + C_1 = 0 | a pedra foi solta: começa parada
C_1 = 0 \Rightarrow v(t) = -10t | a primeira constante está resolvida
```

```conta
Da velocidade para a posição
s(t) = \int -10t\, dt | a posição é a antiderivada da velocidade
= -10 \cdot \frac{t^2}{2} + C_2 = -5t^2 + C_2 | expoente 1 vira 2; divida por 2
s(0) = C_2 = 45 | no instante zero ela está a 45 m
s(t) = 45 - 5t^2 | a posição em qualquer instante
```

```conta
Quando ela chega ao chão
45 - 5t^2 = 0 | no chão, a altura é zero
t^2 = \frac{45}{5} = 9 | passe $5t^2$ para o outro lado e divida por 5
t = 3\ \text{s} | o tempo é positivo: fica só a raiz positiva
```

Cada constante tem um **significado**: a velocidade inicial e a posição inicial.

## O que não funciona

> [!nao] Integral do produto não é o produto das integrais
>
> $\int x \cdot x\, dx = \frac{x^3}{3}$, e não $\frac{x^2}{2} \cdot \frac{x^2}{2}$. Para produtos, abra a conta ou use [partes](/conceitos/integracao-por-partes).

```conta
Derive as duas e veja quem volta para $x \cdot x = x^2$
\left(\frac{x^3}{3}\right)' = \frac{3x^2}{3} = x^2 | esta é a certa
\frac{x^2}{2} \cdot \frac{x^2}{2} = \frac{x^4}{4} | esta é a tentativa de integrar cada fator
\left(\frac{x^4}{4}\right)' = x^3 | não deu $x^2$: a tentativa falhou
```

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
> Termo a termo: $4 \cdot \frac{x^4}{4} = x^4$ e $\int 2\, dx = 2x$.
>
> $$
> x^4 + 2x + C
> $$
>
> Derivando de volta: $4x^3 + 2$.

**2.** $\int \frac{x^2 + 1}{x}\, dx$

> [!resposta] Ver a resposta
>
> Divida cada parcela de cima por $x$: $\frac{x^2}{x} + \frac{1}{x} = x + \frac{1}{x}$.
>
> Integre uma por vez: $\int x\, dx = \frac{x^2}{2}$ e $\int \frac{1}{x}\, dx = \ln\lvert x \rvert$.
>
> $$
> \frac{x^2}{2} + \ln\lvert x \rvert + C
> $$

**3.** $f'(x) = 2x - 1$ e $f(0) = 4$. Ache $f(3)$.

> [!resposta] Ver a resposta
>
> Antiderive: $f(x) = x^2 - x + C$.
>
> Use o ponto: $f(0) = 0 - 0 + C = 4$, então $C = 4$.
>
> $f(3) = 9 - 3 + 4$ = **10**.
