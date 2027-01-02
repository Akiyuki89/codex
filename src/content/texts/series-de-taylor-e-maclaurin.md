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

```conta
As derivadas em zero
f = \sen x \Rightarrow f(0) = 0 | a própria função
f' = \cos x \Rightarrow f'(0) = 1 | primeira derivada
f'' = -\sen x \Rightarrow f''(0) = 0 | segunda
f^{(3)} = -\cos x \Rightarrow f^{(3)}(0) = -1 | terceira; a quarta volta a ser o seno, e tudo se repete
0,\ 1,\ 0,\ -1,\ 0,\ 1,\ 0,\ -1,\ \ldots | por isso só sobram as potências ímpares, com sinais trocados
```

```conta
Dividir pelos fatoriais, e ver onde vale
\frac{1}{1!}x + \frac{-1}{3!}x^3 + \frac{1}{5!}x^5 + \ldots = x - \frac{x^3}{6} + \frac{x^5}{120} - \ldots | os zeros somem
\frac{\lvert x \rvert^{2n+3}}{(2n + 3)!} \cdot \frac{(2n + 1)!}{\lvert x \rvert^{2n+1}} = \frac{x^2}{(2n + 3)(2n + 2)} | teste da razão: sobram dois fatores embaixo
\to 0 < 1 | vale para qualquer $x$: em toda a reta
```

```conta
Somar para $x = 1$
1 - \frac{1}{6} = 0,83333 | dois termos
0,83333 + \frac{1}{120} = 0,84167 | três termos
0,84167 - \frac{1}{5.040} = 0,84147 | quatro termos: já é $\operatorname{sen} 1$, com cinco casas
```

## Calcular do jeito esperto

Quase nunca se deriva tudo de novo. **Troque o $x$** em uma série pronta:

- $e^{-x^2} = 1 - x^2 + \frac{x^4}{2!} - \frac{x^6}{3!} + \ldots$
- $x\operatorname{sen} x = x^2 - \frac{x^4}{3!} + \frac{x^6}{5!} - \ldots$
- $\cos(2x) = 1 - \frac{4x^2}{2!} + \frac{16x^4}{4!} - \ldots$

```conta
A terceira da lista, passo a passo
\cos u = 1 - \frac{u^2}{2!} + \frac{u^4}{4!} - \ldots | a série pronta
\cos(2x) = 1 - \frac{(2x)^2}{2!} + \frac{(2x)^4}{4!} - \ldots | ponha $2x$ no lugar de $u$, com parênteses
= 1 - \frac{4x^2}{2} + \frac{16x^4}{24} - \ldots | $2^2 = 4$ e $2^4 = 16$
= 1 - 2x^2 + \frac{2x^4}{3} - \ldots | reduza as frações
```

Tente achar a de $e^{-x^2}$ derivando seis vezes. Nunca mais você esquece o atalho.

## O número e

Com $x = 1$:

$$
e = 1 + 1 + \frac{1}{2} + \frac{1}{6} + \frac{1}{24} + \ldots
$$

As somas: $1$; $2$; $2,5$; $2,6667$; $2,7083$; $2,7167$; $2,7181$. Dez termos já dão $2,718281$. Compare com $\left(1 + \frac{1}{n}\right)^n$, que precisa de $n$ perto de um milhão para o mesmo.

## A série binomial

O [binômio de Newton](/conceitos/binomio-de-newton) vale até para expoente que não é inteiro, com infinitos termos, para $\lvert x \rvert < 1$:

$$
(1 + x)^p = 1 + px + \frac{p(p - 1)}{2!}x^2 + \frac{p(p - 1)(p - 2)}{3!}x^3 + \ldots
$$

```conta
Com $p = \frac{1}{2}$, sai a raiz quadrada
p = \frac{1}{2} | o coeficiente de $x$
\frac{p(p - 1)}{2!} = \frac{\frac{1}{2} \cdot \left(-\frac{1}{2}\right)}{2} = -\frac{1}{8} | o de $x^2$
\frac{p(p - 1)(p - 2)}{3!} = \frac{\frac{1}{2} \cdot \left(-\frac{1}{2}\right) \cdot \left(-\frac{3}{2}\right)}{6} = \frac{\frac{3}{8}}{6} = \frac{1}{16} | o de $x^3$: dois negativos dão positivo
\sqrt{1 + x} = 1 + \frac{x}{2} - \frac{x^2}{8} + \frac{x^3}{16} - \ldots | junte
\sqrt{1,2} \approx 1 + 0,1 - 0,005 + 0,0005 = 1,0955 | com $x = 0,2$; o exato é $1,0954$
```

> [!nao] Achar que toda função é igual à sua série
>
> Convergir não basta: precisa convergir **para a função**. $e^{-1/x^2}$, com valor 0 em 0, tem **todas** as derivadas nulas ali. A série dela é $0 + 0 + 0 + \ldots$, que converge, para a função errada.

> [!nao] Usar ln fora do raio
>
> A série de $\ln(1 + x)$ só vale até $x = 1$. As três primeiras da tabela valem sempre, mas são exceção, e não regra.

## Indo mais fundo: a fórmula mais bonita

Ponha $x = i\theta$ na série da exponencial, com $i^2 = -1$.

```conta
As potências de $i$ giram
i^2 = -1 \quad i^3 = -i \quad i^4 = 1 \quad i^5 = i | cada uma é a anterior vezes $i$; depois de quatro, recomeça
e^{i\theta} = 1 + i\theta + \frac{(i\theta)^2}{2!} + \frac{(i\theta)^3}{3!} + \frac{(i\theta)^4}{4!} + \ldots | a série da exponencial com $i\theta$
= 1 + i\theta - \frac{\theta^2}{2!} - \frac{i\theta^3}{3!} + \frac{\theta^4}{4!} + \ldots | troque cada potência de $i$
```

Separe os termos sem $i$ dos termos com $i$:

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

Porque $\cos\pi = -1$ e $\operatorname{sen}\pi = 0$, ou seja, $e^{i\pi} = -1 + 0i$. Cinco números essenciais em uma linha. E a trigonometria fica fácil: as fórmulas de [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos) são só $e^{ia} \cdot e^{ib} = e^{i(a + b)}$, por extenso.

## Treine

**1.** Escreva $x^2 e^x$ como série, até $x^5$.

> [!resposta] Ver a resposta
>
> Pegue a série pronta e multiplique cada termo por $x^2$:
>
> $$
> x^2\left(1 + x + \frac{x^2}{2} + \frac{x^3}{6}\right) = x^2 + x^3 + \frac{x^4}{2} + \frac{x^5}{6}
> $$
>
> Os expoentes se somam: $2 + 3 = 5$.

**2.** Quanto vale $1 - \frac{\pi^2}{2!} + \frac{\pi^4}{4!} - \ldots$?

> [!resposta] Ver a resposta
>
> Potências pares, fatoriais pares, sinais trocados: é a série do cosseno, com $x = \pi$.
>
> Vale **$\cos\pi = -1$**.
>
> Conferindo com cinco termos: $1 - 4,935 + 4,059 - 1,335 + 0,235 = -0,976$.

**3.** Qual é o coeficiente de $x^6$ em $\cos(x^2)$?

> [!resposta] Ver a resposta
>
> Troque $x$ por $x^2$ na série do cosseno:
>
> $$
> \cos(x^2) = 1 - \frac{x^4}{2!} + \frac{x^8}{4!} - \ldots
> $$
>
> Os expoentes pulam de 4 em 4: 0, 4, 8… Não há $x^6$. O coeficiente é **zero**.
