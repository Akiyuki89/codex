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

```conta
Fabricar o logaritmo
\frac{1}{1 + x} = 1 - x + x^2 - x^3 + \ldots | geométrica de razão $-x$, para $\lvert x \rvert < 1$
\int \frac{1}{1 + x}\, dx = \ln(1 + x) | o lado esquerdo, pela tabela
\int (1 - x + x^2 - \ldots)\, dx = C + x - \frac{x^2}{2} + \frac{x^3}{3} - \ldots | o lado direito, termo a termo: some 1 ao expoente e divida
x = 0: \; \ln 1 = 0 = C | use o centro para achar a constante
\ln(1 + x) = x - \frac{x^2}{2} + \frac{x^3}{3} - \ldots | vale para $-1 < x \le 1$
```

$$
\ln(1 + x) = \sum_{n=1}^{\infty} (-1)^{n+1}\frac{x^n}{n}
$$

```conta
Calcular $\ln 1,5$ com $x = 0,5$
0,5 - \frac{0,25}{2} = 0,375 | dois termos
0,375 + \frac{0,125}{3} = 0,41667 | três
0,41667 - \frac{0,0625}{4} = 0,40104 | quatro
0,40104 + \frac{0,03125}{5} = 0,40729 | cinco; o valor é $0,40547$, e as somas pulam em volta dele
```

Com $x = 1$: $\ln 2 = 1 - \frac{1}{2} + \frac{1}{3} - \ldots$ É a [harmônica alternada](/conceitos/teste-de-leibniz), e agora você sabe de onde vem o valor.

## O arco tangente

```conta
Fabricar o arco tangente
\frac{1}{1 + x^2} = 1 - x^2 + x^4 - x^6 + \ldots | geométrica de razão $-x^2$
\int \frac{1}{1 + x^2}\, dx = \arctg x | o lado esquerdo, pela tabela
C + x - \frac{x^3}{3} + \frac{x^5}{5} - \frac{x^7}{7} + \ldots | o lado direito, termo a termo
x = 0: \; \arctg 0 = 0 = C | a constante some
\arctg x = x - \frac{x^3}{3} + \frac{x^5}{5} - \frac{x^7}{7} + \ldots | pronto
```

Com $x = 1$, o ângulo de tangente 1 é 45°, ou $\frac{\pi}{4}$: $\frac{\pi}{4} = 1 - \frac{1}{3} + \frac{1}{5} - \ldots$

## Derivar

```conta
Derivar os dois lados
\frac{1}{1 - x} = 1 + x + x^2 + x^3 + \ldots | a geométrica
\left((1 - x)^{-1}\right)' = -1 \cdot (1 - x)^{-2} \cdot (-1) | cadeia: a derivada de $1 - x$ é $-1$
= \frac{1}{(1 - x)^2} | menos vezes menos dá mais
(1 + x + x^2 + x^3 + \ldots)' = 1 + 2x + 3x^2 + \ldots | o lado direito, termo a termo
\frac{1}{(1 - x)^2} = \sum_{n=1}^{\infty} n x^{n-1} | iguale os dois
```

E agora some séries que pareciam impossíveis.

```conta
$\sum_{n=1}^{\infty} \frac{n}{2^n}$
\sum_{n=1}^{\infty} n x^n = \frac{x}{(1 - x)^2} | multiplique a fórmula por $x$: $x \cdot x^{n-1} = x^n$
x = \frac{1}{2}: \; \frac{\frac{1}{2}}{\left(\frac{1}{2}\right)^2} = \frac{\frac{1}{2}}{\frac{1}{4}} = 2 | use $x = \frac{1}{2}$, que está dentro do raio
0,5 + 0,5 + 0,375 + 0,25 + 0,156 + \ldots = 2 | cinco termos já dão 1,78
```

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
> Sem achar o $C$, a série de $\ln(2 + x)$, por exemplo, sai errada por $\ln 2$:
>
> $$
> \ln(2 + x) = \ln 2 + \ln\left(1 + \frac{x}{2}\right) = \ln 2 + \frac{x}{2} - \frac{x^2}{8} + \ldots
> $$

> [!atencao] Só séries de potências têm essa garantia
>
> Para outras somas infinitas de funções, derivar termo a termo pode dar errado. $\sum \frac{\operatorname{sen}(n^2 x)}{n^2}$ converge, e a série das derivadas, $\sum \cos(n^2 x)$, não.

## Indo mais fundo: calcular pi como em 1706

$\arctg x$ converge rápido quando $x$ é **pequeno**. $\arctg 1$ é o pior caso. **John Machin** encontrou, em 1706, uma identidade com ângulos pequenos:

$$
\frac{\pi}{4} = 4\arctg\frac{1}{5} - \arctg\frac{1}{239}
$$

Ela sai da fórmula da [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos). Chame de $a$ o ângulo de tangente $\frac{1}{5}$.

```conta
De onde vem a identidade de Machin
\tg 2a = \frac{2 \cdot \frac{1}{5}}{1 - \frac{1}{25}} = \frac{2}{5} \cdot \frac{25}{24} = \frac{5}{12} | tangente do dobro
\tg 4a = \frac{2 \cdot \frac{5}{12}}{1 - \frac{25}{144}} = \frac{5}{6} \cdot \frac{144}{119} = \frac{120}{119} | dobre de novo: quase 1, então $4a$ passa um pouquinho de 45°
\tg\left(4a - \frac{\pi}{4}\right) = \frac{\frac{120}{119} - 1}{1 + \frac{120}{119}} | tangente da diferença, com $\operatorname{tg}\frac{\pi}{4} = 1$
= \frac{\frac{1}{119}}{\frac{239}{119}} = \frac{1}{239} | o tamanho do que passou
4a - \frac{\pi}{4} = \arctg\frac{1}{239} | isole o $\frac{\pi}{4}$ e está pronta
```

Com números: $4(4 \cdot 0,1973956 - 0,0041841) = 4 \cdot 0,7853983 = 3,141593$.

Agora cada termo é 25 vezes menor que o anterior, ou mais. Com **5** termos do primeiro e 2 do segundo, já se tem $\pi$ com 7 casas. Machin chegou a **100 casas**, à mão.

A mesma ideia, com outras identidades, sustentou todos os recordes de $\pi$ por mais de 250 anos, inclusive os primeiros feitos por computador. A série ruim de Leibniz só precisava do $x$ certo.

## Treine

**1.** Escreva $\ln(1 - x)$ como série.

> [!resposta] Ver a resposta
>
> Troque $x$ por $-x$ em $x - \frac{x^2}{2} + \frac{x^3}{3} - \ldots$:
>
> $$
> (-x) - \frac{(-x)^2}{2} + \frac{(-x)^3}{3} - \ldots = -x - \frac{x^2}{2} - \frac{x^3}{3} - \ldots
> $$
>
> Todos os sinais ficam negativos. Faz sentido: $\ln$ de um número menor que 1 é negativo.

**2.** Quanto vale $\sum_{n=1}^{\infty} \frac{1}{n 3^n}$?

> [!resposta] Ver a resposta
>
> $\frac{1}{n 3^n} = \frac{x^n}{n}$ com $x = \frac{1}{3}$. Pelo exercício 1, $\sum \frac{x^n}{n} = -\ln(1 - x)$.
>
> $$
> -\ln\left(1 - \frac{1}{3}\right) = -\ln\frac{2}{3} = \ln\frac{3}{2} \approx 0,405
> $$

**3.** Quanto vale $\sum_{n=1}^{\infty} \frac{n}{3^n}$?

> [!resposta] Ver a resposta
>
> Use $\sum n x^n = \frac{x}{(1 - x)^2}$ com $x = \frac{1}{3}$:
>
> $$
> \frac{\frac{1}{3}}{\left(\frac{2}{3}\right)^2} = \frac{1}{3} \cdot \frac{9}{4} = \frac{3}{4}
> $$
