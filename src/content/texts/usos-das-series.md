> [!definicao]
>
> Uma série troca uma função difícil por **potências de $x$**. Potências são fáceis de dividir, derivar, integrar e calcular. É por isso que elas resolvem tantos problemas diferentes.

> [!analogia] Trocar em miúdos
>
> Com uma nota de 200, você não paga o ônibus nem divide a conta. Troque em notas menores: agora dá para fazer **qualquer** operação. A série é trocar em miúdos uma função como $e^{-x^2}$, que ninguém consegue integrar inteira.

```figura
titulo: Uma integral sem fórmula, calculada com polinômios
plano: -0.1 1.6 -0.6 1.5
altura: 270
marcas: 0.5 0.5
controle: n 0 6 1 1
leitura: ∫ de 0 a 1 = {soma((-1)^k/(fat(k)*(2*k+1)),0,n)}
area verde: soma((-1)^k*x^(2*k)/fat(k),0,n) 0 1
curva neutro: exp(-x^2) 0 1.6
curva verde: soma((-1)^k*x^(2*k)/fat(k),0,n) 0 1.6
```

## 1. Limites

**$\lim_{x \to 0} \frac{\operatorname{sen} x - x}{x^3}$.** Com L'Hôpital, são três rodadas. Com série:

```conta
Trocar o seno pela série
\sen x - x = \left(x - \frac{x^3}{6} + \frac{x^5}{120} - \ldots\right) - x | escreva o seno como polinômio
= -\frac{x^3}{6} + \frac{x^5}{120} - \ldots | o $x$ cancela: sobrou o que importa
\frac{\sen x - x}{x^3} = -\frac{1}{6} + \frac{x^2}{120} - \ldots | divida cada termo por $x^3$
\lim_{x \to 0} \frac{\sen x - x}{x^3} = -\frac{1}{6} | com $x = 0$, os outros termos somem
```

Teste com $x = 0,1$: $\frac{0,0998334 - 0,1}{0,001} = -0,1666$.

> [!sim] Quantos termos usar?
>
> Até aparecer o primeiro que **não cancela**. O resto some no limite.

```conta
Outro: $\lim_{x \to 0} \frac{e^x - 1 - x}{1 - \cos x}$
e^x - 1 - x = \frac{x^2}{2} + \frac{x^3}{6} + \ldots | os dois primeiros termos da exponencial cancelam
1 - \cos x = \frac{x^2}{2} - \frac{x^4}{24} + \ldots | o 1 do cosseno cancela
\frac{\frac{x^2}{2} + \frac{x^3}{6} + \ldots}{\frac{x^2}{2} - \frac{x^4}{24} + \ldots} = \frac{\frac{1}{2} + \frac{x}{6} + \ldots}{\frac{1}{2} - \frac{x^2}{24} + \ldots} | divida em cima e embaixo por $x^2$
\to \frac{\frac{1}{2}}{\frac{1}{2}} = 1 | os outros termos vão a zero
```

## 2. Integrais sem fórmula

```conta
Calcular $\int_0^1 e^{-x^2}\, dx$
e^{-x^2} = 1 - x^2 + \frac{x^4}{2!} - \frac{x^6}{3!} + \frac{x^8}{4!} - \ldots | $-x^2$ no lugar do expoente
\int_0^1 x^{2n}\, dx = \left[\frac{x^{2n+1}}{2n + 1}\right]_0^1 = \frac{1}{2n + 1} | cada potência se integra pela regra de sempre
1 - \frac{1}{3} + \frac{1}{2 \cdot 5} - \frac{1}{6 \cdot 7} + \frac{1}{24 \cdot 9} - \ldots | o fatorial e o $2n + 1$ embaixo
= 1 - \frac{1}{3} + \frac{1}{10} - \frac{1}{42} + \frac{1}{216} - \ldots | faça os produtos
```

```conta
Somar
1 - 0,33333 = 0,66667 | dois termos
0,66667 + 0,1 = 0,76667 | três
0,76667 - 0,02381 = 0,74286 | quatro
0,74286 + 0,00463 = 0,74749 | cinco
```

Com sete termos, $0,74684$. O exato é $0,74682$, e a [série alternada](/conceitos/teste-de-leibniz) ainda dá a margem de erro de graça.

## 3. Somas exatas

Reconheça a função:

| Soma | É | Vale |
| --- | --- | --- |
| $\sum \frac{1}{n!}$ | $e^x$ em 1 | $e$ |
| $\sum \frac{(-1)^n}{(2n)!}$ | $\cos x$ em 1 | $\cos 1$ |
| $\sum \frac{2^n}{n!}$ | $e^x$ em 2 | $e^2$ |
| $\sum_{n \ge 1} \frac{1}{n 2^n}$ | $-\ln(1 - x)$ em $\frac{1}{2}$ | $\ln 2$ |

## 4. Derivadas de ordem absurda

**Qual é a 10ª derivada de $e^{x^2}$ em 0?** A série tem $x^{10}$ com coeficiente $\frac{1}{5!}$. E esse coeficiente é $\frac{f^{(10)}(0)}{10!}$:

$$
f^{(10)}(0) = \frac{10!}{5!} = 30\,240
$$

```conta
Por que dá isso
e^{x^2} = 1 + x^2 + \frac{x^4}{2!} + \frac{x^6}{3!} + \frac{x^8}{4!} + \frac{x^{10}}{5!} + \ldots | $x^2$ no lugar do expoente; $x^{10} = (x^2)^5$
\frac{f^{(10)}(0)}{10!} = \frac{1}{5!} | o coeficiente de Taylor de $x^{10}$, escrito dos dois jeitos
f^{(10)}(0) = \frac{10!}{5!} = 10 \cdot 9 \cdot 8 \cdot 7 \cdot 6 | o $5!$ cancela com o final do $10!$
= 30.240 | multiplique
```

Derivar dez vezes à mão levaria uma tarde.

## 5. Equações diferenciais

Suponha que a resposta é $y = c_0 + c_1 x + c_2 x^2 + \ldots$, ponha na equação e descubra os coeficientes um a um.

```conta
Resolver $y' = y$, com $y(0) = 1$
y = c_0 + c_1x + c_2x^2 + c_3x^3 + \ldots | a resposta, com letras
y' = c_1 + 2c_2x + 3c_3x^2 + \ldots | derive termo a termo
c_1 = c_0,\quad 2c_2 = c_1,\quad 3c_3 = c_2 | $y' = y$: iguale quem multiplica a mesma potência
c_0 = 1 \Rightarrow c_1 = 1,\; c_2 = \frac{1}{2},\; c_3 = \frac{1}{6} | $y(0) = 1$ dá o primeiro; os outros vêm em fila
y = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \ldots = e^x | reconheça: é a exponencial
```

Muitas funções importantes, como as de **Bessel**, que descrevem a vibração de um tambor, só existem **como séries**.

> [!nao] Cortar cedo demais em um limite
>
> Em $\frac{\operatorname{sen} x - x}{x^3}$, usar só $\operatorname{sen} x \approx x$ dá $\frac{0}{x^3} = 0$. Errado: o termo que importava foi jogado fora.

## Indo mais fundo: Einstein e Newton concordam

Na relatividade, a energia de um corpo é:

$$
E = \frac{mc^2}{\sqrt{1 - \frac{v^2}{c^2}}}
$$

Não se parece com a energia de movimento da escola, $\frac{1}{2}mv^2$. Quem está certo? Use a série binomial com $x = -\frac{v^2}{c^2}$ e $p = -\frac{1}{2}$:

```conta
Abrir a raiz em série
E = mc^2\left(1 - \frac{v^2}{c^2}\right)^{-\frac{1}{2}} | uma raiz embaixo é expoente $-\frac{1}{2}$
(1 + x)^{-\frac{1}{2}} = 1 - \frac{x}{2} + \frac{3}{8}x^2 - \ldots | binomial: $\frac{p(p - 1)}{2} = \frac{-\frac{1}{2} \cdot -\frac{3}{2}}{2} = \frac{3}{8}$
= 1 + \frac{1}{2}\frac{v^2}{c^2} + \frac{3}{8}\frac{v^4}{c^4} + \ldots | ponha $x = -\frac{v^2}{c^2}$: menos com menos dá mais
E = mc^2 + \frac{1}{2}mv^2 + \frac{3}{8}\frac{mv^4}{c^2} + \ldots | multiplique cada termo por $mc^2$
```

O primeiro termo é a energia de repouso. O **segundo** é a fórmula de Newton, exata. Os demais têm $c^2$ embaixo, um número gigantesco, e somem em qualquer velocidade do dia a dia. Em um avião, o terceiro termo é cerca de meio **trilionésimo** do segundo.

Newton não estava errado: estava nos **dois primeiros termos**. É assim que a física costuma avançar. A teoria nova contém a antiga como o começo de uma série.

## Treine

**1.** $\lim_{x \to 0} \frac{1 - \cos x}{x^2}$ com série.

> [!resposta] Ver a resposta
>
> $1 - \cos x = \frac{x^2}{2} - \frac{x^4}{24} + \ldots$: o 1 cancela. Divida por $x^2$:
>
> $$
> \frac{1}{2} - \frac{x^2}{24} + \ldots \to \frac{1}{2}
> $$

**2.** Escreva $\int_0^x \frac{\operatorname{sen} t}{t}\, dt$ como série, com três termos.

> [!resposta] Ver a resposta
>
> Divida a série do seno por $t$: $\frac{\operatorname{sen} t}{t} = 1 - \frac{t^2}{6} + \frac{t^4}{120} - \ldots$
>
> Integre cada termo: $x$; $\frac{x^3}{6 \cdot 3} = \frac{x^3}{18}$; $\frac{x^5}{120 \cdot 5} = \frac{x^5}{600}$.
>
> $$
> x - \frac{x^3}{18} + \frac{x^5}{600}
> $$

**3.** Quanto vale $\sum_{n=0}^{\infty} \frac{(-1)^n \pi^{2n+1}}{(2n + 1)!}$?

> [!resposta] Ver a resposta
>
> Potências ímpares, fatoriais ímpares, sinais trocados: é a série do seno, com $x = \pi$.
>
> A soma vale **$\operatorname{sen}\pi = 0$**.
