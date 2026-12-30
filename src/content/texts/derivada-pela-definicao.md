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

$$
f(x + h) = 3(x + h)^2 - 5(x + h) = 3x^2 + 6xh + 3h^2 - 5x - 5h
$$

Subtraia $f(x)$. Tudo o que não tem $h$ **some**:

$$
6xh + 3h^2 - 5h
$$

Divida por $h$ e encolha:

$$
6x + 3h - 5 \;\to\; f'(x) = 6x - 5
$$

> [!sim] O teste do meio do caminho
>
> Depois de subtrair, **todo** termo deve ter um $h$. Se sobrou algum sem, há erro de sinal ou faltou abrir um quadrado.

## Exemplo 2: uma fração

**$f(x) = \frac{1}{x}$.**

$$
\frac{1}{x + h} - \frac{1}{x} = \frac{x - (x + h)}{x(x + h)} = \frac{-h}{x(x + h)}
$$

Dividindo por $h$: $\frac{-1}{x(x + h)}$. Encolhendo:

$$
f'(x) = -\frac{1}{x^2}
$$

É sempre negativa: a curva $\frac{1}{x}$ **desce** em todo lugar.

## Exemplo 3: uma raiz

**$f(x) = \sqrt{x}$.** Aqui entra o conjugado:

$$
\frac{\sqrt{x + h} - \sqrt{x}}{h} = \frac{(x + h) - x}{h(\sqrt{x + h} + \sqrt{x})} = \frac{1}{\sqrt{x + h} + \sqrt{x}}
$$

Encolhendo:

$$
f'(x) = \frac{1}{2\sqrt{x}}
$$

## Exemplo 4: em um ponto só

**$f(x) = x^3$, em $x = 2$.** Se só querem um ponto, use o número desde o começo:

$$
\frac{(2 + h)^3 - 8}{h} = \frac{12h + 6h^2 + h^3}{h} = 12 + 6h + h^2 \;\to\; 12
$$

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

O motivo está no [binômio](/conceitos/binomio-de-newton). Ao abrir $(x + h)^n$, o primeiro termo é $x^n$, que se cancela. O segundo é $n x^{n - 1} h$, que sobrevive. Todos os outros têm $h^2$ ou mais e morrem quando $h$ encolhe. Essa é a [regra da potência](/conceitos/regra-da-potencia).

## Treine

**1.** $f(x) = 7x + 4$, pela definição.

> [!resposta] Ver a resposta
>
> $\frac{7h}{h} = 7$. A derivada é **7**.

**2.** $f(x) = x^2 + 3x$, pela definição.

> [!resposta] Ver a resposta
>
> $\frac{2xh + h^2 + 3h}{h} = 2x + h + 3 \to 2x + 3$.

**3.** De que função é esta derivada, e em que ponto? $\lim_{h \to 0} \frac{\sqrt{16 + h} - 4}{h}$

> [!resposta] Ver a resposta
>
> De $\sqrt{x}$ em $x = 16$. Vale $\frac{1}{2 \cdot 4} = \frac{1}{8}$.
