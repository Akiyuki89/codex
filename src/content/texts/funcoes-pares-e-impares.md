> [!definicao]
>
> Uma função é **par** quando $f(-x) = f(x)$: os dois lados são iguais, como em um espelho. É **ímpar** quando $f(-x) = -f(x)$: o outro lado é igual, de cabeça para baixo.

> [!analogia] A borboleta e o cata-vento
>
> Dobre a borboleta ao meio: uma asa cai em cima da outra. Isso é uma função **par**. O cata-vento não dobra assim, mas gire-o meia-volta e ele parece o mesmo. Isso é uma função **ímpar**.

```figura
titulo: Espelho e meia-volta
plano: -3 3 -4 4
altura: 260
passo: Par, x²: o ponto em 1,5 e o em −1,5 têm a mesma altura.
curva verde: x^2
ponto ambar: 1.5 2.25
ponto ambar: -1.5 2.25
tracejado ambar: -1.5 2.25 1.5 2.25
passo: Ímpar, x³: um sobe o que o outro desce. A linha passa pela origem.
curva lilas: x^3
ponto ambar: 1.5 3.375
ponto ambar: -1.5 -3.375
tracejado ambar: -1.5 -3.375 1.5 3.375
passo: Nem par nem ímpar: x² + x. Nenhuma das simetrias aparece.
curva neutro: x^2+x
ponto erro: 1.5 3.75
ponto erro: -1.5 0.75
```

## O teste

Troque $x$ por $-x$, simplifique e compare:

**$f(x) = x^4 - 3x^2$**

```conta
Expoentes pares
f(-x) = (-x)^4 - 3(-x)^2 | ponha $-x$, com parênteses, em cada $x$
= x^4 - 3x^2 | quatro sinais de menos se cancelam, e dois também
= f(x) | é a mesma função
f(2) = 16 - 12 = 4 \quad f(-2) = 16 - 12 = 4 | confira com um número
```

Voltou a mesma: **par**.

**$g(x) = x^3 - 5x$**

```conta
Expoentes ímpares
g(-x) = (-x)^3 - 5(-x) | troque
= -x^3 + 5x | três sinais de menos: sobra um
= -(x^3 - 5x) = -g(x) | ponha o $-1$ em evidência
g(3) = 27 - 15 = 12 \quad g(-3) = -27 + 15 = -12 | confira
```

Voltou com o sinal trocado: **ímpar**.

**$h(x) = x^2 + x$**

```conta
Os dois misturados
h(-x) = (-x)^2 + (-x) = x^2 - x | o quadrado esquece o sinal, o $x$ não
h(1) = 1 + 1 = 2 \quad h(-1) = 1 - 1 = 0 | 0 não é 2 nem $-2$: um número derruba as duas
```

Não é $h(x)$ nem $-h(x)$: **nenhuma das duas**.

> [!sim] Atalho para polinômios
>
> Olhe os expoentes. Só expoentes pares: função par. Só ímpares: função ímpar. Misturou: nenhuma. O número solto conta como expoente **zero**, que é par: $x^2 + 7 = x^2 + 7x^0$.

É daí que vêm os nomes.

## O que isso conta sobre o gráfico

| | Par | Ímpar |
| --- | --- | --- |
| simetria | espelho no eixo $y$ | meia-volta na origem |
| exemplos | $x^2$, $\lvert x \rvert$, $\cos x$ | $x$, $x^3$, $\frac{1}{x}$, $\operatorname{sen} x$ |
| no zero | qualquer valor | se $f(0)$ existe, é $0$ |

Por que toda ímpar passa pela origem? Troque $x$ por 0: $f(0) = -f(0)$. O único número igual ao próprio oposto é o **zero**.

> [!nao] Ímpar não é o contrário de par
>
> Número inteiro é par ou ímpar, sem terceira opção. Função pode ser **nenhuma das duas**, e quase todas são. Só uma é as duas ao mesmo tempo: $f(x) = 0$.

> [!atencao] Confira o domínio antes
>
> A simetria exige os dois lados. $f(x) = x^2$ com $x$ só de $-1$ a $5$ **não é par**: existe $f(4)$, mas não existe $f(-4)$.

## Combinar

Funciona como o sinal na multiplicação, com par no papel do $+$ e ímpar no do $-$:

| Conta | Resultado |
| --- | --- |
| par · par | par |
| ímpar · ímpar | par |
| par · ímpar | ímpar |
| par + par | par |
| ímpar + ímpar | ímpar |
| par + ímpar | nenhuma, em geral |

```conta
Três linhas da tabela, provadas
p(-x) \cdot i(-x) = p(x) \cdot (-i(x)) = -p(x)i(x) | par vezes ímpar: sobrou um menos. Ímpar
i(-x) \cdot j(-x) = (-i(x))(-j(x)) = i(x)j(x) | ímpar vezes ímpar: os menos se cancelam. Par
i(-x) + j(-x) = -i(x) - j(x) = -(i(x) + j(x)) | ímpar mais ímpar: menos em evidência. Ímpar
x^3 \cdot x^5 = x^8 \qquad x^2 \cdot x^3 = x^5 | em potências: os expoentes se somam
```

## Indo mais fundo: toda função é uma par mais uma ímpar

Parece mágica, mas qualquer função com domínio simétrico se divide em duas partes:

$$
f(x) = \underbrace{\frac{f(x) + f(-x)}{2}}_{\verde{\text{par}}} + \underbrace{\frac{f(x) - f(-x)}{2}}_{\lilas{\text{ímpar}}}
$$

```conta
Por que dá certo
\frac{f(x) + f(-x) + f(x) - f(-x)}{2} = \frac{2f(x)}{2} = f(x) | a soma das duas: o $f(-x)$ se cancela
\verde{\frac{f(-x) + f(x)}{2}} | troque $x$ por $-x$ na primeira: é a mesma soma. Par
\lilas{\frac{f(-x) - f(x)}{2} = -\frac{f(x) - f(-x)}{2}} | na segunda, a ordem inverteu: saiu um menos. Ímpar
```

Com $f(x) = 2^x$, as partes são $\frac{2^x + 2^{-x}}{2}$ e $\frac{2^x - 2^{-x}}{2}$. Em $x = 1$: $\frac{2 + 0,5}{2} = 1,25$ e $\frac{2 - 0,5}{2} = 0,75$, que somam 2, o valor de $2^1$. Com base $e$, elas ganham nome próprio: cosseno e seno **hiperbólicos**. A primeira desenha a curva de uma corrente pendurada pelas pontas.

E uma utilidade que virá no Cálculo: a área sob uma função ímpar, de $-a$ até $a$, é **zero** sem fazer conta. O que está acima cancela o que está abaixo.

## Treine

**1.** Classifique $f(x) = 5x^6 - 2x^2 + 1$.

> [!resposta] Ver a resposta
>
> $f(-x) = 5(-x)^6 - 2(-x)^2 + 1 = 5x^6 - 2x^2 + 1 = f(x)$.
>
> **Par**. Os expoentes são 6, 2 e 0, todos pares.

**2.** Classifique $f(x) = \dfrac{x^3}{x^2 + 1}$.

> [!resposta] Ver a resposta
>
> Em cima, ímpar. Embaixo, par. Ímpar dividido por par é **ímpar**. Confira: $f(-x) = \frac{-x^3}{x^2 + 1} = -f(x)$.

**3.** $f$ é ímpar e $f(4) = 9$. Quanto é $f(-4) + f(0)$?

> [!resposta] Ver a resposta
>
> Ímpar troca o sinal: $f(-4) = -f(4) = -9$.
>
> $f(0) = -f(0)$, então $f(0) = 0$, se a função existe no zero.
>
> $-9 + 0$ = **$-9$**.
