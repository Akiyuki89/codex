> [!definicao]
>
> A **verossimilhança** $L(\theta)$ é a probabilidade dos dados observados, vista como função do parâmetro. O estimador de **máxima verossimilhança** é o $\theta$ que a torna máxima:

$$
L(\theta) = \prod_{i=1}^{n} f(x_i;\theta) \qquad \hat{\theta} = \text{o } \theta \text{ que maximiza } L(\theta)
$$

> [!analogia] O detetive
>
> O chão está molhado. Pode ter sido chuva, uma mangueira ou um hidrante quebrado. Qual delas deixaria **exatamente** estas marcas: a rua toda molhada, os carros também, o céu cinza? A chuva explica tudo com naturalidade. A mangueira exigiria um maluco. O detetive fica com a história que torna as pistas **menos surpreendentes**.

```figura
titulo: 7 caras em 10: qual moeda explica melhor?
plano: -0.06 1.06 -0.03 0.31
altura: 260
marcas: 0.25 0.1
controle: p 0.05 0.95 0.5 0.05
leitura: se a chance de cara for {p}, ver 7 em 10 tem probabilidade {100*120*p^7*(1-p)^3}%
curva verde: 120*x^7*(1-x)^3 0 1
ponto ambar: p 120*p^7*(1-p)^3
tracejado ambar: p 0 p 120*p^7*(1-p)^3
```

Arraste até o topo: é em $p = 0{,}7$, a fração observada.

## Passo a passo: a moeda

**7 caras em 10 lançamentos.**

### 1. Escreva a verossimilhança

$L(p) = p^7(1-p)^3$ (a constante não muda o topo)

### 2. Tire o logaritmo

$\ell(p) = 7\ln p + 3\ln(1-p)$

### 3. Derive e iguale a zero

$\frac{7}{p} - \frac{3}{1-p} = 0$

### 4. Resolva

$7 - 7p = 3p$: $\hat{p} = 0{,}7$

```conta
A moeda, com todos os passos
\ell(p) = \ln\left[p^7(1-p)^3\right] = 7\ln p + 3\ln(1-p) | log de produto é soma; o expoente desce
\ell'(p) = \frac{7}{p} + 3 \cdot \frac{-1}{1-p} | a derivada de $\ln u$ é $\frac{u'}{u}$
\frac{7}{p} = \frac{3}{1-p} | iguale a zero e passe um termo
7(1 - p) = 3p | multiplique em cruz
7 = 10p \Rightarrow \hat{p} = 0,7 | a fração de caras
```

```conta
Conferir em volta do topo
L(0,5) = 0,5^7 \cdot 0,5^3 \approx 0,00098 | moeda honesta
L(0,7) = 0,7^7 \cdot 0,3^3 \approx 0,00222 | o topo
L(0,8) = 0,8^7 \cdot 0,2^3 \approx 0,00168 | passou, e a chance caiu
```

## Por que o logaritmo

Um produto de mil probabilidades é um número com 300 zeros depois da vírgula: o computador arredonda para zero. O [logaritmo](/conceitos/propriedades-dos-logaritmos) vira **soma**, é fácil de derivar, e o topo fica no mesmo lugar, porque $\ln$ é crescente.

## Os resultados conhecidos

| Distribuição | Estimador |
| --- | --- |
| [Bernoulli](/conceitos/distribuicao-de-bernoulli) | fração de sucessos |
| [Poisson](/conceitos/distribuicao-de-poisson) | $\hat{\lambda} = \bar{x}$ |
| [exponencial](/conceitos/distribuicao-exponencial) | $\hat{\lambda} = \frac{1}{\bar{x}}$ |
| [normal](/conceitos/distribuicao-normal) | $\hat{\mu} = \bar{x}$ e variância com $n$ |

```conta
Poisson
\ell(\lambda) = \sum(x_i\ln\lambda - \lambda - \ln x_i!) | o log de $\frac{e^{-\lambda}\lambda^{x}}{x!}$, somado nos dados
\ell'(\lambda) = \frac{\sum x_i}{\lambda} - n = 0 | derive; o fatorial não tem $\lambda$
\hat{\lambda} = \frac{\sum x_i}{n} = \bar{x} | isole
```

```conta
Exponencial
\ell(\lambda) = \sum(\ln\lambda - \lambda x_i) = n\ln\lambda - \lambda\sum x_i | o log de $\lambda e^{-\lambda x}$
\ell'(\lambda) = \frac{n}{\lambda} - \sum x_i = 0 | derive e iguale a zero
\hat{\lambda} = \frac{n}{\sum x_i} = \frac{1}{\bar{x}} | o inverso da espera média
```

```conta
Normal, para a média
\ell(\mu) = -\frac{1}{2\sigma^2}\sum(x_i - \mu)^2 + \text{constante} | o log tira a exponencial
\ell'(\mu) = \frac{1}{\sigma^2}\sum(x_i - \mu) = 0 | o 2 do quadrado cancela com o de baixo
\sum x_i = n\mu \Rightarrow \hat{\mu} = \bar{x} | a média da amostra
```

Quase tudo o que a intuição já fazia. A vantagem é que o método funciona também quando não há intuição nenhuma, como na [regressão logística](/conceitos/regressao-logistica-em-formulas).

> [!sim] Mínimos quadrados é filho dela
>
> Se os erros são normais, o expoente é $-\frac{(y - \hat{y})^2}{2\sigma^2}$. Maximizar a verossimilhança é **minimizar a soma dos quadrados**.

## Quanta certeza?

Um topo **pontudo** diz que só valores bem próximos explicam os dados. Um topo **achatado**, que muita coisa serve. A curvatura no topo mede a informação:

$$
EP(\hat{\theta}) \approx \frac{1}{\sqrt{-\ell''(\hat{\theta})}}
$$

Na moeda, isso dá $0{,}145$, igual à fórmula do [erro padrão](/conceitos/erro-padrao) $\sqrt{\frac{0{,}7 \cdot 0{,}3}{10}}$ ✓

```conta
A curvatura da moeda
\ell''(p) = -\frac{7}{p^2} - \frac{3}{(1-p)^2} | derive $\ell'$ mais uma vez
\ell''(0,7) = -\frac{7}{0,49} - \frac{3}{0,09} | no topo
= -14,29 - 33,33 = -47,62 | bem curvo para baixo
\frac{1}{\sqrt{47,62}} \approx \frac{1}{6,90} \approx 0,145 | o erro padrão
```

> [!atencao] Não é a chance do parâmetro
>
> $L(0{,}7) = 0{,}267$ **não** significa “26,7% de chance de a moeda ser 0,7”. É a chance dos **dados**, se a moeda fosse 0,7. Para falar da chance do parâmetro, é preciso uma [priori](/conceitos/priori-verossimilhanca-e-posteriori).

> [!nao] Com poucos dados, exagera
>
> 3 caras em 3 lançamentos: $\hat{p} = 1$. “Nunca sairá coroa.” O método acredita demais no que viu.

## Treine

**1.** 12 defeitos em 200 peças. EMV da taxa?

> [!resposta] Ver a resposta
>
> Sim ou não: é a fração de sucessos.
>
> $$
> \hat{p} = \frac{12}{200} = 0{,}06
> $$

**2.** Esperas de 2, 4 e 6 minutos, exponenciais. EMV de $\lambda$?

> [!resposta] Ver a resposta
>
> Média: $\frac{2 + 4 + 6}{3} = 4$ minutos.
>
> $$
> \hat{\lambda} = \frac{1}{\bar{x}} = \frac{1}{4} \text{ por minuto}
> $$

**3.** Chegadas: 3, 5, 1, 3 por hora, Poisson. EMV de $\lambda$?

> [!resposta] Ver a resposta
>
> $$
> \hat{\lambda} = \frac{3 + 5 + 1 + 3}{4} = \frac{12}{4} = 3
> $$
