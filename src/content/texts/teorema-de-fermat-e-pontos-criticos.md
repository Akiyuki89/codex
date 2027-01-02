> [!definicao]
>
> Um **ponto crítico** é um ponto do domínio em que $f'(x) = 0$ ou $f'(x)$ **não existe**. O **teorema de Fermat** diz: se $f$ tem um topo ou um vale em um ponto do **interior**, esse ponto é crítico.

> [!analogia] A investigação
>
> Houve um crime: alguém é o ponto mais alto da curva. São infinitos pontos, não dá para interrogar todos. O teorema de Fermat garante que o culpado está em uma **lista curta de suspeitos**. Nem todo suspeito é culpado. Mas quem está fora da lista é inocente, com certeza.

```figura
titulo: Todo topo e todo vale lisos têm tangente deitada
plano: -0.5 7 -0.5 5
altura: 270
marcas: 1 1
curva verde: 2.3+1.5*sen(x)+0.15*x 0 6.8
passo: No topo, a tangente fica deitada: derivada zero.
segmento ambar: 0.77 4.03 2.57 4.03
ponto ambar: 1.67 4.043 | topo @ 1.67 4.7
passo: No vale, também.
segmento ambar: 3.71 1.49 5.51 1.49
ponto ambar: 4.613 1.499 | vale @ 4.61 0.7
passo: No meio da subida, a tangente é inclinada. Não pode ser topo nem vale.
segmento erro: 2.34 3.89 4 1.7
ponto erro: 3.14 2.77 | inocente @ 4.2 3.3
```

## Por que é verdade

Suponha que, em um ponto, a derivada seja **positiva**. Então a curva está subindo ali. Um passinho para a direita, e ela fica **mais alta**: não era topo. Um passinho para a esquerda, e fica **mais baixa**: não era vale. Com derivada negativa, é igual, ao contrário.

Se a derivada existe e não é positiva nem negativa, só pode ser **zero**. O mesmo argumento, com o limite:

```conta
Em um topo $c$, olhe os dois lados
f(c + h) - f(c) \le 0 | no topo, nenhum vizinho é mais alto
h > 0: \; \frac{f(c + h) - f(c)}{h} \le 0 | à direita: negativo (ou zero) sobre positivo
h < 0: \; \frac{f(c + h) - f(c)}{h} \ge 0 | à esquerda: negativo (ou zero) sobre negativo
f'(c) \le 0 \quad \text{e} \quad f'(c) \ge 0 | a derivada existe: os dois lados vão para o mesmo número
f'(c) = 0 | o único número que cumpre as duas
```

Veja em $f(x) = 4x - x^2$, com topo em 2. À direita, $\frac{f(2,1) - f(2)}{0,1} = \frac{3,99 - 4}{0,1} = -0,1$. À esquerda, $\frac{f(1,9) - f(2)}{-0,1} = \frac{-0,01}{-0,1} = 0,1$. Os dois se espremem no zero.

## Achar os pontos críticos

**$f(x) = x^3 - 3x^2 - 9x + 5$.**

```conta
A lista de suspeitos
f'(x) = 3x^2 - 6x - 9 | derive termo a termo
3x^2 - 6x - 9 = 0 \Rightarrow x^2 - 2x - 3 = 0 | iguale a zero e divida tudo por 3
(x - 3)(x + 1) = 0 | dois números com produto $-3$ e soma $-2$: $-3$ e 1
x = 3 \quad \text{ou} \quad x = -1 | produto zero: um dos dois é zero
\text{onde } f' \text{ não existe? }\allowbreak \text{Em nenhum lugar} | é um polinômio: a lista está completa
```

As alturas: $f(-1) = -1 - 3 + 9 + 5 = 10$ e $f(3) = 27 - 27 - 27 + 5 = -22$.

## Quando a derivada não existe

**$f(x) = \sqrt[3]{x^2}$.** É $x^{\frac{2}{3}}$, e a regra da potência dá $f'(x) = \frac{2}{3}x^{-\frac{1}{3}} = \frac{2}{3\sqrt[3]{x}}$. Ela nunca é zero, porque o de cima é sempre 2. Mas **não existe** em $x = 0$, que está no domínio. É ponto crítico, e é um vale, com um bico:

```figura
titulo: Um vale sem derivada
plano: -4 4 -0.5 3
altura: 230
curva verde: raiz3(x^2)
ponto ambar: 0 0 | bico @ 0.7 -0.25
```

> [!nao] Esquecer a segunda condição
>
> Resolver só $f'(x) = 0$ perde os bicos. Pergunte sempre também: **onde $f'$ não existe?**

> [!atencao] Só conta o que está no domínio
>
> Em $\frac{1}{x}$, a derivada não existe em 0, mas a função também não. Zero **não** é ponto crítico dela.

## A volta não vale

> [!nao] “Derivada zero, então é topo ou vale”
>
> $f(x) = x^3$ tem $f'(0) = 0$. E, em 0, ela só faz uma pausa e continua subindo.

```figura
titulo: x³ para um instante e continua
plano: -2 2 -4 4
altura: 250
curva verde: x^3
segmento ambar: -0.7 0 0.7 0
ponto ambar: 0 0
```

Ser crítico é **necessário**, mas não **suficiente**. Para decidir, use o [sinal da derivada](/conceitos/crescimento-e-decrescimento) em volta.

## E as pontas?

O teorema fala de pontos do **interior**. Em um intervalo com pontas, o maior valor pode estar em uma delas, com a curva inclinada. $f(x) = 2x$ em $[0, 3]$ tem máximo em $x = 3$, com derivada 2. Por isso, na lista de suspeitos entram também as **pontas**.

## Indo mais fundo: duas ideias de Pierre de Fermat

Fermat era um advogado francês do século XVII que fazia matemática por prazer. O mesmo nome está no famoso “último teorema”, sobre $x^n + y^n = z^n$, que levou mais de 350 anos para ser provado.

O teorema deste tópico vem do método que ele usava para achar máximos **antes** de o Cálculo existir. O raciocínio: perto de um topo, a função quase não muda. Então iguale $f(x)$ a $f(x + e)$, divida por $e$ e, no fim, faça $e$ sumir. Era a derivada, sem o nome, décadas antes de Newton e Leibniz.

Ele aplicou a ideia à luz. Supôs que ela segue sempre o caminho de **menor tempo** e deduziu como um raio entorta ao entrar na água. A lei que saiu daí batia com as medidas.

## Treine

**1.** Ache os pontos críticos de $f(x) = x^4 - 8x^2$.

> [!resposta] Ver a resposta
>
> $f' = 4x^3 - 16x = 4x(x^2 - 4) = 4x(x - 2)(x + 2)$.
>
> Produto zero: **$x = 0$, $x = 2$ e $x = -2$**. É polinômio: $f'$ existe sempre.

**2.** E os de $f(x) = \lvert x - 5 \rvert$?

> [!resposta] Ver a resposta
>
> Para $x > 5$, $f' = 1$. Para $x < 5$, $f' = -1$. Nunca é zero.
>
> Em **$x = 5$** os dois lados discordam: a derivada não existe, e o 5 está no domínio. É o único ponto crítico.

**3.** Uma função derivável tem $f'(4) = 7$. Pode ter um topo em 4?

> [!resposta] Ver a resposta
>
> Não no interior: ali um topo exigiria $f'(4) = 0$, e $7 \neq 0$. A curva está subindo.
>
> Só pode se 4 for a **ponta direita** do intervalo.
