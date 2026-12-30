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

## Por que o logaritmo

Um produto de mil probabilidades é um número com 300 zeros depois da vírgula: o computador arredonda para zero. O [logaritmo](/conceitos/propriedades-dos-logaritmos) vira **soma**, é fácil de derivar, e o topo fica no mesmo lugar, porque $\ln$ é crescente.

## Os resultados conhecidos

| Distribuição | Estimador |
| --- | --- |
| [Bernoulli](/conceitos/distribuicao-de-bernoulli) | fração de sucessos |
| [Poisson](/conceitos/distribuicao-de-poisson) | $\hat{\lambda} = \bar{x}$ |
| [exponencial](/conceitos/distribuicao-exponencial) | $\hat{\lambda} = \frac{1}{\bar{x}}$ |
| [normal](/conceitos/distribuicao-normal) | $\hat{\mu} = \bar{x}$ e variância com $n$ |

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
> $0{,}06$.

**2.** Esperas de 2, 4 e 6 minutos, exponenciais. EMV de $\lambda$?

> [!resposta] Ver a resposta
>
> $\frac{1}{4}$ por minuto.

**3.** Chegadas: 3, 5, 1, 3 por hora, Poisson. EMV de $\lambda$?

> [!resposta] Ver a resposta
>
> A média: 3.
