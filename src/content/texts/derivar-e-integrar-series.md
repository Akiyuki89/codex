> [!definicao]
>
> Dentro do raio de convergência, derive e integre uma série de potências **como se fosse um polinômio**:

$$
\left(\sum c_n x^n\right)' = \sum n c_n x^{n-1} \qquad\qquad \int \sum c_n x^n\, dx = C + \sum \frac{c_n x^{n+1}}{n + 1}
$$

> [!analogia] A receita que rende outras
>
> Quem sabe fazer massa de bolo faz também cupcake e rocambole, mudando um passo. Da série de $\frac{1}{1 - x}$, derivando ou integrando, saem **de graça** as do logaritmo, do arco tangente e de muitas outras. Não é preciso recomeçar do zero.

```figura
titulo: Integrar 1/(1 + x) termo a termo fabrica o logaritmo
plano: -1.1 2 -2.6 2.2
altura: 280
controle: n 1 15 3 1
leitura: x − x²/2 + x³/3 − … com {n} termos
curva neutro: ln(1+x) -0.95 2
curva verde: soma((-1)^(k+1)*x^k/k,1,n) -0.95 1.45
ponto ambar: 1 ln(2)
```

## O logaritmo

### 1. Comece pela conhecida

$\frac{1}{1 + x} = 1 - x + x^2 - x^3 + \ldots$

### 2. Integre os dois lados

$\ln(1 + x) = C + x - \frac{x^2}{2} + \frac{x^3}{3} - \ldots$

### 3. Ache o C

$x = 0$: $\ln 1 = 0$, então $C = 0$

### 4. Pronto

Vale para $-1 < x \le 1$

$$
\ln(1 + x) = \sum_{n=1}^{\infty} (-1)^{n+1}\frac{x^n}{n}
$$

Com $x = 1$: $\ln 2 = 1 - \frac{1}{2} + \frac{1}{3} - \ldots$ É a [harmônica alternada](/conceitos/teste-de-leibniz), e agora você sabe de onde vem o valor.

## O arco tangente

Integre $\frac{1}{1 + x^2} = 1 - x^2 + x^4 - \ldots$:

$$
\arctg x = x - \frac{x^3}{3} + \frac{x^5}{5} - \frac{x^7}{7} + \ldots
$$

Com $x = 1$: $\frac{\pi}{4} = 1 - \frac{1}{3} + \frac{1}{5} - \ldots$

## Derivar

Derive $\frac{1}{1 - x} = 1 + x + x^2 + x^3 + \ldots$:

$$
\frac{1}{(1 - x)^2} = 1 + 2x + 3x^2 + 4x^3 + \ldots = \sum_{n=1}^{\infty} n x^{n-1}
$$

E agora some séries que pareciam impossíveis. **$\sum_{n=1}^{\infty} \frac{n}{2^n}$:** multiplique a fórmula por $x$ e use $x = \frac{1}{2}$:

$$
\sum n x^n = \frac{x}{(1 - x)^2} = \frac{1/2}{1/4} = 2
$$

> [!sim] Some com uma função
>
> Para calcular uma série de números, ache a **função** da qual ela é um caso particular. Depois substitua o $x$.

## O raio não muda, as pontas podem

| Série | Intervalo |
| --- | --- |
| $\sum x^n$ | $(-1, 1)$ |
| integral: $\sum \frac{x^n}{n}$ | $[-1, 1)$ |
| integral de novo: $\sum \frac{x^n}{n^2}$ | $[-1, 1]$ |

Integrar **melhora** as pontas, porque divide por $n$. Derivar **piora**, porque multiplica.

> [!nao] Usar fora do raio
>
> $\ln 3 = \ln(1 + 2) = 2 - 2 + \frac{8}{3} - 4 + \ldots$ não funciona: $x = 2$ está fora. As somas disparam, embora $\ln 3$ exista.

> [!nao] Esquecer a constante
>
> Sem achar o $C$, a série de $\ln(2 + x)$, por exemplo, sai errada por $\ln 2$.

> [!atencao] Só séries de potências têm essa garantia
>
> Para outras somas infinitas de funções, derivar termo a termo pode dar errado. $\sum \frac{\operatorname{sen}(n^2 x)}{n^2}$ converge, e a série das derivadas, $\sum \cos(n^2 x)$, não.

## Indo mais fundo: calcular pi como em 1706

$\arctg x$ converge rápido quando $x$ é **pequeno**. $\arctg 1$ é o pior caso. **John Machin** encontrou, em 1706, uma identidade com ângulos pequenos:

$$
\frac{\pi}{4} = 4\arctg\frac{1}{5} - \arctg\frac{1}{239}
$$

Ela sai da fórmula da [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos). Agora cada termo é 25 vezes menor que o anterior, ou mais. Com **5** termos do primeiro e 2 do segundo, já se tem $\pi$ com 7 casas. Machin chegou a **100 casas**, à mão.

A mesma ideia, com outras identidades, sustentou todos os recordes de $\pi$ por mais de 250 anos, inclusive os primeiros feitos por computador. A série ruim de Leibniz só precisava do $x$ certo.

## Treine

**1.** Escreva $\ln(1 - x)$ como série.

> [!resposta] Ver a resposta
>
> Troque $x$ por $-x$: $-x - \frac{x^2}{2} - \frac{x^3}{3} - \ldots$

**2.** Quanto vale $\sum_{n=1}^{\infty} \frac{1}{n 3^n}$?

> [!resposta] Ver a resposta
>
> $-\ln\left(1 - \frac{1}{3}\right) = \ln\frac{3}{2}$.

**3.** Quanto vale $\sum_{n=1}^{\infty} \frac{n}{3^n}$?

> [!resposta] Ver a resposta
>
> $\frac{1/3}{(2/3)^2} = \frac{3}{4}$.
