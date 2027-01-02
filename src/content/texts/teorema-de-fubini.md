> [!definicao]
>
> O **teorema de Fubini** diz que a integral dupla de uma função contínua em um retângulo pode ser feita em **qualquer ordem**:

$$
\iint_R f\, dA = \int_a^b\int_c^d f\, dy\, dx = \int_c^d\int_a^b f\, dx\, dy
$$

> [!analogia] O pão de forma
>
> Para saber o volume de um pão, corte fatias na **largura** e some. Ou corte no **comprimento** e some. O pão é o mesmo, então o total é o mesmo. As fatias, porém, são bem diferentes. Em um pão francês, fatiar de um jeito dá rodelas simples. De outro, tiras tortas. Você escolhe o corte mais fácil de medir.

```figura
titulo: Os dois jeitos de fatiar o mesmo sólido
plano: -3 3 -2.2 2.8
altura: igual
eixos: nenhum
passo: Fatias com x parado: integra em y primeiro.
superficie neutro: 1.5+0.3*sen(2*x)-0.15*y^2 -1.6 1.6 -1.6 1.6
superficie3 verde: -1 u v*(1.5+0.3*sen(-2)-0.15*u^2) -1.6 1.6 0 1
superficie3 verde: 0 u v*(1.5-0.15*u^2) -1.6 1.6 0 1
superficie3 verde: 1 u v*(1.5+0.3*sen(2)-0.15*u^2) -1.6 1.6 0 1
passo: Fatias com y parado: integra em x primeiro. O volume é o mesmo.
superficie neutro: 1.5+0.3*sen(2*x)-0.15*y^2 -1.6 1.6 -1.6 1.6
superficie3 lilas: u -1 v*(1.35+0.3*sen(2*u)) -1.6 1.6 0 1
superficie3 lilas: u 0 v*(1.5+0.3*sen(2*u)) -1.6 1.6 0 1
superficie3 lilas: u 1 v*(1.35+0.3*sen(2*u)) -1.6 1.6 0 1
```

## Conferir

**$\iint (x^2 y)\, dA$, em $0 \le x \le 3$, $0 \le y \le 2$.**

**Em $y$ primeiro:**

```conta
Fatias com $x$ parado
\int_0^2 x^2 y\, dy = \left[\frac{x^2 y^2}{2}\right]_{y=0}^{y=2} | $x^2$ é um número; $y$ vira $\frac{y^2}{2}$
= \frac{x^2 \cdot 4}{2} - 0 = 2x^2 | a área da fatia na posição $x$
\int_0^3 2x^2\, dx = \left[\frac{2x^3}{3}\right]_0^3 | some as fatias
= \frac{2 \cdot 27}{3} = \frac{54}{3} = 18 | o volume
```

**Em $x$ primeiro:**

```conta
Fatias com $y$ parado
\int_0^3 x^2 y\, dx = \left[\frac{x^3 y}{3}\right]_{x=0}^{x=3} | agora o número é o $y$; $x^2$ vira $\frac{x^3}{3}$
= \frac{27y}{3} - 0 = 9y | a área da fatia na posição $y$: outra fórmula
\int_0^2 9y\, dy = \left[\frac{9y^2}{2}\right]_0^2 | some as fatias
= \frac{9 \cdot 4}{2} = 18 | o mesmo volume
```

As fatias são diferentes, $2x^2$ de um lado e $9y$ do outro. O total é igual.

> [!sim] Escreva a letra nos limites
>
> $\big[\;\big]_{y=0}^{y=2}$. Com duas variáveis na conta, isso evita substituir no lugar errado.

## Escolher a ordem fácil

**$\iint y\cos(xy)\, dA$, em $0 \le x \le 1$, $0 \le y \le \pi$.**

### 1. Em y primeiro?

É um produto: integração por partes

### 2. Em x primeiro?

$\int_0^1 y\cos(xy)\, dx = \operatorname{sen} y$

### 3. Agora em y

$\int_0^{\pi} \operatorname{sen} y\, dy$

### 4. Resultado

**2**, em duas linhas

```conta
A ordem fácil, aberta
\int_0^1 y\cos(xy)\, dx | em $x$, com $y$ parado: o $y$ da frente é a derivada de $xy$
= \big[\operatorname{sen}(xy)\big]_{x=0}^{x=1} | confira: derivar $\operatorname{sen}(xy)$ em $x$ dá $y\cos(xy)$
= \operatorname{sen}(1 \cdot y) - \operatorname{sen}(0) = \operatorname{sen} y | troque só o $x$
\int_0^{\pi} \operatorname{sen} y\, dy = \big[-\cos y\big]_0^{\pi} | agora a de fora
= (-\cos\pi) - (-\cos 0) = 1 + 1 = 2 | $\cos\pi = -1$ e $\cos 0 = 1$
```

Antes de começar, olhe as duas opções por dez segundos. Compensa sempre.

## Quando só uma ordem funciona

**$\int_0^1\int_x^1 e^{y^2}\, dy\, dx$.** $e^{y^2}$ não tem antiderivada com fórmula. Beco sem saída. Mas a região é um triângulo, e pode ser descrita ao contrário:

```figura
titulo: O mesmo triângulo, lido de dois jeitos
plano: -0.25 1.35 -0.2 1.3
altura: igual
marcas: 0.5 0.5
poligono neutro: 0 0 0 1 1 1
passo: Tirinha em pé: x fixo, y vai de x até 1.
segmento verde: 0.4 0.4 0.4 1
ponto verde: 0.4 0.4 | y = x @ 0.6 0.35
ponto verde: 0.4 1 | y = 1 @ 0.4 1.12
passo: Tirinha deitada: y fixo, x vai de 0 até y.
segmento lilas: 0 0.6 0.6 0.6
ponto lilas: 0 0.6 | x = 0 @ 0.14 0.7
ponto lilas: 0.6 0.6 | x = y @ 0.8 0.55
```

```conta
A mesma região, com tirinhas deitadas
0 \le x \le 1,\; x \le y \le 1 | os limites do enunciado: $y$ vai da reta $y = x$ até 1
0 \le y \le 1,\; 0 \le x \le y | o mesmo triângulo, lido com $y$ por fora
\int_0^1\left(\int_0^y e^{y^2}\, dx\right) dy | monte com os limites novos
\int_0^y e^{y^2}\, dx = e^{y^2} \cdot \big[x\big]_0^y = y e^{y^2} | em $x$, $e^{y^2}$ é um número: multiplica o comprimento
\int_0^1 y e^{y^2}\, dy | sobrou uma integral comum
u = y^2,\; du = 2y\, dy | troque; quando $y$ vai de 0 a 1, $u$ também vai
= \frac{1}{2}\int_0^1 e^u\, du = \frac{e^1 - e^0}{2} | $y\, dy$ vale $\frac{du}{2}$
= \frac{e - 1}{2} \approx 0,86 | $e^0 = 1$
```

O $y$ que faltava para a [substituição](/conceitos/integracao-por-substituicao) apareceu sozinho, como o comprimento da tirinha.

> [!nao] Trocar dx dy sem trocar os limites
>
> Em retângulos, os números só mudam de lugar. Em outras regiões, é preciso **redesenhar** e ler de novo. $\int_0^1\int_x^1$ **não** vira $\int_x^1\int_0^1$: não pode sobrar variável do lado de fora.

## O parente

Para derivadas, a ordem também não importa, pelo [teorema de Schwarz](/conceitos/derivadas-parciais-de-segunda-ordem). As duas frases se provam uma a partir da outra.

## Indo mais fundo: quando a ordem importa, sim

A condição “função contínua” parece burocracia. Veja o que acontece sem ela:

$$
\int_0^1\int_0^1 \frac{x^2 - y^2}{(x^2 + y^2)^2}\, dy\, dx = \frac{\pi}{4} \qquad\text{e, na outra ordem,}\qquad -\frac{\pi}{4}
$$

```conta
De onde sai o $\frac{\pi}{4}$
\frac{\partial}{\partial y}\left(\frac{y}{x^2 + y^2}\right) = \frac{(x^2 + y^2) - y \cdot 2y}{(x^2 + y^2)^2} | regra do quociente, com $x$ parado
= \frac{x^2 - y^2}{(x^2 + y^2)^2} | é a função do enunciado: achamos a antiderivada em $y$
\left[\frac{y}{x^2 + y^2}\right]_{y=0}^{y=1} = \frac{1}{x^2 + 1} | a integral de dentro
\int_0^1 \frac{dx}{1 + x^2} = \operatorname{arctg} 1 - \operatorname{arctg} 0 = \frac{\pi}{4} | a de fora
f(y, x) = -f(x, y) | trocar as letras troca o sinal: na outra ordem, $-\frac{\pi}{4}$
```

Sinais **opostos**. A função explode na origem, com um pedaço infinito positivo e outro negativo. O que sai depende de qual infinito se desconta primeiro. É o mesmo fenômeno das [séries condicionais](/conceitos/convergencia-absoluta), em que mudar a ordem muda a soma.

O remédio também é o mesmo: se a integral do **módulo** é finita, a ordem não importa. Estatísticos trocam a ordem de somas e integrais o dia inteiro, e o teorema de Fubini, com essa versão do módulo, é a autorização que levam no bolso.

## Treine

**1.** Calcule nas duas ordens $\iint (x + y)\, dA$ em $[0, 1] \times [0, 2]$.

> [!resposta] Ver a resposta
>
> **Em $y$ primeiro:** $\left[xy + \frac{y^2}{2}\right]_{y=0}^{y=2} = 2x + 2$. Depois, $\big[x^2 + 2x\big]_0^1 = 1 + 2$ = **3**.
>
> **Em $x$ primeiro:** $\left[\frac{x^2}{2} + xy\right]_{x=0}^{x=1} = \frac{1}{2} + y$. Depois, $\left[\frac{y}{2} + \frac{y^2}{2}\right]_0^2 = 1 + 2$ = **3**.

**2.** Troque a ordem de $\int_0^2\int_0^x f\, dy\, dx$.

> [!resposta] Ver a resposta
>
> A região: $x$ de 0 a 2, e $y$ do chão até a reta $y = x$. É o triângulo $(0, 0)$, $(2, 0)$, $(2, 2)$.
>
> Deitada, a flecha entra na reta, $x = y$, e sai em $x = 2$. O $y$ vai de 0 a 2.
>
> $$
> \int_0^2\int_y^2 f\, dx\, dy
> $$
>
> Teste com $f = 1$: $\int_0^2 (2 - y)\, dy = 4 - 2 = 2$, a área do triângulo.

**3.** Calcule $\int_0^1\int_y^1 \cos(x^2)\, dx\, dy$.

> [!resposta] Ver a resposta
>
> $\cos(x^2)$ não tem antiderivada com fórmula. Troque a ordem: $y$ de 0 a $x$, e $x$ de 0 a 1.
>
> De dentro: $\int_0^x \cos(x^2)\, dy = x\cos(x^2)$.
>
> De fora, com $u = x^2$ e $du = 2x\, dx$:
>
> $$
> \int_0^1 x\cos(x^2)\, dx = \frac{1}{2}\big[\operatorname{sen} u\big]_0^1
> $$
>
> Resultado: **$\frac{\operatorname{sen} 1}{2}$**, perto de 0,42.
