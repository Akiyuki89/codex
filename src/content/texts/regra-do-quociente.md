> [!definicao]
>
> Para derivar uma **divisão**:

$$
\left(\frac{\verde{f}}{\lilas{g}}\right)' = \frac{\verde{f'} \cdot \lilas{g} - \verde{f} \cdot \lilas{g'}}{\lilas{g}^2}
$$

> [!analogia] A fatia de cada um
>
> Uma pizza dividida pela turma. Se a **pizza cresce**, a fatia aumenta: parcela com sinal de **mais**. Se a **turma cresce**, a fatia diminui: parcela com sinal de **menos**. A regra soma os dois efeitos. O sinal negativo não é decoreba. É a turma aumentando.

```figura
titulo: Média de gols: sobe quando os gols crescem mais que os jogos
plano: -0.5 10 -0.5 5
altura: 250
curva verde: 4*x/(x+2) 0 10
passo: f/g = 4x/(x + 2) sobe depressa no começo.
segmento ambar: 0 0 1.6 3.2
passo: Depois, o de baixo cresce junto e freia a subida.
segmento ambar: 6 2.94 10 3.45
```

## Usar

**Derive $\frac{x^2}{x + 1}$.**

```conta
De cima a baixo
f = x^2 \qquad g = x + 1 | o de cima e o de baixo
f' = 2x \qquad g' = 1 | derive cada um
\frac{f'g - fg'}{g^2} = \frac{2x(x + 1) - x^2 \cdot 1}{(x + 1)^2} | monte, começando pela derivada do de cima
= \frac{2x^2 + 2x - x^2}{(x + 1)^2} | distribua o $2x$
= \frac{x^2 + 2x}{(x + 1)^2} | junte os parecidos
x = 2: \; \frac{4 + 4}{9} = \frac{8}{9} | usando: a inclinação em $x = 2$
```

> [!sim] A cantiga
>
> “Deriva o de cima, copia o de baixo, **menos**, copia o de cima, deriva o de baixo, **tudo sobre o de baixo ao quadrado**.”

> [!atencao] Não abra o denominador
>
> Deixe $(x + 1)^2$ fechado. É mais fácil ver onde a derivada zera, já que uma fração só é zero quando o **de cima** é zero.

## A ordem importa

> [!nao] Trocar as parcelas muda o sinal
>
> No produto, tanto faz a ordem. Aqui, não: $f'g - fg'$ e $fg' - f'g$ são **opostos**. Comece sempre pela derivada do de **cima**.

Um teste rápido: $\frac{1}{x}$ desce, então a derivada tem de ser negativa. $\frac{0 \cdot x - 1 \cdot 1}{x^2} = -\frac{1}{x^2}$. Certo.

## Quando fugir dela

| Expressão | Reescreva | Derivada |
| --- | --- | --- |
| $\frac{x^3}{5}$ | $\frac{1}{5}x^3$ | $\frac{3x^2}{5}$ |
| $\frac{7}{x^2}$ | $7x^{-2}$ | $-\frac{14}{x^3}$ |
| $\frac{x^2 + 3}{x}$ | $x + 3x^{-1}$ | $1 - \frac{3}{x^2}$ |

Para comparar, a última das duas formas:

```conta
$\frac{x^2 + 3}{x}$ pelos dois caminhos
\frac{x^2}{x} + \frac{3}{x} = x + 3x^{-1} \;\to\; 1 - 3x^{-2} | separando a fração: uma linha
\frac{2x \cdot x - (x^2 + 3) \cdot 1}{x^2} | pela regra do quociente
= \frac{2x^2 - x^2 - 3}{x^2} = \frac{x^2 - 3}{x^2} | o menos pega o parêntese inteiro
= 1 - \frac{3}{x^2} | a mesma resposta, com mais trabalho
```

Ela funcionaria em todas. Só dá mais trabalho e mais chance de erro.

## Um clássico: a derivada da tangente

```conta
Derivar $\tg x = \frac{\operatorname{sen} x}{\cos x}$
f' = \cos x \qquad g' = -\sen x | as derivadas do de cima e do de baixo
\frac{\cos x \cdot \cos x - \sen x \cdot (-\sen x)}{\cos^2 x} | monte $\frac{f'g - fg'}{g^2}$
= \frac{\cos^2 x + \sen^2 x}{\cos^2 x} | menos com menos dá mais
= \frac{1}{\cos^2 x} = \sec^2 x | a soma dos quadrados é 1
```

## Um caso útil: 1 dividido por algo

Com $f = 1$, a primeira parcela some:

$$
\left(\frac{1}{g}\right)' = -\frac{g'}{g^2}
$$

A conta: $\frac{0 \cdot g - 1 \cdot g'}{g^2} = -\frac{g'}{g^2}$.

Por exemplo, em $\frac{1}{x^2 + 4}$, $g' = 2x$, e a derivada é $-\frac{2x}{(x^2 + 4)^2}$. Em $x = 1$: $-\frac{2}{25} = -0,08$.

## Indo mais fundo: vem do produto

Não é preciso provar do zero.

```conta
Do produto ao quociente
q = \frac{f}{g} \Rightarrow f = q \cdot g | uma divisão é uma multiplicação ao contrário
f' = q'g + qg' | regra do produto
q' = \frac{f' - qg'}{g} | isole $q'$, que é o que se quer
= \frac{f' - \frac{f}{g}g'}{g} | troque $q$ por $\frac{f}{g}$
= \frac{f'g - fg'}{g^2} | multiplique em cima e embaixo por $g$
```

Se um dia esquecer a fórmula, refaça essas linhas.

Um uso: **quando o custo médio para de cair?** O custo médio é $\frac{C(x)}{x}$. A derivada é zero quando $C'(x) \cdot x - C(x) = 0$, isto é:

$$
C'(x) = \frac{C(x)}{x}
$$

Com números: $C(x) = x^2 + 100$. Então $2x = \frac{x^2 + 100}{x}$, que dá $2x^2 = x^2 + 100$ e $x = 10$. Nesse ponto, a próxima peça custa cerca de $2 \cdot 10 = 20$, e a média é $\frac{200}{10} = 20$.

O custo médio é mínimo quando a **próxima** peça custa exatamente a **média**. Se a próxima custa menos que a média, ela puxa a média para baixo. Se custa mais, para cima. É assim também com a sua nota média: ela sobe só quando a próxima prova supera a média.

## Treine

**1.** Derive $\frac{x}{x^2 + 1}$.

> [!resposta] Ver a resposta
>
> $f = x$, $f' = 1$. $g = x^2 + 1$, $g' = 2x$.
>
> $$
> \frac{1 \cdot (x^2 + 1) - x \cdot 2x}{(x^2 + 1)^2} = \frac{x^2 + 1 - 2x^2}{(x^2 + 1)^2} = \frac{1 - x^2}{(x^2 + 1)^2}
> $$

**2.** Derive $\frac{e^x}{x}$.

> [!resposta] Ver a resposta
>
> $f = e^x$, $f' = e^x$. $g = x$, $g' = 1$.
>
> $$
> \frac{e^x \cdot x - e^x \cdot 1}{x^2} = \frac{e^x(x - 1)}{x^2}
> $$

**3.** Onde a derivada do item 1 é zero?

> [!resposta] Ver a resposta
>
> Uma fração só é zero quando o **de cima** é zero.
>
> $1 - x^2 = 0$, então $x^2 = 1$: em **$x = 1$ e $x = -1$**.
