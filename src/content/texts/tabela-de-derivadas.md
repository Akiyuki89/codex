> [!definicao]
>
> Esta é a **tabela de derivadas** das funções que aparecem o tempo todo. A coluna da direita já traz a versão com algo dentro, $u$, em que entra a regra da cadeia.

> [!analogia] Peças de montar
>
> Toda fórmula, por maior que seja, é feita de poucas **peças** encaixadas. A tabela diz como cada peça se comporta. As [regras](/conceitos/propriedades-das-derivadas) dizem como os **encaixes** se comportam. Com as duas, você deriva qualquer coisa. Sempre. Não existe derivada “impossível” de uma fórmula.

```figura
titulo: Escolha um ponto e compare função e derivada
plano: -0.5 6.5 -2.2 3
altura: 260
marcas: 1 1
controle: a 0.5 6 1 0.5
leitura: ln {a} = {ln(a)}   inclinação = {1/a}
curva verde: ln(x) 0.05 6.5
curva lilas: 1/x 0.3 6.5
segmento ambar: a-0.8 ln(a)-0.8/a a+0.8 ln(a)+0.8/a
ponto ambar: a ln(a)
```

## Potências

| Função | Derivada | Com $u$ dentro |
| --- | --- | --- |
| $k$ | $0$ | |
| $x$ | $1$ | $u'$ |
| $x^n$ | $nx^{n-1}$ | $nu^{n-1}u'$ |
| $\sqrt{x}$ | $\frac{1}{2\sqrt{x}}$ | $\frac{u'}{2\sqrt{u}}$ |
| $\frac{1}{x}$ | $-\frac{1}{x^2}$ | $-\frac{u'}{u^2}$ |

## Exponenciais e logaritmos

| Função | Derivada | Com $u$ dentro |
| --- | --- | --- |
| $e^x$ | $e^x$ | $e^u u'$ |
| $a^x$ | $a^x \ln a$ | $a^u \ln a \cdot u'$ |
| $\ln x$ | $\frac{1}{x}$ | $\frac{u'}{u}$ |
| $\log_a x$ | $\frac{1}{x\ln a}$ | $\frac{u'}{u\ln a}$ |

## Trigonométricas

| Função | Derivada |
| --- | --- |
| $\operatorname{sen} x$ | $\cos x$ |
| $\cos x$ | $-\operatorname{sen} x$ |
| $\tg x$ | $\sec^2 x$ |
| $\operatorname{cotg} x$ | $-\operatorname{cossec}^2 x$ |
| $\sec x$ | $\sec x\tg x$ |
| $\operatorname{cossec} x$ | $-\operatorname{cossec} x\operatorname{cotg} x$ |

## Trigonométricas inversas

| Função | Derivada |
| --- | --- |
| $\arcsen x$ | $\frac{1}{\sqrt{1 - x^2}}$ |
| $\arccos x$ | $-\frac{1}{\sqrt{1 - x^2}}$ |
| $\arctg x$ | $\frac{1}{1 + x^2}$ |

## Hiperbólicas

| Função | O que é | Derivada |
| --- | --- | --- |
| $\operatorname{senh} x$ | $\frac{e^x - e^{-x}}{2}$ | $\cosh x$ |
| $\cosh x$ | $\frac{e^x + e^{-x}}{2}$ | $\operatorname{senh} x$ |
| $\operatorname{tgh} x$ | $\frac{\operatorname{senh} x}{\cosh x}$ | $\frac{1}{\cosh^2 x}$ |

```conta
Por que $(\operatorname{senh} x)' = \cosh x$
(e^x)' = e^x \qquad (e^{-x})' = -e^{-x} | na segunda, a cadeia traz o $-1$
\left(\frac{e^x - e^{-x}}{2}\right)' = \frac{e^x - (-e^{-x})}{2} | derive cada parcela; o $\frac{1}{2}$ espera fora
= \frac{e^x + e^{-x}}{2} = \cosh x | menos com menos dá mais
```

> [!sim] As hiperbólicas não têm o sinal de menos
>
> $(\cosh x)' = +\operatorname{senh} x$. É a diferença mais lembrada em relação ao cosseno.

## Módulo

$$
(\lvert x \rvert)' = \frac{x}{\lvert x \rvert} \qquad (x \neq 0)
$$

Vale 1 à direita e $-1$ à esquerda. Em 0 há uma quina, e não há derivada.

## Como usar

### 1. Arrume

Raízes e frações viram potências. Logaritmos se abrem.

### 2. Qual é a última conta?

Soma, produto, divisão ou composição? Essa é a regra de fora.

### 3. Peças

Derive cada peça pela tabela.

### 4. Cadeia

Há algo além de $x$ dentro? Multiplique por $u'$.

**Exemplo: $\sqrt{x}\ln(3x)$.** Por fora, um produto:

```conta
Da tabela à resposta
f = \sqrt{x} \Rightarrow f' = \frac{1}{2\sqrt{x}} | primeira peça, direto da tabela
g = \ln(3x) \Rightarrow g' = \frac{3}{3x} = \frac{1}{x} | segunda peça: $\frac{u'}{u}$, com $u = 3x$
\frac{1}{2\sqrt{x}} \cdot \ln(3x) + \sqrt{x} \cdot \frac{1}{x} | regra do produto
= \frac{\ln(3x)}{2\sqrt{x}} + \frac{1}{\sqrt{x}} | $\frac{\sqrt{x}}{x} = \frac{1}{\sqrt{x}}$
= \frac{\ln(3x) + 2}{2\sqrt{x}} | mesmo denominador: o segundo ganha um 2 em cima e embaixo
```

> [!nao] Decorar tudo de uma vez
>
> Decore nove: potência, $e^x$, $\ln x$, seno, cosseno, tangente, arco seno, arco tangente e a constante. As demais se deduzem em um minuto.

## Indo mais fundo: o cabo pendurado

O cosseno hiperbólico não é uma curiosidade. Pendure uma corrente pelas duas pontas: a curva que ela faz **não** é uma parábola. É a **catenária**, $y = a\cosh\frac{x}{a}$.

```figura
titulo: Corrente em verde, parábola em cinza
plano: -2.2 2.2 0 4
altura: 250
marcas: 0 0
curva verde: (exp(x)+exp(-x))/2
curva neutro: 1+x^2/2
```

Perto do fundo, quase iguais. Longe, a corrente sobe mais. A explicação está na derivada: o que puxa cada ponto é o **comprimento** do cabo abaixo dele, e só o $\cosh$ faz a inclinação crescer nessa medida. Virada de cabeça para baixo, ela dá o formato de arco que se sustenta sozinho. Gaudí projetou igrejas pendurando correntes no teto.

## Treine

**1.** Derive $\arctg(x^2)$.

> [!resposta] Ver a resposta
>
> Fora: $\frac{1}{1 + (\ldots)^2}$. Dentro: $u = x^2$, $u' = 2x$.
>
> $$
> \frac{2x}{1 + (x^2)^2} = \frac{2x}{1 + x^4}
> $$

**2.** Derive $\ln(\cos x)$.

> [!resposta] Ver a resposta
>
> $u = \cos x$, $u' = -\operatorname{sen} x$. Pela linha do $\ln$:
>
> $$
> \frac{u'}{u} = \frac{-\operatorname{sen} x}{\cos x} = -\tg x
> $$

**3.** Derive $5^x + x^5 + 5^5$.

> [!resposta] Ver a resposta
>
> São três casos: $5^x$ é exponencial, $5^x\ln 5$. $x^5$ é potência, $5x^4$. $5^5 = 3.125$ é um número, 0.
>
> Resposta: **$5^x\ln 5 + 5x^4$**.
