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

```conta
Montar e achar as letras
x^2 - 1 = (x - 1)(x + 1) | fatore o de baixo: diferença de quadrados
\frac{5x - 1}{(x - 1)(x + 1)} = \frac{A}{x - 1} + \frac{B}{x + 1} | uma fração para cada fator
5x - 1 = A(x + 1) + B(x - 1) | multiplique tudo por $(x - 1)(x + 1)$: os denominadores somem
x = 1:\; 4 = 2A \Rightarrow A = 2 | com $x = 1$, o parêntese do $B$ zera
x = -1:\; -6 = -2B \Rightarrow B = 3 | com $x = -1$, o parêntese do $A$ zera
```

```conta
Conferir a quebra, somando de volta
\frac{2}{x - 1} + \frac{3}{x + 1} = \frac{2(x + 1) + 3(x - 1)}{(x - 1)(x + 1)} | mesmo denominador
= \frac{2x + 2 + 3x - 3}{x^2 - 1} = \frac{5x - 1}{x^2 - 1} | $2x + 3x = 5x$ e $2 - 3 = -1$: é a fração do começo
```

```conta
Integrar
\int \frac{2}{x - 1}\, dx = 2\ln\lvert x - 1 \rvert | o 2 sai; a integral de $\frac{1}{u}$ é logaritmo
\int \frac{3}{x + 1}\, dx = 3\ln\lvert x + 1 \rvert | o mesmo na outra
2\ln\lvert x - 1 \rvert + 3\ln\lvert x + 1 \rvert + C | junte as duas
```

As duas integrais estão na [tabela](/conceitos/tabela-de-integrais).

> [!sim] Substitua as raízes
>
> Cada raiz **apaga** uma das letras, porque zera o parêntese dela. Sem sistema de equações.

## Primeiro, confira o grau

> [!nao] Esquecer de dividir
>
> O método só vale se o grau de cima for **menor** que o de baixo. Em $\frac{x^3}{x^2 - 1}$, [divida](/conceitos/divisao-de-polinomios) antes: $x + \frac{x}{x^2 - 1}$. Aí sim, quebre a segunda parte.

```conta
Inteiro: $\int \frac{x^3}{x^2 - 1}\, dx$
x^3 = x(x^2 - 1) + x | divida: $x$ cabe $x$ vezes, e sobra $x$
\frac{x^3}{x^2 - 1} = x + \frac{x}{x^2 - 1} | agora a fração tem grau 1 em cima e 2 embaixo
x = A(x + 1) + B(x - 1) | quebre a segunda parte
x = 1: 1 = 2A \qquad x = -1: -1 = -2B | $A = \frac{1}{2}$ e $B = \frac{1}{2}$
\frac{x^2}{2} + \frac{1}{2}\ln\lvert x - 1 \rvert + \frac{1}{2}\ln\lvert x + 1 \rvert + C | integre os três pedaços
```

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

```conta
Achar as letras em $\frac{x + 5}{(x - 1)^2}$
\frac{x + 5}{(x - 1)^2} = \frac{A}{x - 1} + \frac{B}{(x - 1)^2} | duas parcelas: expoente 1 e expoente 2
x + 5 = A(x - 1) + B | multiplique tudo por $(x - 1)^2$
x = 1: \; 6 = B | o parêntese zera e sobra o $B$
x = 0: \; 5 = -A + 6 \Rightarrow A = 1 | acabaram as raízes: use qualquer outro número
```

```conta
Integrar
\int \frac{1}{x - 1}\, dx = \ln\lvert x - 1 \rvert | expoente 1 dá logaritmo
\int 6(x - 1)^{-2}\, dx = 6 \cdot \frac{(x - 1)^{-1}}{-1} | expoente 2 é regra da potência: $-2 + 1 = -1$
= -\frac{6}{x - 1} | volte o expoente negativo para baixo
\ln\lvert x - 1 \rvert - \frac{6}{x - 1} + C | junte
```

## Com fator do segundo grau

```conta
Achar as letras em $\frac{2x^2 + x + 3}{x(x^2 + 3)}$
\frac{2x^2 + x + 3}{x(x^2 + 3)} = \frac{A}{x} + \frac{Bx + C}{x^2 + 3} | $x^2 + 3$ não tem raiz: leva $Bx + C$ em cima
2x^2 + x + 3 = A(x^2 + 3) + (Bx + C)x | tire os denominadores
x = 0: \; 3 = 3A \Rightarrow A = 1 | o segundo pedaço zera
2x^2 + x + 3 = (1 + B)x^2 + Cx + 3 | abra, já com $A = 1$, e junte por grau
2 = 1 + B \Rightarrow B = 1 | compare o que multiplica $x^2$
C = 1 | compare o que multiplica $x$
```

```conta
Integrar os três pedaços
\int \left(\frac{1}{x} + \frac{x}{x^2 + 3} + \frac{1}{x^2 + 3}\right) dx | separe $\frac{x + 1}{x^2 + 3}$ em duas frações
\int \frac{1}{x}\, dx = \ln\lvert x \rvert | tabela
\int \frac{x}{x^2 + 3}\, dx = \frac{1}{2}\ln(x^2 + 3) | $u = x^2 + 3$ e $x\, dx = \frac{du}{2}$
\int \frac{1}{x^2 + 3}\, dx = \frac{1}{\sqrt{3}}\arctg\frac{x}{\sqrt{3}} | tabela, com $a = \sqrt{3}$
```

Somando:

$$
\ln\lvert x \rvert + \frac{1}{2}\ln(x^2 + 3) + \frac{1}{\sqrt{3}}\arctg\frac{x}{\sqrt{3}} + C
$$

Cada pedaço tem o seu destino: fator simples dá **logaritmo**, repetido dá **potência**, segundo grau dá logaritmo e **arco tangente**.

## Indo mais fundo: toda função racional se integra

Pelo teorema fundamental da álgebra, qualquer polinômio com coeficientes reais se fatora em pedaços de grau 1 e 2. Logo, qualquer fração de polinômios se quebra nas parcelas da tabela, e todas têm integral conhecida. Conclusão: **toda** função racional tem antiderivada com fórmula. É uma das poucas famílias com essa garantia.

E há uma aplicação que decide epidemias. A [equação logística](/conceitos/equacao-logistica) descreve uma população que cresce até um limite. Para resolvê-la, é preciso integrar $\frac{1}{P(1 - P)}$. Frações parciais:

$$
\frac{1}{P(1 - P)} = \frac{1}{P} + \frac{1}{1 - P}
$$

```conta
Conferir a quebra e integrar
1 = A(1 - P) + BP | tire os denominadores de $\frac{A}{P} + \frac{B}{1 - P}$
P = 0: 1 = A \qquad P = 1: 1 = B | cada raiz apaga uma letra
\int \frac{1}{P}\, dP = \ln P \qquad \int \frac{1}{1 - P}\, dP = -\ln(1 - P) | entre 0 e 1 os dois são positivos; o menos vem do $-P$
\int \frac{dP}{P(1 - P)} = \ln\frac{P}{1 - P} + C | subtrair logaritmos é dividir
```

Dessa quebra de uma linha sai a curva em **S** que aparece em boatos, em vendas de celular e em casos de gripe.

## Treine

**1.** Quebre $\frac{1}{(x - 2)(x + 3)}$.

> [!resposta] Ver a resposta
>
> $\frac{A}{x - 2} + \frac{B}{x + 3}$ dá $1 = A(x + 3) + B(x - 2)$.
>
> Com $x = 2$: $1 = 5A$, então $A = \frac{1}{5}$. Com $x = -3$: $1 = -5B$, então $B = -\frac{1}{5}$.
>
> $$
> \frac{1/5}{x - 2} - \frac{1/5}{x + 3}
> $$

**2.** $\int \frac{4}{x^2 - 4}\, dx$

> [!resposta] Ver a resposta
>
> $x^2 - 4 = (x - 2)(x + 2)$, e $4 = A(x + 2) + B(x - 2)$.
>
> Com $x = 2$: $4 = 4A$, $A = 1$. Com $x = -2$: $4 = -4B$, $B = -1$.
>
> $$
> \int \left(\frac{1}{x - 2} - \frac{1}{x + 2}\right) dx = \ln\lvert x - 2 \rvert - \ln\lvert x + 2 \rvert + C
> $$
>
> Juntando os logaritmos: **$\ln\left\lvert \frac{x - 2}{x + 2} \right\rvert + C$**.

**3.** Só monte, sem achar as letras: $\frac{7x}{(x + 1)^2(x^2 + 1)}$.

> [!resposta] Ver a resposta
>
> $(x + 1)^2$ é repetido: pede duas frações, com expoente 1 e 2. $x^2 + 1$ não tem raízes: pede $Cx + D$ em cima.
>
> $$
> \frac{A}{x + 1} + \frac{B}{(x + 1)^2} + \frac{Cx + D}{x^2 + 1}
> $$
>
> São quatro letras, porque o denominador tem grau 4.
