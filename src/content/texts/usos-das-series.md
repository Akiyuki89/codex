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

### 1. Troque

$\operatorname{sen} x = x - \frac{x^3}{6} + \frac{x^5}{120} - \ldots$

### 2. Subtraia x

$-\frac{x^3}{6} + \frac{x^5}{120} - \ldots$

### 3. Divida por x³

$-\frac{1}{6} + \frac{x^2}{120} - \ldots$

### 4. Limite

$-\frac{1}{6}$

> [!sim] Quantos termos usar?
>
> Até aparecer o primeiro que **não cancela**. O resto some no limite.

**Outro:** $\frac{e^x - 1 - x}{1 - \cos x} \approx \frac{x^2/2}{x^2/2} \to 1$.

## 2. Integrais sem fórmula

**$\int_0^1 e^{-x^2}\, dx$.** Integre termo a termo:

$$
\int_0^1 \left(1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6} + \ldots\right) dx = 1 - \frac{1}{3} + \frac{1}{10} - \frac{1}{42} + \frac{1}{216} - \ldots
$$

Com cinco termos: $0,7475$. Com sete, $0,74684$. O exato é $0,74682$, e a [série alternada](/conceitos/teste-de-leibniz) ainda dá a margem de erro de graça.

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

Derivar dez vezes à mão levaria uma tarde.

## 5. Equações diferenciais

Suponha que a resposta é $y = c_0 + c_1 x + c_2 x^2 + \ldots$, ponha na equação e descubra os coeficientes um a um. Muitas funções importantes, como as de **Bessel**, que descrevem a vibração de um tambor, só existem **como séries**.

> [!nao] Cortar cedo demais em um limite
>
> Em $\frac{\operatorname{sen} x - x}{x^3}$, usar só $\operatorname{sen} x \approx x$ dá $\frac{0}{x^3} = 0$. Errado: o termo que importava foi jogado fora.

## Indo mais fundo: Einstein e Newton concordam

Na relatividade, a energia de um corpo é:

$$
E = \frac{mc^2}{\sqrt{1 - \frac{v^2}{c^2}}}
$$

Não se parece com a energia de movimento da escola, $\frac{1}{2}mv^2$. Quem está certo? Use a série binomial com $x = -\frac{v^2}{c^2}$ e $p = -\frac{1}{2}$:

$$
E = mc^2 + \frac{1}{2}mv^2 + \frac{3}{8}\frac{mv^4}{c^2} + \ldots
$$

O primeiro termo é a energia de repouso. O **segundo** é a fórmula de Newton, exata. Os demais têm $c^2$ embaixo, um número gigantesco, e somem em qualquer velocidade do dia a dia. Em um avião, o terceiro termo é cerca de meio **trilionésimo** do segundo.

Newton não estava errado: estava nos **dois primeiros termos**. É assim que a física costuma avançar. A teoria nova contém a antiga como o começo de uma série.

## Treine

**1.** $\lim_{x \to 0} \frac{1 - \cos x}{x^2}$ com série.

> [!resposta] Ver a resposta
>
> $\frac{x^2/2 - \ldots}{x^2} \to \frac{1}{2}$.

**2.** Escreva $\int_0^x \frac{\operatorname{sen} t}{t}\, dt$ como série, com três termos.

> [!resposta] Ver a resposta
>
> $x - \frac{x^3}{18} + \frac{x^5}{600}$.

**3.** Quanto vale $\sum_{n=0}^{\infty} \frac{(-1)^n \pi^{2n+1}}{(2n + 1)!}$?

> [!resposta] Ver a resposta
>
> $\operatorname{sen}\pi = 0$.
