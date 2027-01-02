> [!definicao]
>
> O **teorema fundamental do cálculo** tem duas partes. A primeira: a derivada desfaz a integral. É o que liga as [somas de Riemann](/conceitos/somas-de-riemann) às antiderivadas. A segunda: para calcular uma integral definida, calcule a antiderivada nas duas pontas e subtraia.

$$
\frac{d}{dx}\int_a^x f(t)\, dt = f(x) \qquad\qquad \int_a^b f(x)\, dx = F(b) - F(a)
$$

> [!analogia] A escada e o altímetro
>
> Você sobe uma trilha e quer saber quanto **subiu no total**. Um jeito: medir cada degrau e somar os 5 mil degraus. Outro: olhar o altímetro no **fim** e no **começo** e subtrair. Dá o mesmo. Os degraus são $f(x)\, dx$. O altímetro é $F$. O teorema diz que somar todas as mudancinhas dá a mudança total. Só as pontas importam.

```figura
titulo: A altura da curva é a rapidez com que a área cresce
plano: -0.4 6 -0.6 4.4
altura: 280
marcas: 1 1
controle: x 0.5 5.25 2 0.25
leitura: área até {x} = {2*x+1-cos(x)}   altura em {x} = {2+sen(x)}
curva neutro: 2+sen(x) 0 5.8
area verde: 2+sen(x) 0 x
retangulo ambar: x 0 0.25 2+sen(x)
```

A tira âmbar é o que a área **ganha** no próximo passo. A largura é o passo, e a altura é $f(x)$.

## Parte 2: a que calcula

**$\int_1^3 x^2\, dx$.**

### 1. Antiderivada

$F(x) = \frac{x^3}{3}$

### 2. Ponta de cima

$F(3) = 9$

### 3. Ponta de baixo

$F(1) = \frac{1}{3}$

### 4. Subtraia

$9 - \frac{1}{3} = \frac{26}{3}$

A escrita da subtração usa um colchete:

$$
\int_1^3 x^2\, dx = \left[\frac{x^3}{3}\right]_1^3 = \frac{27}{3} - \frac{1}{3} = \frac{26}{3}
$$

> [!sim] E o + C?
>
> Some. $(F(b) + C) - (F(a) + C) = F(b) - F(a)$. Em integral definida, não escreva.

Compare com o trabalho da [integral definida pela definição](/conceitos/integral-definida). Uma página virou uma linha.

## Mais dois

```conta
O arco do seno
\int_0^{\pi} \operatorname{sen} x\, dx = \big[-\cos x\big]_0^{\pi} | a função cuja derivada é $\operatorname{sen} x$ é $-\cos x$
= (-\cos\pi) - (-\cos 0) | ponta de cima menos ponta de baixo, com parênteses
= -(-1) - (-1) | $\cos\pi = -1$ e $\cos 0 = 1$
= 1 + 1 = 2 | menos com menos dá mais, duas vezes
```

```conta
A área de $\frac{1}{x}$ entre 1 e $e$
\int_1^{e} \frac{1}{x}\, dx = \big[\ln x\big]_1^{e} | a derivada de $\ln x$ é $\frac{1}{x}$
= \ln e - \ln 1 | ponha as duas pontas
= 1 - 0 = 1 | $e^1 = e$ e $e^0 = 1$
```

O arco do seno tem área **exatamente 2**. Ninguém esperava um número tão redondo de uma curva tão torta.

> [!nao] Trocar a ordem
>
> É **cima menos baixo**: $F(b) - F(a)$. E cuidado com o sinal quando $F(a)$ é negativo: use parênteses.

> [!nao] Usar com função que explode
>
> $\left[-\frac{1}{x}\right]_{-1}^{1} = -2$ para $\frac{1}{x^2}$ é falso. A função não é contínua em 0, e o teorema não se aplica.

## Parte 1: a que explica

Chame de $A(x)$ a área acumulada de $a$ até $x$. Com que rapidez ela cresce?

```conta
A área cresce na velocidade da altura
A(x + h) - A(x) = \int_x^{x+h} f(t)\, dt | área até $x + h$ menos área até $x$: sobra uma **tira**
m \cdot h \le A(x + h) - A(x) \le M \cdot h | a tira cabe entre dois retângulos de largura $h$: o da menor altura, $m$, e o da maior, $M$
m \le \frac{A(x + h) - A(x)}{h} \le M | divida por $h$, que é positivo
h \to 0 \Rightarrow m \to f(x),\ M \to f(x) | com a tira fininha, a menor e a maior altura se juntam em $f(x)$: é aqui que a função precisa ser contínua
A'(x) = f(x) | o que está preso entre duas coisas que vão para $f(x)$ vai junto
```

Com números, para $f(t) = t^2$ em $x = 3$: a área até 3 é $9$. Ande $h = 0,01$.

```conta
Conferir com uma tira de verdade
A(3,01) = \frac{3,01^3}{3} = 9,0903 | a área até 3,01
A(3,01) - A(3) = 0,0903 | o que a tira acrescentou
\frac{0,0903}{0,01} = 9,03 | área dividida pela largura: a altura média da tira
f(3) = 3^2 = 9 | com $h$ menor, 9,03 chega a 9
```

Agora a parte 2 sai da parte 1:

```conta
Por que $F(b) - F(a)$
A'(x) = f(x) = F'(x) | $A$ e $F$ têm a **mesma** derivada
A(x) = F(x) + C | então só podem diferir por uma constante
0 = A(a) = F(a) + C | de $a$ até $a$ não há área nenhuma
C = -F(a) | isole a constante
\int_a^b f(x)\, dx = A(b) = F(b) - F(a) | ponha $x = b$ e troque o $C$
```

## Derivar uma integral

**$\frac{d}{dx}\int_2^x e^{t^2}\, dt = e^{x^2}$.** Direto, e sem saber a antiderivada, que nem tem fórmula.

Se o limite de cima é uma **função**, entra a cadeia:

$$
\frac{d}{dx}\int_a^{g(x)} f(t)\, dt = f(g(x)) \cdot g'(x)
$$

```conta
Derivar $\int_0^{x^2} \cos t\, dt$, e conferir pelo caminho longo
g(x) = x^2 \qquad g'(x) = 2x | o limite de cima é uma função de $x$
\cos(g(x)) \cdot g'(x) = \cos(x^2) \cdot 2x | pela regra: ponha $g$ no lugar do $t$ e multiplique pela derivada
\int_0^{x^2} \cos t\, dt = \operatorname{sen}(x^2) - \operatorname{sen} 0 | pelo caminho longo: resolva a integral antes
\left(\operatorname{sen}(x^2)\right)' = \cos(x^2) \cdot 2x | e derive: o mesmo resultado
```

E com funções nos dois limites, uma soma e a outra desconta:

$$
\frac{d}{dx}\int_{h(x)}^{g(x)} f(t)\, dt = f(g)g' - f(h)h'
$$

> [!atencao] Por que t?
>
> Dentro da integral, use uma letra diferente do limite. $\int_0^x x^2\, dx$ usa a mesma letra para duas coisas. Escreva $\int_0^x t^2\, dt$.

## Indo mais fundo: por que é “fundamental”

Antes dele, havia **dois** assuntos separados. Um era o problema das tangentes: inclinação, velocidade. O outro, muito mais antigo, o problema das áreas. Ninguém tinha motivo para achar que se conheciam. Isaac Barrow, professor de Newton, percebeu a ligação em linguagem geométrica. Newton e Leibniz entenderam que ela era uma **máquina**.

A ideia é mais geral do que parece. “Somar as mudanças no interior dá a diferença na **borda**.” Aqui, o interior é um intervalo, e a borda, dois pontos. Em uma região do plano, a borda é uma curva, e o teorema se chama [Green](/conceitos/teorema-de-green). Em um sólido, a borda é uma superfície, e se chama [Gauss](/conceitos/teorema-de-gauss). São todos [o mesmo teorema](/conceitos/um-teorema-so), crescendo de dimensão.

## Treine

**1.** $\int_0^2 (3x^2 + 1)\, dx$

> [!resposta] Ver a resposta
>
> Antiderivada: $x^3 + x$.
>
> Em 2: $8 + 2 = 10$. Em 0: $0$.
>
> $10 - 0$ = **10**.

**2.** $\int_1^4 \frac{1}{\sqrt{x}}\, dx$

> [!resposta] Ver a resposta
>
> Escreva $\frac{1}{\sqrt{x}} = x^{-1/2}$. Some 1 ao expoente e divida por ele: $\frac{x^{1/2}}{1/2} = 2\sqrt{x}$.
>
> $2\sqrt{4} - 2\sqrt{1} = 4 - 2$ = **2**.

**3.** $\frac{d}{dx}\int_1^{x^3} \ln t\, dt$

> [!resposta] Ver a resposta
>
> $g(x) = x^3$ e $g'(x) = 3x^2$.
>
> $$
> \ln(x^3) \cdot 3x^2 = 3\ln x \cdot 3x^2
> $$
>
> Como $\ln(x^3) = 3\ln x$, o resultado é **$9x^2\ln x$**.
