> [!definicao]
>
> Um **polinômio** é uma soma de termos do tipo “número vezes potência de $x$”, com expoentes **inteiros e não negativos**: $5x^3 - 2x + 7$, por exemplo. O maior expoente é o **grau**.

> [!analogia] A montanha-russa
>
> Um polinômio é um trilho sem quinas e sem buracos. O **grau** diz quantas subidas e descidas cabem nele: quanto maior, mais voltas ele **pode** dar. As **raízes** são os pontos em que o trilho cruza o chão. E o começo e o fim do passeio dependem só do termo mais forte.

```figura
titulo: Mais grau, mais viradas possíveis
plano: -3 3 -6 6
altura: 270
passo: Grau 1: nenhuma virada, no máximo 1 raiz.
curva verde: 1.5*x
passo: Grau 2: uma virada, no máximo 2 raízes.
curva verde: x^2-3
passo: Grau 3: até duas viradas e 3 raízes.
curva verde: x^3-4*x
passo: Grau 4: até três viradas e 4 raízes.
curva verde: x^4-5*x^2+3
```

## As peças

$$
p(x) = \verde{4}x^{\lilas{3}} - 7x^2 + x - \ambar{9}
$$

- **$\lilas{3}$:** o **grau**.
- **$\verde{4}$:** o coeficiente **líder**, na frente do termo de maior grau.
- **$\ambar{9}$, com o sinal:** o **termo independente**, $-9$, que é $p(0)$.

O que **não** é polinômio: $\sqrt{x}$ (expoente $\frac{1}{2}$), $\frac{1}{x}$ (expoente $-1$) e $2^x$ (o $x$ está no expoente).

Somar e subtrair é juntar termos semelhantes. Multiplicar é a distributiva de sempre, e os **graus se somam**: grau 2 vezes grau 3 dá grau 5.

## Raiz e fator são a mesma notícia

$$
p(r) = 0 \quad\Leftrightarrow\quad (x - r) \text{ divide } p(x)
$$

```conta
Por que uma raiz é um fator
p(x) = (x - r) \cdot q(x) + R | divida por $x - r$: sobra um resto $R$ sem $x$
p(r) = 0 \cdot q(r) + R = R | ponha $x = r$: o resto é o valor do polinômio ali
p(r) = 0 \Rightarrow R = 0 | se $r$ é raiz, a divisão é exata
p(x) = (x - r) \cdot q(x) | eis o fator
```

Se você achou uma raiz, achou um fator. Com as três raízes $-2$, $1$ e $3$:

```conta
Montar e abrir
p(x) = (x + 2)(x - 1)(x - 3) | um parêntese para cada raiz
(x + 2)(x - 1) = x^2 + x - 2 | abra os dois primeiros
(x^2 + x - 2)(x - 3) | falta o terceiro
= x^3 - 3x^2 + x^2 - 3x - 2x + 6 | cada um visita cada um
= x^3 - 2x^2 - 5x + 6 | junte
p(1) = 1 - 2 - 5 + 6 = 0 | confira uma das raízes
```

> [!atencao] O sinal troca
>
> Raiz $-2$ gera o fator $(x + 2)$. É o número que **zera** o parêntese.

## Atravessa ou encosta

Uma raiz pode aparecer mais de uma vez. Em $p(x) = (x + 1)(x - 2)^2$, o 2 aparece **duas** vezes: tem **multiplicidade** 2.

```figura
titulo: Encostar no chão ou atravessar
plano: -2.5 4 -4 6
altura: 270
passo: Multiplicidade 1: a curva atravessa em x = −1.
curva neutro: (x+1)*(x-2)^2
ponto verde: -1 0 | atravessa @ -1.4 1.1
passo: Multiplicidade 2: em x = 2, ela encosta e volta.
curva neutro: (x+1)*(x-2)^2
ponto lilas: 2 0 | encosta @ 2 -0.9
passo: Multiplicidade 3: atravessa, mas deita antes. É o caso de (x − 1)³.
curva verde: (x-1)^3
ponto ambar: 1 0 | deita e passa @ 2.1 -1
```

O motivo está nos sinais. $(x - 2)^2$ nunca é negativo, então, ao passar pelo 2, o sinal do polinômio **não muda**. Com expoente ímpar, muda.

```conta
Testar dos dois lados, em $(x + 1)(x - 2)^2$
p(1,9) = 2,9 \cdot (-0,1)^2 = +0,029 | um pouco antes do 2
p(2,1) = 3,1 \cdot (0,1)^2 = +0,031 | um pouco depois: o mesmo sinal, encostou
p(-1,1) = -0,1 \cdot (-3,1)^2 = -0,961 | antes do $-1$
p(-0,9) = 0,1 \cdot (-2,9)^2 = +0,841 | depois do $-1$: trocou, atravessou
```

## O que acontece bem longe

Para $x$ enorme, o termo de maior grau atropela os outros. Em $x^3 - 100x^2$, com $x = 1.000.000$, o primeiro vale $10^{18}$, e o segundo, $10^{14}$: é dez mil vezes maior. As pontas dependem só do líder:

| Grau | Líder positivo | Líder negativo |
| --- | --- | --- |
| par | as duas pontas sobem | as duas descem |
| ímpar | desce à esquerda, sobe à direita | o contrário |

Consequência: todo polinômio de **grau ímpar** tem pelo menos **uma raiz real**. Ele vem lá de baixo e vai lá para cima, sem buracos. Em algum lugar cruza o chão.

## Achar raízes de grau alto

Não existe um Bhaskara simples para o grau 3. O caminho é **chutar com critério**:

### 1. Liste os candidatos

Se os coeficientes são inteiros, toda raiz **racional** é um divisor do termo independente dividido por um divisor do líder.

Em $x^3 - 6x^2 + 11x - 6$: $\pm 1, \pm 2, \pm 3, \pm 6$.

### 2. Teste

$p(1) = 1 - 6 + 11 - 6 = 0$. Achou.

### 3. Divida

[Dividindo](/conceitos/divisao-de-polinomios) por $(x - 1)$, sobra $x^2 - 5x + 6$. Confira multiplicando de volta: $x^3 - 5x^2 + 6x - x^2 + 5x - 6 = x^3 - 6x^2 + 11x - 6$.

### 4. Termine

As raízes desse são 2 e 3. Resultado: $(x - 1)(x - 2)(x - 3)$.

> [!nao] Os candidatos são só os racionais
>
> Se nenhum funcionar, não quer dizer que não haja raiz. $x^3 - 2$ não tem raiz racional, e tem $\sqrt[3]{2}$.

## Indo mais fundo: quantas raízes, afinal

O **teorema fundamental da álgebra** garante: um polinômio de grau $n \ge 1$ tem **exatamente $n$ raízes**, contando as repetidas e as [complexas](/conceitos/numeros-complexos).

$$
p(x) = a(x - r_1)(x - r_2) \cdots (x - r_n)
$$

Com coeficientes reais, as complexas vêm **aos pares**: se $2 + 3i$ é raiz, $2 - 3i$ também é. Por isso um grau 3 tem uma raiz real ou três, e nunca exatamente duas diferentes sem repetição.

As **relações de Girard** generalizam a soma e o produto. Para $ax^3 + bx^2 + cx + d$:

$$
r_1 + r_2 + r_3 = -\frac{b}{a} \qquad r_1r_2 + r_1r_3 + r_2r_3 = \frac{c}{a} \qquad r_1r_2r_3 = -\frac{d}{a}
$$

```conta
De onde vêm
a(x - r_1)(x - r_2)(x - r_3) | a forma fatorada
(x - r_1)(x - r_2) = x^2 - (r_1 + r_2)x + r_1r_2 | abra dois
x^3 - \verde{(r_1 + r_2 + r_3)}x^2 + \lilas{(r_1r_2 + r_1r_3 + r_2r_3)}x - \ambar{r_1r_2r_3} | multiplique pelo terceiro e junte
x^3 + \verde{\frac{b}{a}}x^2 + \lilas{\frac{c}{a}}x + \ambar{\frac{d}{a}} | o polinômio dividido por $a$: compare cor com cor
\verde{1 + 2 + 3 = 6} \quad \lilas{2 + 3 + 6 = 11} \quad \ambar{1 \cdot 2 \cdot 3 = 6} | com 1, 2 e 3: são os números do polinômio acima
```

Já para graus de 5 em diante, provou-se no século XIX que **não existe** uma fórmula geral só com as quatro contas e raízes. Ninguém deixou de achar: ela não pode existir.

## Treine

**1.** Qual é o grau de $(x^2 + 1)(x^3 - x)(2x - 5)$?

> [!resposta] Ver a resposta
>
> Os graus se somam: $x^2 \cdot x^3 \cdot 2x = 2x^6$.
>
> $2 + 3 + 1$ = **6**.

**2.** Fatore $x^3 - 4x^2 + x + 6$.

> [!resposta] Ver a resposta
>
> Candidatos: $\pm 1, \pm 2, \pm 3, \pm 6$. $p(1) = 4$ não serve; $p(-1) = -1 - 4 - 1 + 6 = 0$ serve.
>
> Dividindo por $(x + 1)$, sobra $x^2 - 5x + 6$.
>
> Soma 5 e produto 6: 2 e 3.
>
> **$(x + 1)(x - 2)(x - 3)$**.

**3.** Escreva um polinômio que encosta no eixo em $x = 0$ e atravessa em $x = 5$.

> [!resposta] Ver a resposta
>
> Encostar pede expoente par: $(x - 0)^2 = x^2$.
>
> Atravessar pede expoente ímpar: $(x - 5)$.
>
> **$p(x) = x^2(x - 5) = x^3 - 5x^2$**.
