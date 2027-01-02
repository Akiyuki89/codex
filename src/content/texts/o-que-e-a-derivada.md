> [!definicao]
>
> A **derivada** de $f$ em um ponto é a **inclinação** da curva naquele ponto: quanto a saída muda para um tiquinho de mudança na entrada.

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
$$

> [!analogia] O skate na rampa
>
> Um skate anda por cima da curva do gráfico. Em cada ponto, a **prancha** fica inclinada de um jeito. Subindo, a ponta levanta. No topo, fica reta. Descendo, aponta para baixo. A derivada é a **inclinação da prancha**, ponto a ponto.

```figura
titulo: A prancha acompanha a curva
plano: -0.5 6.5 -1 5
altura: 280
controle: a 0.5 6 1 0.25
leitura: x = {a}   derivada = {-0.75*(a-1)*(a-5)/3}
curva verde: 1.2+(-0.25*(x^3/3-3*x^2+5*x))
curva lilas: 1.2-0.25*(a^3/3-3*a^2+5*a)-0.25*(a-1)*(a-5)*(x-a) a-0.9 a+0.9
ponto ambar: a 1.2-0.25*(a^3/3-3*a^2+5*a)
```

## Três leituras da mesma ideia

| Quem pergunta | A derivada é |
| --- | --- |
| geometria | a inclinação da **reta tangente** |
| física | a **velocidade** naquele instante |
| qualquer área | a **taxa** de variação instantânea |

## Um número ou uma função?

As duas coisas, em momentos diferentes:

- $f'(3) = 6$ é um **número**: a inclinação em $x = 3$.
- $f'(x) = 2x$ é uma **função**: dá a inclinação em qualquer $x$.

A segunda é uma máquina que fabrica as primeiras. Por exemplo, para $f(x) = x^2$:

| $x$ | $-2$ | $0$ | $1$ | $3$ |
| --- | --- | --- | --- | --- |
| $f'(x) = 2x$ | $-4$ | $0$ | $2$ | $6$ |
| em palavras | desce forte | plana | sobe | sobe forte |

## De onde vem o 2x

```conta
A derivada de $x^2$, passo a passo
f(x + h) = (x + h)^2 = x^2 + 2xh + h^2 | a altura um passinho adiante: quadrado aberto
f(x + h) - f(x) = 2xh + h^2 | quanto subiu: o $x^2$ cancela
\frac{2xh + h^2}{h} = 2x + h | divida pelo passinho
h \to 0 \Rightarrow f'(x) = 2x | o passinho some
f'(3) = 2 \cdot 3 = 6 | usando: em $x = 3$ a curva sobe 6 para cada 1
```

Com números: de 3 a $3,01$, a altura vai de 9 a $9,0601$. Subiu $0,0601$ em $0,01$: inclinação $6,01$.

Há um desenho por trás. Um quadrado de lado $x$ cresce para $x + h$: ganha **duas** tiras de área $x \cdot h$ e um cantinho $h^2$. Por isso o 2.

Você verá esse processo com calma em [calcular pela definição](/conceitos/derivada-pela-definicao). Depois, as [regras](/conceitos/propriedades-das-derivadas) dão a resposta em segundos.

## Quatro escritas, um significado

| Escrita | Lê-se | De quem |
| --- | --- | --- |
| $f'(x)$ | “f linha de x” | Lagrange |
| $y'$ | “y linha” | Lagrange |
| $\frac{dy}{dx}$ | “dê y, dê x” | Leibniz |
| $\dot{y}$ | “y ponto” | Newton |

$\frac{d}{dx}$ sozinho é uma **ordem**: “derive o que vem a seguir”. $\frac{d}{dx}(x^2) = 2x$.

> [!atencao] dy/dx não é bem uma fração
>
> É o limite de uma. $dy$ e $dx$ lembram “pedacinhos” de $y$ e de $x$. A escrita foi tão bem escolhida que, em muitas contas, ela **se comporta** como fração.

## Não confunda

> [!nao] Valor e inclinação são coisas diferentes
>
> $f(3) = 9$ é a **altura**. $f'(3) = 6$ é a **inclinação**. Uma montanha alta pode ter o topo plano: altura enorme, derivada zero. E um buraco pode ter paredes íngremes.

> [!nao] Derivada grande não quer dizer função grande
>
> Quer dizer que ela muda **depressa**.

## Ler uma derivada em português

- $C'(100) = 7$, com $C$ em reais e $x$ em peças: “quando se produzem 100 peças, mais uma custa **cerca de** 7 reais”.
- $T'(15) = -2$, com $T$ em graus e $t$ em horas: “às 15 h, a temperatura **cai** 2 graus por hora”.

> [!sim] Monte a frase com a unidade
>
> Unidade da saída **por** unidade da entrada. Se a frase não fizer sentido, a conta provavelmente também não faz.

## Indo mais fundo: derivar é ampliar até ficar reta

Dê zoom em uma curva lisa. Ela vai ficando reta. A derivada é a inclinação **dessa reta**. Em outras palavras, perto de $a$:

$$
f(x) \approx f(a) + f'(a)(x - a)
$$

Experimente com $x^2$ perto de 3: $f(3) = 9$ e $f'(3) = 6$. Então $3,02^2 \approx 9 + 6 \cdot 0,02 = 9,12$. O valor exato é $9,1204$.

A função complicada à esquerda é quase igual à função **mais simples que existe**, uma reta. É essa a visão que cresce para o resto da matemática. Com duas variáveis, a reta vira um [plano](/conceitos/plano-tangente). Com mil, como em uma rede neural, vira um objeto com mil inclinações. Em todas, derivar é trocar o complicado pelo **reto**, bem de perto.

## Treine

**1.** Se $f'(2) = -5$, o que a curva faz em $x = 2$?

> [!resposta] Ver a resposta
>
> **Desce**, com inclinação forte: 5 para baixo a cada 1 para o lado.

**2.** Qual é a derivada de uma reta $f(x) = 3x + 8$?

> [!resposta] Ver a resposta
>
> $f(x + h) - f(x) = 3(x + h) + 8 - 3x - 8 = 3h$.
>
> $\frac{3h}{h}$ = **3**. É a inclinação da reta, a mesma em todo ponto.

**3.** E a da função constante $f(x) = 40$?

> [!resposta] Ver a resposta
>
> $f(x + h) - f(x) = 40 - 40 = 0$, e $\frac{0}{h} = 0$.
>
> **Zero**: ela nunca muda.
