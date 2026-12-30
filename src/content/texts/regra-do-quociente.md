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

### 1. Dê nomes

$f = x^2$ e $g = x + 1$

### 2. Derive cada uma

$f' = 2x$ e $g' = 1$

### 3. Monte

$\frac{2x(x + 1) - x^2 \cdot 1}{(x + 1)^2}$

### 4. Simplifique em cima

$\frac{x^2 + 2x}{(x + 1)^2}$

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

Ela funcionaria em todas. Só dá mais trabalho e mais chance de erro.

## Um clássico: a derivada da tangente

$$
\left(\frac{\operatorname{sen} x}{\cos x}\right)' = \frac{\cos x \cdot \cos x - \operatorname{sen} x \cdot (-\operatorname{sen} x)}{\cos^2 x} = \frac{1}{\cos^2 x}
$$

O de cima virou $\cos^2 x + \operatorname{sen}^2 x = 1$. A derivada da tangente é $\sec^2 x$.

## Um caso útil: 1 dividido por algo

Com $f = 1$, a primeira parcela some:

$$
\left(\frac{1}{g}\right)' = -\frac{g'}{g^2}
$$

$\frac{1}{x^2 + 4}$ tem derivada $-\frac{2x}{(x^2 + 4)^2}$.

## Indo mais fundo: vem do produto

Não é preciso provar do zero. Chame $q = \frac{f}{g}$. Então $f = q \cdot g$, uma multiplicação:

$$
f' = q'g + qg' \quad\Rightarrow\quad q' = \frac{f' - qg'}{g}
$$

Troque $q$ por $\frac{f}{g}$, junte as frações e aparece a regra. Se um dia esquecer a fórmula, refaça essas duas linhas.

Um uso: **quando o custo médio para de cair?** O custo médio é $\frac{C(x)}{x}$. A derivada é zero quando $C'(x) \cdot x - C(x) = 0$, isto é:

$$
C'(x) = \frac{C(x)}{x}
$$

O custo médio é mínimo quando a **próxima** peça custa exatamente a **média**. Se a próxima custa menos que a média, ela puxa a média para baixo. Se custa mais, para cima. É assim também com a sua nota média: ela sobe só quando a próxima prova supera a média.

## Treine

**1.** Derive $\frac{x}{x^2 + 1}$.

> [!resposta] Ver a resposta
>
> $\frac{(x^2 + 1) - 2x^2}{(x^2 + 1)^2} = \frac{1 - x^2}{(x^2 + 1)^2}$.

**2.** Derive $\frac{e^x}{x}$.

> [!resposta] Ver a resposta
>
> $\frac{e^x \cdot x - e^x}{x^2} = \frac{e^x(x - 1)}{x^2}$.

**3.** Onde a derivada do item 1 é zero?

> [!resposta] Ver a resposta
>
> Quando $1 - x^2 = 0$: em $x = 1$ e $x = -1$.
