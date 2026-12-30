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

Comparando as duas formas:

$$
a = -\frac{D}{2} \qquad b = -\frac{E}{2} \qquad r^2 = a^2 + b^2 - F
$$

No exemplo: $a = -3$, $b = 2$, $r^2 = 9 + 4 + 12 = 25$. Vale decorar **metade, com o sinal trocado**.

## Com coeficiente na frente

$2x^2 + 2y^2 - 8x + 12y - 6 = 0$. **Divida tudo por 2 antes**: $x^2 + y^2 - 4x + 6y - 3 = 0$. Centro $(2, -3)$, $r^2 = 4 + 9 + 3 = 16$, raio 4.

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
> $(5, -1)$ e $r^2 = 25 + 1 - 17 = 9$: raio $3$.

**2.** Abra $(x - 1)^2 + (y + 4)^2 = 4$.

> [!resposta] Ver a resposta
>
> $x^2 + y^2 - 2x + 8y + 13 = 0$.

**3.** O que é $x^2 + y^2 - 6x + 9 = 0$?

> [!resposta] Ver a resposta
>
> $(x - 3)^2 + y^2 = 0$: só o ponto $(3, 0)$.
