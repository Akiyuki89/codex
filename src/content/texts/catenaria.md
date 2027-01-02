> [!definicao]
>
> A **catenária** é a forma de uma corrente pendurada pelas pontas, só com o próprio peso:

$$
y = a\cosh\frac{x}{a} = \frac{a}{2}\left(e^{x/a} + e^{-x/a}\right)
$$

> [!analogia] O colar no pescoço
>
> Uma corrente não escolhe a forma. Cada elo é puxado pelos vizinhos e pelo próprio peso, e tudo se acomoda até ninguém mais mexer. O resultado é sempre a mesma família de curvas: no colar, no varal, no fio do poste, na teia de aranha.

```figura
titulo: Corrente e parábola pelas mesmas pontas
plano: -3.4 3.4 0 4.6
altura: igual
passo: A corrente.
curva verde: (exp(x)+exp(-x))/2 -2.1 2.1
passo: A parábola de mesmo fundo e mesmas pontas: quase, e não é.
curva verde: (exp(x)+exp(-x))/2 -2.1 2.1
curva lilas: 1+0.7133*x*x -2.1 2.1
```

## O número a

$a$ é a altura do fundo e a **tensão** em unidades de peso: corrente esticada, $a$ grande, curva rasa.

### 1. No fundo

$\cosh 0 = 1$: $y = a$

### 2. Em x = a

$y = a\cosh 1 \approx 1,54a$

### 3. Flecha de um fio de 40 m com a = 50

$50\cosh\frac{20}{50} - 50 \approx 4,05$ m

```conta
As contas da flecha
\cosh 0,4 = \frac{e^{0,4} + e^{-0,4}}{2} | a definição; $\frac{20}{50} = 0,4$
= \frac{1,4918 + 0,6703}{2} \approx 1,0811 | com a calculadora
50 \cdot 1,0811 \approx 54,05 | a altura na ponta
54,05 - 50 = 4,05 \text{ m} | menos a altura do fundo: a flecha
```

## Por que o cosh

Corte a corrente no fundo e olhe um pedaço até $x$. Três [forças](/conceitos/forcas-e-velocidades-como-vetores): a tensão horizontal $H$ no fundo, o peso $ws$ do pedaço ($s$ é o comprimento dele) e a tensão na ponta, **na direção da curva**. Equilíbrio:

$$
y' = \frac{ws}{H} = \frac{s}{a}
$$

A inclinação é proporcional ao **comprimento** de corrente, não ao $x$.

```conta
Do equilíbrio à equação
T\cos\theta = H | de lado: a ponta puxa o mesmo que o fundo
T\operatorname{sen}\theta = ws | em pé: a ponta segura todo o peso do pedaço
\tan\theta = \frac{ws}{H} | divida a segunda pela primeira
y' = \frac{s}{a} \quad\text{com}\quad a = \frac{H}{w} | $\tan\theta$ é a inclinação da curva
s' = \sqrt{1 + (y')^2} | o comprimento cresce pela hipotenusa de 1 e $y'$
y'' = \frac{1}{a}\sqrt{1 + (y')^2} | derive $y' = \frac{s}{a}$ e troque o $s'$
```

Quem resolve é o $\cosh$. Confira:

```conta
O $\cosh$ obedece
y = a\cosh\frac{x}{a} | o candidato
y' = \operatorname{senh}\frac{x}{a} | a derivada do cosh é o senh; o $a$ cancela
y'' = \frac{1}{a}\cosh\frac{x}{a} | derive outra vez
\sqrt{1 + \operatorname{senh}^2\frac{x}{a}} = \cosh\frac{x}{a} | porque $\cosh^2 - \operatorname{senh}^2 = 1$
y'' = \frac{1}{a}\sqrt{1 + (y')^2} | os dois lados são iguais
```

De brinde, o comprimento é $s = a\operatorname{senh}\frac{x}{a}$: uma das raras curvas em que isso é fácil.

```conta
Quanto fio há no vão de 40 m, com $a = 50$
s = 50\operatorname{senh}0,4 | do fundo até uma ponta: $y' = \frac{s}{a}$, então $s = a\,y'$
\operatorname{senh}0,4 = \frac{1,4918 - 0,6703}{2} \approx 0,4108 | a definição, agora com menos
s \approx 20,54 | metade do fio
2s \approx 41,08 \text{ m} | só 1 metro a mais que o vão
```

## Catenária ou parábola?

| Peso igual por metro de | Curva |
| --- | --- |
| **fio** (varal, corrente) | catenária |
| **tabuleiro** (ponte pênsil) | parábola |

> [!nao] A ponte não é catenária
>
> Na ponte, o cabo é leve perto do que carrega, e a carga está distribuída na **horizontal**. A inclinação vira proporcional a $x$: [parábola](/conceitos/parabola-foco-e-diretriz). Quando o cabo é esticado e raso, as duas quase coincidem.

```conta
Por que a ponte dá parábola
y' = \frac{wx}{H} | o peso agora é por metro de **tabuleiro**: $wx$
y = \frac{w}{2H}x^2 | a antiderivada de $x$ é $\frac{x^2}{2}$
```

```conta
E por que as duas quase coincidem
\cosh u \approx 1 + \frac{u^2}{2} | vale para $u$ pequeno
y = a\cosh\frac{x}{a} \approx a + \frac{x^2}{2a} | uma parábola
\frac{20^2}{2 \cdot 50} = 4 \text{ m} | a flecha pela parábola; a exata é 4,05
```

Galileu escreveu que a corrente era parábola. Um rapaz de 17 anos, Huygens, provou em 1646 que não. A equação certa só saiu em 1691, em mais um desafio dos Bernoulli.

## De cabeça para baixo

Na corrente, tudo é **puxão**. Vire a figura: todo puxão vira **aperto**, sem nada tentando dobrar. Pedra e tijolo adoram aperto e odeiam dobra. Um arco em catenária fica em pé sem cimento.

Gaudí pendurava cordões com saquinhos de areia, tirava foto e virava a foto de cabeça para baixo: era o projeto da igreja. O arco de Saint Louis, de 192 m, é uma catenária com a corrente mais grossa embaixo.

> [!sim] A bolha entre dois aros
>
> Mergulhe dois aros em sabão e afaste-os devagar. A película entre eles é uma catenária **girada**: a superfície de menor área. E uma bicicleta de rodas **quadradas** anda lisinha em um piso feito de catenárias viradas.

## Treine

**1.** Altura do fundo de $y = 3\cosh\frac{x}{3}$.

> [!resposta] Ver a resposta
>
> O fundo é em $x = 0$: $3\cosh 0 = 3 \cdot 1 = 3$.

**2.** Comprimento de $-1$ a $1$ em $y = \cosh x$.

> [!resposta] Ver a resposta
>
> Com $a = 1$: do fundo até $x = 1$, $s = \operatorname{senh}1 = \frac{e - e^{-1}}{2} \approx 1,175$.
>
> Dos dois lados: $2 \cdot 1,175 \approx 2,35$.

**3.** Varal com roupa pesada igualmente espaçada, fio leve: que curva?

> [!resposta] Ver a resposta
>
> O peso que conta é o da roupa, igual por metro na **horizontal**.
>
> É o caso da ponte: perto de **parábola**.
>
> Entre um pregador e outro, o fio leve fica quase reto.
