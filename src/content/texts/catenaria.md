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

## Por que o cosh

Corte a corrente no fundo e olhe um pedaço até $x$. Três [forças](/conceitos/forcas-e-velocidades-como-vetores): a tensão horizontal $H$ no fundo, o peso $ws$ do pedaço ($s$ é o comprimento dele) e a tensão na ponta, **na direção da curva**. Equilíbrio:

$$
y' = \frac{ws}{H} = \frac{s}{a}
$$

A inclinação é proporcional ao **comprimento** de corrente, não ao $x$. Derivando de novo, $y'' = \frac{1}{a}\sqrt{1 + (y')^2}$, e quem resolve é o $\cosh$. De brinde, o comprimento é $s = a\operatorname{senh}\frac{x}{a}$: uma das raras curvas em que isso é fácil.

## Catenária ou parábola?

| Peso igual por metro de | Curva |
| --- | --- |
| **fio** (varal, corrente) | catenária |
| **tabuleiro** (ponte pênsil) | parábola |

> [!nao] A ponte não é catenária
>
> Na ponte, o cabo é leve perto do que carrega, e a carga está distribuída na **horizontal**. A inclinação vira proporcional a $x$: [parábola](/conceitos/parabola-foco-e-diretriz). Quando o cabo é esticado e raso, as duas quase coincidem.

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
> $3$.

**2.** Comprimento de $-1$ a $1$ em $y = \cosh x$.

> [!resposta] Ver a resposta
>
> $2\operatorname{senh}1 \approx 2,35$.

**3.** Varal com roupa pesada igualmente espaçada, fio leve: que curva?

> [!resposta] Ver a resposta
>
> Perto de **parábola**, por pedaços retos.
