> [!definicao]
>
> As **propriedades dos limites** dizem que o limite “respeita” as contas: em vez de calcular o limite de uma expressão inteira, você calcula o de **cada pedaço** e junta os resultados.

> [!analogia] Montar um lanche
>
> Você quer saber para onde vai o preço de um lanche: pão, queijo e suco. Se o do pão está indo para 5 reais, o do queijo para 4, e o do suco para 6, o do lanche está indo para 15. Ninguém precisa estudar “o lanche”. Estude as **partes** e some.

```figura
titulo: As alturas se somam, e os limites também
plano: -0.5 4 -0.5 7
altura: 270
passo: f vai para 2 quando x vai para 2.
curva verde: 1+0.25*x^2 0 3.8
ponto verde: 2 2 | 2 @ 2.3 1.5
passo: g vai para 3.
curva lilas: 4-0.5*x 0 3.8
ponto lilas: 2 3 | 3 @ 2.25 3.45
passo: A soma f + g vai para 2 + 3 = 5.
curva neutro: 1+0.25*x^2 0 3.8
curva neutro: 4-0.5*x 0 3.8
curva ambar: 5+0.25*x^2-0.5*x 0 3.8
ponto ambar: 2 5 | 5 @ 2 5.6
```

## A lista

Suponha que $\lim_{x \to a} f(x) = \verde{L}$ e $\lim_{x \to a} g(x) = \lilas{M}$, os dois **números**.

| Nome | Propriedade |
| --- | --- |
| constante | $\lim k = k$ |
| identidade | $\lim x = a$ |
| soma | $\lim (f + g) = \verde{L} + \lilas{M}$ |
| diferença | $\lim (f - g) = \verde{L} - \lilas{M}$ |
| múltiplo | $\lim (k \cdot f) = k \cdot \verde{L}$ |
| produto | $\lim (f \cdot g) = \verde{L} \cdot \lilas{M}$ |
| divisão | $\lim \frac{f}{g} = \frac{\verde{L}}{\lilas{M}}$, se $\lilas{M} \neq 0$ |
| potência | $\lim f^n = \verde{L}^n$ |
| raiz | $\lim \sqrt[n]{f} = \sqrt[n]{\verde{L}}$, se ela existir |

Todos os limites são com $x \to a$. Valem também para laterais e para $x \to \infty$.

## Cada uma em ação

Com $\lim f = 4$ e $\lim g = 3$:

- **soma:** $\lim (f + g) = 4 + 3 = 7$
- **múltiplo:** $\lim 5f = 5 \cdot 4 = 20$
- **produto:** $\lim (f \cdot g) = 4 \cdot 3 = 12$
- **divisão:** $\lim \frac{f}{g} = \frac{4}{3}$
- **raiz:** $\lim \sqrt{f} = \sqrt{4} = 2$
- **tudo junto:** $\lim \frac{2f - g}{f + 1} = \frac{8 - 3}{5} = 1$

## Por que substituir funciona

Calcule $\lim_{x \to 2} (3x^2 - 5x + 1)$ **só** com a lista:

$$
\begin{aligned} &= \lim 3x^2 - \lim 5x + \lim 1 \\ &= 3(\lim x)^2 - 5 \lim x + 1 \\ &= 3 \cdot 2^2 - 5 \cdot 2 + 1 = 3 \end{aligned}
$$

É o mesmo que trocar $x$ por 2 desde o começo. As propriedades **provam** que, em polinômios, basta substituir:

$$
\lim_{x \to a} p(x) = p(a)
$$

Vale também para uma divisão de polinômios, se o de baixo não zerar em $a$.

## A propriedade da composta

O limite **entra** em uma função contínua, como raiz, exponencial, logaritmo, seno:

$$
\lim_{x \to a} f(g(x)) = f\left(\lim_{x \to a} g(x)\right)
$$

Exemplo: $\lim_{x \to 3} \sqrt{x^2 + 7} = \sqrt{\lim_{x \to 3} (x^2 + 7)} = \sqrt{16} = 4$. É essa que você usa sem perceber quando o limite “passa para dentro” do logaritmo.

## As condições não são enfeite

> [!nao] Quebrar quando um pedaço não existe
>
> $\lim_{x \to 0} \left(x \cdot \frac{1}{x}\right) = \lim 1 = 1$. Quebrando, daria $0 \cdot \lim \frac{1}{x}$, e o segundo limite não existe. A propriedade **não se aplica**. Isso não quer dizer que o limite não exista. Quer dizer que é preciso outro caminho.

> [!atencao] Infinito não é número
>
> Se $f \to \infty$ e $g \to \infty$, não escreva $\lim (f - g) = \infty - \infty = 0$. Aqui a propriedade não vale, e a resposta pode ser qualquer coisa. É uma [indeterminação](/conceitos/indeterminacoes).

> [!atencao] Zero embaixo
>
> Se $M = 0$, pare. Com $\frac{\text{número}}{0}$, o limite explode ou não existe. Com $\frac{0}{0}$, transforme antes.

## Usar ao contrário

Se $\lim_{x \to 1} \frac{f(x) + 2}{x} = 7$, quanto é $\lim_{x \to 1} f(x)$?

Escreva $f(x) = x \cdot \frac{f(x) + 2}{x} - 2$. Agora todos os pedaços têm limite conhecido:

$$
\lim_{x \to 1} f(x) = 1 \cdot 7 - 2 = 5
$$

## Indo mais fundo: por que a da soma é verdade

Se $f$ está a menos de $0,01$ de $L$, e $g$, a menos de $0,01$ de $M$, então $f + g$ está a menos de $0,02$ de $L + M$. Os erros, no pior caso, se somam.

Quer a soma com erro menor que $\varepsilon$? Peça a cada parcela um erro menor que $\frac{\varepsilon}{2}$. Como cada uma tem limite, dá para atender. Essa é a prova inteira:

$$
\lvert (f + g) - (L + M) \rvert \le \lvert f - L \rvert + \lvert g - M \rvert < \frac{\varepsilon}{2} + \frac{\varepsilon}{2} = \varepsilon
$$

O “no pior caso, se somam” é a [desigualdade triangular](/conceitos/modulo-valor-absoluto): o módulo da soma nunca passa da soma dos módulos.

## Treine

**1.** Com $\lim f = -2$ e $\lim g = 5$, quanto é $\lim (f^2 + 3g)$?

> [!resposta] Ver a resposta
>
> $4 + 15 = 19$.

**2.** Calcule $\lim_{x \to -1} \frac{x^3 + 4}{2x + 5}$.

> [!resposta] Ver a resposta
>
> O de baixo vai para $3$, que não é zero. Substitua: $\frac{-1 + 4}{3} = 1$.

**3.** Pode existir $\lim (f + g)$ sem existir $\lim f$ nem $\lim g$?

> [!resposta] Ver a resposta
>
> Pode. Com $f = \frac{1}{x}$ e $g = -\frac{1}{x}$, a soma é sempre 0. As propriedades vão das partes para o todo, e não o contrário.
