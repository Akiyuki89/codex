> [!definicao]
>
> Calcular **pela definição** é achar a derivada direto do limite, sem usar regra pronta:

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
$$

> [!analogia] Aprender a fazer o bolo
>
> No dia a dia, você compra o bolo pronto: são as regras de derivação. Mas quem já fez um, da farinha ao forno, sabe **o que tem dentro** e percebe quando algo deu errado. Faça alguns à mão. Depois, compre pronto com a consciência tranquila.

```figura
titulo: As peças da fórmula no gráfico
plano: -0.5 4.5 -1 9
altura: 290
marcas: 0 0
curva verde: 0.4*x^2+0.6 0 4.4
passo: Um ponto em x, na altura f(x).
ponto ambar: 1.5 1.5 | f(x) @ 1.2 2.3
tracejado neutro: 1.5 0 1.5 1.5 | x @ 1.5 -0.5
passo: Outro um pouco adiante, em x + h.
ponto ambar: 1.5 1.5 | f(x) @ 1.2 2.3
ponto ambar: 3.5 5.5 | f(x + h) @ 2.9 6.3
tracejado neutro: 1.5 0 1.5 1.5 | x @ 1.5 -0.5
tracejado neutro: 3.5 0 3.5 5.5 | x + h @ 3.5 -0.5
passo: Subiu f(x + h) − f(x). Andou h. Divida um pelo outro.
ponto ambar: 1.5 1.5
ponto ambar: 3.5 5.5
segmento lilas: 1.5 1.5 3.5 1.5 | h @ 2.5 0.9
segmento lilas: 3.5 1.5 3.5 5.5 | subiu @ 4 3.5
segmento ambar: 1.5 1.5 3.5 5.5
```

## Os quatro passos

### 1. Troque

Escreva $f(x + h)$: ponha $x + h$ em **todo** lugar em que há $x$.

### 2. Subtraia

Tire $f(x)$ e simplifique.

### 3. Divida por h

O $h$ deve sair em evidência e se cortar.

### 4. Encolha

Faça $h \to 0$ no que sobrou.

## Exemplo 1: um polinômio

**$f(x) = 3x^2 - 5x$.**

```conta
Os quatro passos em $3x^2 - 5x$
f(x + h) = 3(x + h)^2 - 5(x + h) | troque todo $x$ por $x + h$
= 3(x^2 + 2xh + h^2) - 5x - 5h | abra o quadrado; distribua o $-5$
= 3x^2 + 6xh + 3h^2 - 5x - 5h | distribua o 3
f(x + h) - f(x) = 6xh + 3h^2 - 5h | subtraia $3x^2 - 5x$: tudo sem $h$ **some**
\frac{h(6x + 3h - 5)}{h} = 6x + 3h - 5 | $h$ em evidência; corte
h \to 0 \Rightarrow f'(x) = 6x - 5 | só o $3h$ desaparece
```

Usando: em $x = 2$, a inclinação é $6 \cdot 2 - 5 = 7$. Confira com um passinho de $0,001$: $f(2,001) - f(2) = 2,007003 - 2 = 0,007003$, e $\frac{0,007003}{0,001} = 7,003$.

> [!sim] O teste do meio do caminho
>
> Depois de subtrair, **todo** termo deve ter um $h$. Se sobrou algum sem, há erro de sinal ou faltou abrir um quadrado.

## Exemplo 2: uma fração

**$f(x) = \frac{1}{x}$.**

```conta
Os quatro passos em $\frac{1}{x}$
\frac{1}{x + h} - \frac{1}{x} | troque e subtraia
= \frac{x - (x + h)}{x(x + h)} | mesmo denominador: cada um multiplica o de baixo do outro
= \frac{-h}{x(x + h)} | o $x$ cancela; cuidado com o parêntese
\frac{-h}{x(x + h)} \cdot \frac{1}{h} = \frac{-1}{x(x + h)} | dividir por $h$ é multiplicar por $\frac{1}{h}$
h \to 0 \Rightarrow f'(x) = -\frac{1}{x^2} | $x + h$ vira $x$
f'(2) = -\frac{1}{4} | usando: em $x = 2$, desce $0,25$ para cada 1
```

É sempre negativa: a curva $\frac{1}{x}$ **desce** em todo lugar.

## Exemplo 3: uma raiz

**$f(x) = \sqrt{x}$.** Aqui entra o conjugado:

```conta
Os quatro passos em $\sqrt{x}$
\frac{\sqrt{x + h} - \sqrt{x}}{h} | troque, subtraia e ponha sobre $h$: dá $\frac{0}{0}$
\cdot\; \frac{\sqrt{x + h} + \sqrt{x}}{\sqrt{x + h} + \sqrt{x}} | multiplique pelo conjugado, que vale 1
= \frac{(x + h) - x}{h(\sqrt{x + h} + \sqrt{x})} | diferença de quadrados: as raízes de cima somem
= \frac{h}{h(\sqrt{x + h} + \sqrt{x})} = \frac{1}{\sqrt{x + h} + \sqrt{x}} | o $x$ cancela, e o $h$ se corta
h \to 0 \Rightarrow f'(x) = \frac{1}{2\sqrt{x}} | duas raízes iguais somadas
f'(9) = \frac{1}{2 \cdot 3} = \frac{1}{6} | usando em $x = 9$
```

## Exemplo 4: em um ponto só

**$f(x) = x^3$, em $x = 2$.** Se só querem um ponto, use o número desde o começo:

```conta
Os quatro passos em $x^3$, no ponto 2
(2 + h)^3 = 2^3 + 3 \cdot 2^2 h + 3 \cdot 2h^2 + h^3 | cubo de uma soma: coeficientes 1, 3, 3, 1
= 8 + 12h + 6h^2 + h^3 | faça as contas
(2 + h)^3 - 8 = 12h + 6h^2 + h^3 | tire $f(2) = 8$
\frac{12h + 6h^2 + h^3}{h} = 12 + 6h + h^2 | divida cada parcela por $h$
h \to 0 \Rightarrow f'(2) = 12 | sobra quem não tem mais $h$
```

## Os erros mais comuns

> [!nao] $f(x + h)$ não é $f(x) + h$
>
> Se $f(x) = x^2$, então $f(x + h) = (x + h)^2$, e não $x^2 + h$. O $h$ entra **na máquina**, junto com o $x$.

> [!nao] $(x + h)^2$ não é $x^2 + h^2$
>
> Falta o $2xh$. E ele é justamente o termo que vira a derivada.

> [!nao] Esquecer os parênteses
>
> $f(x + h) - f(x)$, com $f(x) = 3x^2 - 5x$, tira o $f(x)$ **inteiro**: $-(3x^2 - 5x) = -3x^2 + 5x$.

## Indo mais fundo: um padrão aparece

Junte os resultados feitos pela definição:

| Função | Derivada |
| --- | --- |
| $x$ | $1$ |
| $x^2$ | $2x$ |
| $x^3$ | $3x^2$ |
| $x^{-1}$ | $-x^{-2}$ |
| $x^{\frac{1}{2}}$ | $\frac{1}{2}x^{-\frac{1}{2}}$ |

Viu? O expoente **desce multiplicando**, e o novo expoente é **um a menos**:

$$
\frac{d}{dx} x^n = n x^{n - 1}
$$

O motivo está no [binômio](/conceitos/binomio-de-newton). Ao abrir $(x + h)^n$, o primeiro termo é $x^n$, que se cancela. O segundo é $n x^{n - 1} h$, que sobrevive. Todos os outros têm $h^2$ ou mais e morrem quando $h$ encolhe. Com $n = 3$:

```conta
A derivada de $x^3$ em qualquer ponto
(x + h)^3 = x^3 + 3x^2h + 3xh^2 + h^3 | abra o cubo
\frac{3x^2h + 3xh^2 + h^3}{h} = 3x^2 + 3xh + h^2 | tire $x^3$ e divida por $h$
h \to 0 \Rightarrow 3x^2 | confira com o exemplo 4: $3 \cdot 2^2 = 12$
```

Essa é a [regra da potência](/conceitos/regra-da-potencia).

## Treine

**1.** $f(x) = 7x + 4$, pela definição.

> [!resposta] Ver a resposta
>
> $f(x + h) = 7x + 7h + 4$. Subtraia $7x + 4$: sobra $7h$.
>
> $\frac{7h}{h} = 7$. A derivada é **7**.

**2.** $f(x) = x^2 + 3x$, pela definição.

> [!resposta] Ver a resposta
>
> $f(x + h) = x^2 + 2xh + h^2 + 3x + 3h$. Subtraia $x^2 + 3x$:
>
> $$
> \frac{2xh + h^2 + 3h}{h} = 2x + h + 3 \to 2x + 3
> $$

**3.** De que função é esta derivada, e em que ponto? $\lim_{h \to 0} \frac{\sqrt{16 + h} - 4}{h}$

> [!resposta] Ver a resposta
>
> Compare com $\frac{f(a + h) - f(a)}{h}$: $f(a + h) = \sqrt{16 + h}$ e $f(a) = 4 = \sqrt{16}$.
>
> É a derivada de **$\sqrt{x}$ em $x = 16$**.
>
> $$
> \frac{1}{2\sqrt{16}} = \frac{1}{2 \cdot 4} = \frac{1}{8}
> $$
