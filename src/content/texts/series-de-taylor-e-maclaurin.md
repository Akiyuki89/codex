> [!definicao]
>
> A **série de Taylor** de $f$ em torno de $a$ é o polinômio de Taylor levado até o infinito. Com $a = 0$, chama-se **série de Maclaurin**:

$$
f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n
$$

> [!analogia] O DNA em uma célula
>
> Uma única célula guarda a informação do corpo **inteiro**. A série de Taylor diz algo parecido: conhecendo **tudo** sobre a função em **um só ponto**, altura, inclinação, curvatura e todas as outras derivadas, dá para reconstruí-la **longe** dali. O todo está escrito em um pedacinho.

```figura
titulo: O seno, termo por termo
plano: -9 9 -2.6 2.6
altura: 280
marcas: pi 1
controle: n 1 12 2 1
leitura: {n} termos
curva neutro: sen(x)
curva verde: soma((-1)^(k-1)*x^(2*k-1)/fat(2*k-1),1,n)
ponto ambar: 0 0
```

## As principais

| Função | Série | Vale para |
| --- | --- | --- |
| $e^x$ | $\sum \frac{x^n}{n!}$ | todo $x$ |
| $\operatorname{sen} x$ | $\sum \frac{(-1)^n x^{2n+1}}{(2n + 1)!}$ | todo $x$ |
| $\cos x$ | $\sum \frac{(-1)^n x^{2n}}{(2n)!}$ | todo $x$ |
| $\frac{1}{1 - x}$ | $\sum x^n$ | $\lvert x \rvert < 1$ |

Por extenso, para enxergar o padrão:

$$
e^x = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \frac{x^4}{4!} + \ldots
$$
$$
\operatorname{sen} x = x - \frac{x^3}{3!} + \frac{x^5}{5!} - \frac{x^7}{7!} + \ldots
$$
$$
\cos x = 1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \frac{x^6}{6!} + \ldots
$$

O seno fica com os ímpares, o cosseno, com os pares, e a exponencial, com **todos**. Guarde isso para o fim.

## Calcular do zero: o seno

### 1. Derive

$\operatorname{sen}, \cos, -\operatorname{sen}, -\cos$, e repete

### 2. Em zero

$0, 1, 0, -1, 0, 1, \ldots$

### 3. Divida por n!

$0,\; x,\; 0,\; -\frac{x^3}{6},\; \ldots$

### 4. Raio

Razão $\to 0$: vale em toda a reta

## Calcular do jeito esperto

Quase nunca se deriva tudo de novo. **Troque o $x$** em uma série pronta:

- $e^{-x^2} = 1 - x^2 + \frac{x^4}{2!} - \frac{x^6}{3!} + \ldots$
- $x\operatorname{sen} x = x^2 - \frac{x^4}{3!} + \frac{x^6}{5!} - \ldots$
- $\cos(2x) = 1 - \frac{4x^2}{2!} + \frac{16x^4}{4!} - \ldots$

Tente achar a de $e^{-x^2}$ derivando seis vezes. Nunca mais você esquece o atalho.

## O número e

Com $x = 1$:

$$
e = 1 + 1 + \frac{1}{2} + \frac{1}{6} + \frac{1}{24} + \ldots
$$

Dez termos já dão $2,718281$. Compare com $\left(1 + \frac{1}{n}\right)^n$, que precisa de $n$ perto de um milhão para o mesmo.

## A série binomial

O [binômio de Newton](/conceitos/binomio-de-newton) vale até para expoente que não é inteiro, com infinitos termos, para $\lvert x \rvert < 1$:

$$
(1 + x)^p = 1 + px + \frac{p(p - 1)}{2!}x^2 + \frac{p(p - 1)(p - 2)}{3!}x^3 + \ldots
$$

Com $p = \frac{1}{2}$, é a raiz: $1 + \frac{x}{2} - \frac{x^2}{8} + \frac{x^3}{16} - \ldots$

> [!nao] Achar que toda função é igual à sua série
>
> Convergir não basta: precisa convergir **para a função**. $e^{-1/x^2}$, com valor 0 em 0, tem **todas** as derivadas nulas ali. A série dela é $0 + 0 + 0 + \ldots$, que converge, para a função errada.

> [!nao] Usar ln fora do raio
>
> A série de $\ln(1 + x)$ só vale até $x = 1$. As três primeiras da tabela valem sempre, mas são exceção, e não regra.

## Indo mais fundo: a fórmula mais bonita

Ponha $x = i\theta$ na série da exponencial, com $i^2 = -1$. As potências de $i$ giram: $1, i, -1, -i$. Separe os termos sem $i$ dos termos com $i$:

$$
e^{i\theta} = \underbrace{\left(1 - \frac{\theta^2}{2!} + \frac{\theta^4}{4!} - \ldots\right)}_{\cos\theta} + i\underbrace{\left(\theta - \frac{\theta^3}{3!} + \ldots\right)}_{\operatorname{sen}\theta}
$$

$$
e^{i\theta} = \cos\theta + i\operatorname{sen}\theta
$$

É a **fórmula de Euler**. Crescimento e giro, que pareciam assuntos sem relação, são a mesma função vista em direções diferentes. Com $\theta = \pi$:

$$
e^{i\pi} + 1 = 0
$$

Cinco números essenciais em uma linha. E a trigonometria fica fácil: as fórmulas de [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos) são só $e^{ia} \cdot e^{ib} = e^{i(a + b)}$, por extenso.

## Treine

**1.** Escreva $x^2 e^x$ como série, até $x^5$.

> [!resposta] Ver a resposta
>
> $x^2 + x^3 + \frac{x^4}{2} + \frac{x^5}{6}$.

**2.** Quanto vale $1 - \frac{\pi^2}{2!} + \frac{\pi^4}{4!} - \ldots$?

> [!resposta] Ver a resposta
>
> $\cos\pi = -1$.

**3.** Qual é o coeficiente de $x^6$ em $\cos(x^2)$?

> [!resposta] Ver a resposta
>
> Zero: só há $x^0, x^4, x^8, \ldots$
