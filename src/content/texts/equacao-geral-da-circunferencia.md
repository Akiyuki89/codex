> [!definicao]
>
> Abrindo os quadrados da [reduzida](/conceitos/equacao-reduzida-da-circunferencia) e juntando tudo, chega-se à **equação geral**:

$$
x^2 + y^2 + Dx + Ey + F = 0
$$

> [!analogia] O presente embrulhado
>
> A equação reduzida é o presente aberto: vê-se o centro e o raio. A geral é o mesmo presente **embrulhado**. Nada mudou lá dentro, mas é preciso desembrulhar para saber o que é. O jeito de abrir sem rasgar se chama **completar quadrados**.

```figura
titulo: Completar o quadrado é completar mesmo
plano: -0.6 5.6 -0.8 4.8
altura: igual
eixos: nenhum
passo: x² + 6x: um quadrado e uma faixa de largura 6.
retangulo verde: 0 1 2.4 2.4 | x² @ 1.2 2.2
retangulo lilas: 2.4 1 2.4 2.4 | 6x @ 3.6 2.2
passo: Corte a faixa em duas de 3 e ponha uma embaixo.
retangulo verde: 0 1.2 2.4 2.4 | x² @ 1.2 2.4
retangulo lilas: 2.4 1.2 1.2 2.4 | 3x @ 3 2.4
retangulo lilas: 0 0 2.4 1.2 | 3x @ 1.2 0.6
passo: Falta o cantinho: 3 × 3 = 9. Com ele, fecha (x + 3)².
retangulo verde: 0 1.2 2.4 2.4 | x² @ 1.2 2.4
retangulo lilas: 2.4 1.2 1.2 2.4 | 3x @ 3 2.4
retangulo lilas: 0 0 2.4 1.2 | 3x @ 1.2 0.6
retangulo ambar: 2.4 0 1.2 1.2 | 9 @ 3 0.6
```

## Embrulhar: da reduzida para a geral

Veja primeiro o caminho fácil, de centro $(-3, 2)$ e raio 5:

```conta
Abrir os quadrados
(x + 3)^2 + (y - 2)^2 = 25 | a forma reduzida
x^2 + 6x + 9 + y^2 - 4y + 4 = 25 | abra: $(x+3)^2 = x^2 + 6x + 9$ e $(y-2)^2 = y^2 - 4y + 4$
x^2 + y^2 + 6x - 4y + 13 - 25 = 0 | junte $9 + 4$ e passe o 25
x^2 + y^2 + 6x - 4y - 12 = 0 | a forma geral: centro e raio sumiram de vista
```

Agora o caminho de volta.

## Por que metade ao quadrado

Repare que o $6x$ nasceu de $2 \cdot 3 \cdot x$: é o **dobro** do 3. Para voltar, tome a metade.

```conta
Completar o quadrado de $x^2 + 6x$
(x + k)^2 = x^2 + 2kx + k^2 | um quadrado aberto tem sempre esta cara
2k = 6 \;\Rightarrow\; k = 3 | o número do $x$ é o dobro do $k$: divida por 2
k^2 = 9 | é o pedaço que falta para fechar
x^2 + 6x + 9 = (x + 3)^2 | com o 9, fechou
```

## Desembrulhar

**$x^2 + y^2 + 6x - 4y - 12 = 0$.**

### 1. Separe x, y e o número

$(x^2 + 6x) + (y^2 - 4y) = 12$

### 2. Metade ao quadrado

de $6$: $9$; de $-4$: $4$

### 3. Some dos dois lados

$12 + 9 + 4 = 25$

### 4. Feche

$(x + 3)^2 + (y - 2)^2 = 25$

Centro $(-3, 2)$, raio **5**.

> [!nao] O que entra de um lado entra do outro
>
> Você **somou** 9 e 4 à esquerda para fechar os quadrados. Se não somar à direita também, a balança desequilibra e o raio sai errado.

## O atalho

Abra a reduzida com letras e compare com a geral:

$$
a = -\frac{D}{2} \qquad b = -\frac{E}{2} \qquad r^2 = a^2 + b^2 - F
$$

```conta
De onde vêm as três fórmulas
(x - a)^2 + (y - b)^2 - r^2 = 0 | a reduzida, com tudo de um lado
x^2 - 2ax + a^2 + y^2 - 2by + b^2 - r^2 = 0 | abra os dois quadrados
D = -2a \;\Rightarrow\; a = -\frac{D}{2} | o que multiplica $x$ tem de ser o mesmo
E = -2b \;\Rightarrow\; b = -\frac{E}{2} | o que multiplica $y$ também
F = a^2 + b^2 - r^2 | o que não tem letra
r^2 = a^2 + b^2 - F | isole o $r^2$
```

```conta
No exemplo, $D = 6$, $E = -4$ e $F = -12$
a = -\frac{6}{2} = -3 | metade, com o sinal trocado
b = -\frac{-4}{2} = 2 | menos com menos dá mais
r^2 = (-3)^2 + 2^2 - (-12) | ponha os números
r^2 = 9 + 4 + 12 = 25 \;\Rightarrow\; r = 5 | o mesmo resultado
```

Vale decorar **metade, com o sinal trocado**.

## Com coeficiente na frente

$2x^2 + 2y^2 - 8x + 12y - 6 = 0$. **Divida tudo por 2 antes**: $x^2 + y^2 - 4x + 6y - 3 = 0$.

```conta
Centro e raio
a = -\frac{-4}{2} = 2 \qquad b = -\frac{6}{2} = -3 | metade com o sinal trocado, **depois** da divisão por 2
r^2 = 2^2 + (-3)^2 - (-3) | $F = -3$
r^2 = 4 + 9 + 3 = 16 | menos com menos dá mais
r = 4 | centro $(2, -3)$, raio 4
```

## É mesmo uma circunferência?

Três exigências:

1. $x^2$ e $y^2$ com o **mesmo** coeficiente. $x^2 + 4y^2 = 9$ é uma [elipse](/conceitos/elipse).
2. **Sem** termo $xy$.
3. $r^2 > 0$.

A terceira engana. Em $x^2 + y^2 + 2x + 2y + 5 = 0$, o centro seria $(-1, -1)$ e $r^2 = 1 + 1 - 5 = -3$. Soma de quadrados não dá negativo: **não existe ponto nenhum**. Se desse zero, seria um ponto só.

| $r^2$ | A figura |
| --- | --- |
| positivo | circunferência |
| zero | um ponto |
| negativo | nada |

## Quando a geral é melhor

Ela é ruim para desenhar e boa para **calcular**. Subtrair duas equações gerais faz $x^2$ e $y^2$ sumirem, e isso resolve o encontro de [duas circunferências](/conceitos/duas-circunferencias). E para achar $D$, $E$ e $F$ por [três pontos](/conceitos/circunferencia-por-tres-pontos), as contas são de primeiro grau.

> [!sim] F conta uma coisa rápida
>
> Se $F = 0$, a curva passa pela **origem**: $(0, 0)$ cabe na equação.

## Treine

**1.** Centro e raio de $x^2 + y^2 - 10x + 2y + 17 = 0$.

> [!resposta] Ver a resposta
>
> Metade com o sinal trocado: $a = 5$ e $b = -1$.
>
> $$
> r^2 = 25 + 1 - 17 = 9
> $$
>
> Centro **$(5, -1)$**, raio **3**.

**2.** Abra $(x - 1)^2 + (y + 4)^2 = 4$.

> [!resposta] Ver a resposta
>
> $(x - 1)^2 = x^2 - 2x + 1$ e $(y + 4)^2 = y^2 + 8y + 16$.
>
> Junte e passe o 4: $1 + 16 - 4 = 13$.
>
> **$x^2 + y^2 - 2x + 8y + 13 = 0$**.

**3.** O que é $x^2 + y^2 - 6x + 9 = 0$?

> [!resposta] Ver a resposta
>
> $x^2 - 6x + 9 = (x - 3)^2$, e sobra $(x - 3)^2 + y^2 = 0$.
>
> Dois quadrados só somam zero se os dois forem zero: $x = 3$ e $y = 0$.
>
> **Só o ponto $(3, 0)$.**
