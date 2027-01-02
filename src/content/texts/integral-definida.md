> [!definicao]
>
> A **integral definida** de $f$ entre $a$ e $b$ é um **número**: a área acima do eixo **menos** a área abaixo dele.

$$
\int_{\lilas{a}}^{\lilas{b}} f(x)\, dx = \verde{\text{área acima}} - \erro{\text{área abaixo}}
$$

> [!analogia] O extrato do banco
>
> Em alguns dias entra dinheiro. Em outros, sai. O **saldo** do mês soma as entradas e **desconta** as saídas. A integral é o saldo. Se você quer saber quanto dinheiro **circulou** ao todo, somando entradas e saídas sem sinal, é outra conta: a área total.

```figura
titulo: Entrada em verde, saída em vermelho
plano: -0.4 6.8 -1.7 1.9
altura: 260
marcas: pi/2 1
controle: b 0.25 6.25 3 0.25
leitura: integral de 0 a {b} = {1-cos(b)}
curva neutro: sen(x)
area verde: sen(x) 0 (pi+b-abs(b-pi))/2
area erro: sen(x) pi (pi+b+abs(b-pi))/2
ponto ambar: b 0
```

## Os limites

$a$ é onde começa, embaixo. $b$ é onde termina, em cima. O $x$ de dentro é uma letra **provisória**, que some no resultado:

$$
\int_0^2 x^2\, dx = \int_0^2 t^2\, dt = \frac{8}{3}
$$

## A conta pela definição

Por trás do símbolo há uma soma: corte em $n$ tiras, some as áreas e deixe $n$ crescer. Vamos fazer isso **inteiro** uma vez, com $\int_0^2 x^2\, dx$.

```conta
Montar a soma das tiras
\Delta x = \frac{2 - 0}{n} = \frac{2}{n} | a largura de cada tira: o intervalo dividido em $n$
x_i = i \cdot \frac{2}{n} | a beirada direita da tira número $i$
f(x_i) = \left(\frac{2i}{n}\right)^2 = \frac{4i^2}{n^2} | a altura da tira: eleve ao quadrado
f(x_i)\,\Delta x = \frac{4i^2}{n^2} \cdot \frac{2}{n} = \frac{8i^2}{n^3} | altura vezes largura
S_n = \frac{8}{n^3}\left(1^2 + 2^2 + \cdots + n^2\right) | some todas; $\frac{8}{n^3}$ não depende de $i$ e sai
```

A soma dos quadrados tem fórmula: $1^2 + 2^2 + \cdots + n^2 = \frac{n(n+1)(2n+1)}{6}$.

```conta
Deixar as tiras infinitamente finas
S_n = \frac{8}{n^3} \cdot \frac{n(n+1)(2n+1)}{6} | troque a soma dos quadrados pela fórmula
= \frac{4}{3} \cdot \frac{n}{n} \cdot \frac{n+1}{n} \cdot \frac{2n+1}{n} | $\frac{8}{6} = \frac{4}{3}$; dê um $n$ de baixo para cada fator
= \frac{4}{3}\left(1 + \frac{1}{n}\right)\left(2 + \frac{1}{n}\right) | divida cada fator por $n$
\lim_{n \to \infty} S_n = \frac{4}{3} \cdot 1 \cdot 2 = \frac{8}{3} | com $n$ enorme, $\frac{1}{n}$ some
```

Veja a soma chegando lá:

| Tiras | $S_n$ |
| --- | --- |
| 4 | 3,75 |
| 10 | 3,08 |
| 100 | 2,7068 |
| 1.000 | 2,6707 |
| limite | $\frac{8}{3} = 2{,}6667$ |

Ninguém faz isso todo dia. O [teorema fundamental](/conceitos/teorema-fundamental-do-calculo) chega ao mesmo $\frac{8}{3}$ em duas linhas. Mas é esta soma que o símbolo $\int$ **quer dizer**.

## Com geometria, sem Cálculo

Algumas saem do desenho:

```conta
Reconhecer o desenho em $\int_{-3}^{3} \sqrt{9 - x^2}\, dx$
y = \sqrt{9 - x^2} | chame a altura de $y$
y^2 = 9 - x^2 | eleve os dois lados ao quadrado
x^2 + y^2 = 3^2 | é a circunferência de raio 3; como $y \ge 0$, só a metade de cima
\frac{\pi r^2}{2} = \frac{\pi \cdot 3^2}{2} = \frac{9\pi}{2} | área de meio círculo, perto de 14,14
```

**$\int_0^4 (x - 1)\, dx$.** Uma reta que cruza o eixo em 1:

```figura
titulo: Dois triângulos, um desconta do outro
plano: -0.6 4.8 -1.6 3.6
altura: igual
curva neutro: x-1 -0.4 4.4
poligono erro: 0 0 1 0 0 -1
poligono verde: 1 0 4 0 4 3
texto erro: 0.75 -1 | −0,5
texto verde: 3.1 0.8 | 4,5
```

```conta
A área de cada triângulo
\verde{\frac{3 \cdot 3}{2}} = 4,5 | em cima do eixo: base de 1 a 4, altura $f(4) = 3$
\erro{\frac{1 \cdot 1}{2}} = 0,5 | embaixo: base de 0 a 1, profundidade $\lvert f(0) \rvert = 1$
\int_0^4 (x - 1)\, dx = \verde{4,5} - \erro{0,5} = 4 | o de baixo desconta
```

## O valor e a área não são a mesma coisa

$$
\int_0^{2\pi} \operatorname{sen} x\, dx = 0
$$

A função não é zero. Meia onda em cima cancela meia onda embaixo. Para a **área pintada**, use o módulo e separe nos zeros:

```conta
A área pintada, sem cancelar
\operatorname{sen} x = 0 \text{ em } 0,\ \pi,\ 2\pi | ache onde a curva cruza o eixo: ali se separa
\int_0^{\pi} \operatorname{sen} x\, dx = (-\cos\pi) - (-\cos 0) = 1 + 1 = 2 | a onda de cima; a antiderivada do seno é $-\cos x$
\int_{\pi}^{2\pi} \operatorname{sen} x\, dx = (-\cos 2\pi) - (-\cos\pi) = -1 - 1 = -2 | a onda de baixo sai negativa
\int_0^{2\pi} \lvert \operatorname{sen} x \rvert\, dx = 2 + 2 = 4 | na área, as duas contam como positivas
```

> [!nao] Responder negativo para uma área
>
> Se a pergunta é “qual a área da região”, a resposta é **positiva**. Se é “calcule a integral”, pode ser negativa. Leia o que foi pedido.

## Saldo e circulação no movimento

Com $v(t)$ a velocidade:

| Conta | Resultado |
| --- | --- |
| $\int_a^b v(t)\, dt$ | deslocamento: onde parou em relação ao início |
| $\int_a^b \lvert v(t) \rvert\, dt$ | distância: quanto andou ao todo |

Foi à padaria e voltou: deslocamento zero, distância não.

## Quais funções têm integral

Toda função **contínua** em $[a, b]$ tem. Com alguns saltos, também. As que **explodem** no caminho precisam de cuidado, com as [integrais impróprias](/conceitos/integrais-improprias).

> [!atencao] Olhe o intervalo inteiro
>
> $\int_{-1}^{1} \frac{1}{x^2}\, dx$ parece comum, mas a função explode em 0, bem no meio. A receita normal daria $-2$, um número **negativo** para uma função sempre positiva. Absurdo, e sinal de que a regra não podia ser usada.

## Estimar antes de calcular

Se $m \le f(x) \le M$ no intervalo, a área cabe entre dois retângulos:

$$
m(b - a) \le \int_a^b f(x)\, dx \le M(b - a)
$$

```conta
Cercar $\int_0^1 e^{-x^2}\, dx$ sem resolver
x = 0 \Rightarrow e^{0} = 1 | a maior altura: a função só desce de 0 a 1
x = 1 \Rightarrow e^{-1} \approx 0,37 | a menor altura
0,37 \cdot (1 - 0) \le \int_0^1 e^{-x^2}\, dx \le 1 \cdot (1 - 0) | cada altura vezes a largura do intervalo
0,37 \le \int_0^1 e^{-x^2}\, dx \le 1 | o valor é 0,747: cabe no cerco
```

 Faça essa conta de cabeça **antes**: ela pega erros grosseiros.

## Indo mais fundo: a função que Riemann não consegue medir

Lembra da função que vale 1 nas frações e 0 nos outros números? Tente fazer retângulos. Em cada pedaço, por menor que seja, há frações e não frações. Escolhendo sempre frações, a soma dá 1. Escolhendo os outros, dá 0. O limite depende da escolha, então **não existe**: ela não tem integral de Riemann.

Em 1902, **Henri Lebesgue** propôs outra maneira de somar. Em vez de fatiar o eixo **deitado**, fatie o **em pé**: pergunte “em quanto espaço a função vale 1?”. É como contar o dinheiro do caixa. Riemann soma as notas na ordem em que chegaram. Lebesgue separa por valor e conta cada pilha. Para aquela função, as frações ocupam espaço **zero**, e a integral é **0**. Toda a teoria moderna da probabilidade é construída sobre essa ideia.

## Treine

**1.** Calcule $\int_{-2}^{2} x\, dx$ pelo desenho.

> [!resposta] Ver a resposta
>
> De 0 a 2, um triângulo em cima: $\frac{2 \cdot 2}{2} = 2$.
>
> De $-2$ a 0, um igual embaixo, que desconta: $-2$.
>
> $2 - 2$ = **0**.

**2.** Calcule $\int_0^5 3\, dx$.

> [!resposta] Ver a resposta
>
> $f(x) = 3$ é uma reta deitada na altura 3. De 0 a 5, forma um retângulo: $5 \cdot 3$ = **15**.

**3.** A área acima do eixo é 7, e a abaixo, 2. Qual é a integral? E a área total?

> [!resposta] Ver a resposta
>
> A integral desconta: $7 - 2$ = **5**.
>
> A área total soma sem sinal: $7 + 2$ = **9**.
