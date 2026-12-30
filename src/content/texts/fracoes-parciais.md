> [!definicao]
>
> As **frações parciais** quebram uma fração de polinômios em **frações simples**, uma para cada fator do denominador:

$$
\frac{5x - 1}{(x - 1)(x + 1)} = \frac{\verde{2}}{x - 1} + \frac{\lilas{3}}{x + 1}
$$

> [!analogia] Descobrir a receita do suco
>
> Misturar laranja com cenoura é fácil. Pegar o copo pronto e descobrir **quanto** havia de cada um é o contrário, e é o que interessa aqui. Somar frações todo mundo aprende. Frações parciais é provar o suco e dizer: “2 partes desta, 3 daquela”.

```figura
titulo: A soma de duas curvas simples
plano: -5 5 -8 8
altura: 280
marcas: 1 2
passo: Uma parte: 2/(x − 1), que explode em 1.
curva verde: 2/(x-1) -5 0.8
curva verde: 2/(x-1) 1.2 5
passo: Outra: 3/(x + 1), que explode em −1.
curva lilas: 3/(x+1) -5 -1.3
curva lilas: 3/(x+1) -0.7 5
passo: Somadas, dão a curva complicada, com as duas paredes.
curva ambar: 2/(x-1)+3/(x+1) -5 -1.3
curva ambar: 2/(x-1)+3/(x+1) -0.65 0.75
curva ambar: 2/(x-1)+3/(x+1) 1.2 5
```

## O roteiro

**$\int \frac{5x - 1}{x^2 - 1}\, dx$.**

### 1. Fatore embaixo

$(x - 1)(x + 1)$

### 2. Monte

$\frac{A}{x - 1} + \frac{B}{x + 1}$

### 3. Tire os denominadores

$5x - 1 = A(x + 1) + B(x - 1)$

### 4. Ache as letras

$x = 1$: $4 = 2A$; $x = -1$: $-6 = -2B$

$A = 2$ e $B = 3$. A integral vira duas da [tabela](/conceitos/tabela-de-integrais):

$$
2\ln\lvert x - 1 \rvert + 3\ln\lvert x + 1 \rvert + C
$$

> [!sim] Substitua as raízes
>
> Cada raiz **apaga** uma das letras, porque zera o parêntese dela. Sem sistema de equações.

## Primeiro, confira o grau

> [!nao] Esquecer de dividir
>
> O método só vale se o grau de cima for **menor** que o de baixo. Em $\frac{x^3}{x^2 - 1}$, [divida](/conceitos/divisao-de-polinomios) antes: $x + \frac{x}{x^2 - 1}$. Aí sim, quebre a segunda parte.

## O que pôr em cima de cada fator

| Fator embaixo | Parcelas |
| --- | --- |
| $(x - 2)$ | $\frac{A}{x - 2}$ |
| $(x - 2)^2$ | $\frac{A}{x - 2} + \frac{B}{(x - 2)^2}$ |
| $(x^2 + 4)$ | $\frac{Ax + B}{x^2 + 4}$ |

> [!atencao] O repetido pede todas as potências
>
> $(x - 2)^3$ pede **três** frações: com expoente 1, 2 e 3. Esquecer alguma é o erro mais comum.

> [!atencao] O do segundo grau precisa não ter raízes
>
> $x^2 - 4$ se fatora: $(x - 2)(x + 2)$. Só fique com $Ax + B$ se o discriminante for negativo.

## Com fator repetido

**$\frac{x + 5}{(x - 1)^2} = \frac{A}{x - 1} + \frac{B}{(x - 1)^2}$.** Então $x + 5 = A(x - 1) + B$. Com $x = 1$: $B = 6$. Comparando o $x$: $A = 1$.

$$
\int = \ln\lvert x - 1 \rvert - \frac{6}{x - 1} + C
$$

## Com fator do segundo grau

**$\frac{2x^2 + x + 3}{x(x^2 + 3)} = \frac{A}{x} + \frac{Bx + C}{x^2 + 3}$.**

$2x^2 + x + 3 = A(x^2 + 3) + (Bx + C)x$. Com $x = 0$: $A = 1$. Comparando $x^2$: $2 = 1 + B$, então $B = 1$. Comparando $x$: $C = 1$.

$$
\int \left(\frac{1}{x} + \frac{x}{x^2 + 3} + \frac{1}{x^2 + 3}\right) dx
$$

$$
= \ln\lvert x \rvert + \frac{1}{2}\ln(x^2 + 3) + \frac{1}{\sqrt{3}}\arctg\frac{x}{\sqrt{3}} + C
$$

Cada pedaço tem o seu destino: fator simples dá **logaritmo**, repetido dá **potência**, segundo grau dá logaritmo e **arco tangente**.

## Indo mais fundo: toda função racional se integra

Pelo teorema fundamental da álgebra, qualquer polinômio com coeficientes reais se fatora em pedaços de grau 1 e 2. Logo, qualquer fração de polinômios se quebra nas parcelas da tabela, e todas têm integral conhecida. Conclusão: **toda** função racional tem antiderivada com fórmula. É uma das poucas famílias com essa garantia.

E há uma aplicação que decide epidemias. A [equação logística](/conceitos/equacao-logistica) descreve uma população que cresce até um limite. Para resolvê-la, é preciso integrar $\frac{1}{P(1 - P)}$. Frações parciais:

$$
\frac{1}{P(1 - P)} = \frac{1}{P} + \frac{1}{1 - P}
$$

Dessa quebra de uma linha sai a curva em **S** que aparece em boatos, em vendas de celular e em casos de gripe.

## Treine

**1.** Quebre $\frac{1}{(x - 2)(x + 3)}$.

> [!resposta] Ver a resposta
>
> $\frac{1/5}{x - 2} - \frac{1/5}{x + 3}$.

**2.** $\int \frac{4}{x^2 - 4}\, dx$

> [!resposta] Ver a resposta
>
> $\frac{1}{x - 2} - \frac{1}{x + 2}$: $\ln\left\lvert \frac{x - 2}{x + 2} \right\rvert + C$.

**3.** Só monte, sem achar as letras: $\frac{7x}{(x + 1)^2(x^2 + 1)}$.

> [!resposta] Ver a resposta
>
> $\frac{A}{x + 1} + \frac{B}{(x + 1)^2} + \frac{Cx + D}{x^2 + 1}$.
