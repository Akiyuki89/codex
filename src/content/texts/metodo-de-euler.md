> [!definicao]
>
> Para $y' = f(x, y)$, com um passo $h$, o **método de Euler** segue a reta tangente em trechos curtos:

$$
y_{n+1} = y_n + h\, f(x_n, y_n)
$$

> [!analogia] Andar na neblina com uma bússola
>
> Você enxerga só um metro à frente. Consulta a bússola, dá **um passo** na direção dela e consulta de novo. Com passos curtos, faz quase a trilha certa. Com passos enormes, sai do caminho antes de a bússola avisar. Cada consulta é a equação dizendo a inclinação daquele ponto.

```figura
titulo: Mais passos, mais perto da curva
plano: -0.2 2.2 -0.4 8
altura: 310
marcas: 0.5 2
controle: n 1 20 2 1
leitura: {n} passos até 2: chega a {(1+2/n)^n}   exato: 7,389
curva neutro: exp(x) 0 2
curva verde: (1+2/n)^piso(x*n/2+0.000001)*(1+x-piso(x*n/2+0.000001)*2/n) 0 1.9999
ponto ambar: 0 1
```

## De onde vem

```conta
Isolar o próximo $y$
y' \approx \frac{y_{n+1} - y_n}{h} | a derivada é quase a inclinação de um trecho curto
\frac{y_{n+1} - y_n}{h} = f(x_n, y_n) | a equação diz quanto ela vale ali
y_{n+1} - y_n = h\,f(x_n, y_n) | multiplique por $h$
y_{n+1} = y_n + h\,f(x_n, y_n) | o novo é o antigo mais passo vezes inclinação
```

É a [aproximação linear](/conceitos/aproximacao-linear), repetida.

## Fazer à mão

**$y' = x + y$, $y(0) = 1$, com $h = 0,1$, até $x = 0,3$.**

| $x$ | $y$ | $x + y$ | $y + 0,1(x + y)$ |
| --- | --- | --- | --- |
| $0$ | $1$ | $1$ | $1,1$ |
| $0,1$ | $1,1$ | $1,2$ | $1,22$ |
| $0,2$ | $1,22$ | $1,42$ | $1,362$ |

```conta
Linha a linha
y_1 = 1 + 0,1 \cdot (0 + 1) = 1,1 | em $(0, 1)$ a inclinação é 1
y_2 = 1,1 + 0,1 \cdot (0,1 + 1,1) = 1,22 | agora em $(0,1;\ 1,1)$: inclinação 1,2
y_3 = 1,22 + 0,1 \cdot (0,2 + 1,22) = 1,362 | em $(0,2;\ 1,22)$: inclinação 1,42
y(0,3) \approx 1,362 | três passos de 0,1
```

Esta equação é [linear](/conceitos/equacoes-lineares-de-primeira-ordem), então dá para conferir com a resposta exata, $y = 2e^x - x - 1$. Prova: $y' = 2e^x - 1$, e $x + y = 2e^x - 1$.

Em 0,3: $2e^{0,3} - 0,3 - 1 \approx 2 \cdot 1,3499 - 1,3 \approx 1,400$. O erro é de $1,400 - 1,362 = 0,038$.

> [!sim] Monte a tabela
>
> Uma coluna para cada conta. A maioria dos erros é usar o $y$ **novo** onde deveria entrar o antigo.

## Quanto erra

Para $y' = y$, $y(0) = 1$, em $x = 1$, o certo é $e \approx 2,718$:

| Passos | Euler | Erro |
| --- | --- | --- |
| 1 | 2,000 | 0,718 |
| 2 | 2,250 | 0,468 |
| 4 | 2,441 | 0,277 |
| 8 | 2,566 | 0,152 |
| 16 | 2,638 | 0,080 |

```conta
De onde vêm os números da tabela
y_{n+1} = y_n + h\,y_n = (1 + h)\,y_n | com $y' = y$, cada passo multiplica por $1 + h$
y_n = (1 + h)^n | $n$ passos a partir de 1
h = \frac{1}{n} \Rightarrow y_n = \left(1 + \frac{1}{n}\right)^n | para chegar a $x = 1$ em $n$ passos
n = 2: \; 1,5^2 = 2,25 | erro $2,718 - 2,25 = 0,468$
n = 4: \; 1,25^4 \approx 2,441 | erro 0,277
```

Dobrar os passos corta o erro **pela metade**. É um método de **primeira ordem**. Para ganhar três casas decimais, mil vezes mais passos. Caro.

> [!atencao] O erro de um passo e o erro total
>
> Em cada passo, o erro é da ordem de $h^2$. Mas são $\frac{1}{h}$ passos, e os erros se somam: no total, $h$.

## Quando explode

**$y' = -10y$, $y(0) = 1$.** A solução cai mansamente para zero. Euler faz $y_{n+1} = (1 - 10h)\, y_n$:

```figura
titulo: O mesmo problema, três passos
plano: -0.1 2.1 -3.4 3.4
altura: 290
marcas: 0.5 1
curva neutro: exp(-10*x) 0 2
passo: h = 0,05: encolhe direitinho.
curva verde: 0.5^piso(x*20+0.000001)*(1-10*(x-piso(x*20+0.000001)/20)) 0 2
passo: h = 0,18: balança em volta de zero, mas acalma.
curva ambar: (-0.8)^piso(x/0.18+0.000001)*(1-10*(x-piso(x/0.18+0.000001)*0.18)) 0 1.98
passo: h = 0,22: explode. A equação não tem culpa.
curva erro: (-1.2)^piso(x/0.22+0.000001)*(1-10*(x-piso(x/0.22+0.000001)*0.22)) 0 1.32
```

```conta
O passo máximo
y_{n+1} = y_n + h \cdot (-10y_n) = (1 - 10h)\,y_n | cada passo multiplica por $1 - 10h$
h = 0,05: \; 1 - 0,5 = 0,5 | metade a cada passo: some
h = 0,18: \; 1 - 1,8 = -0,8 | troca de sinal, mas encolhe
h = 0,22: \; 1 - 2,2 = -1,2 | troca de sinal e **cresce**
-1 < 1 - 10h < 1 | para encolher, o fator tem de ficar entre $-1$ e 1
-2 < -10h < 0 \Rightarrow 0 < h < 0,2 | tire 1 e divida por $-10$: as desigualdades viram
```

Para se comportar, é preciso $h < 0,2$. Equações com partes muito rápidas são chamadas de **rígidas** e pedem métodos próprios, que usam a inclinação do ponto de **chegada**.

> [!nao] Confiar no resultado sem testar
>
> Rode com $h$ e com $\frac{h}{2}$. Se as respostas quase não mudam, confie. Se mudam muito, diminua o passo.

> [!nao] Diminuir h sem limite
>
> Passos minúsculos somam milhões de arredondamentos. Depois de certo ponto, o erro **volta a crescer**. Melhor trocar de método, como o [Runge-Kutta](/conceitos/runge-kutta).

## Indo mais fundo: os planetas que fugiam no videogame

Faça um planeta girar com Euler: a cada passo, ande na direção da velocidade. A tangente sai sempre **para fora** do círculo, então o planeta se afasta um pouquinho por passo. Em cada volta, o raio aumenta. Depois de um tempo, ele escapa do sistema solar, por erro de conta.

```figura
titulo: A órbita que não fecha
plano: -3.6 3.6 -2.9 2.9
altura: igual
eixos: nenhum
controle: h 0.02 0.3 0.12 0.02
leitura: passo {h}: depois de duas voltas, o raio é {exp(ln(1+h^2)*2*pi/atan(h))}
circulo neutro: 0 0 1
disco ambar: 0 0 0.12
parametrica erro: exp(ln(1+h^2)*t/(2*atan(h)))*cos(t) exp(ln(1+h^2)*t/(2*atan(h)))*sen(t) 0 4*pi
```

```conta
Quanto o raio cresce por passo
(x, y) \to (x - hy,\; y + hx) | no círculo, a velocidade em $(x, y)$ é $(-y, x)$
(x - hy)^2 + (y + hx)^2 | o novo raio ao quadrado
= x^2 + y^2 + h^2y^2 + h^2x^2 | os termos $-2hxy$ e $+2hxy$ se cancelam
= (1 + h^2)(x^2 + y^2) | o raio é multiplicado por $\sqrt{1 + h^2}$: nunca diminui
h = 0,12: \; 1,0072^{105} \approx 2,1 | em duas voltas são uns 105 passos: o raio dobra
```

O conserto, usado em quase todo jogo, é ridículo de simples: atualize **primeiro a velocidade** e use a velocidade **nova** para atualizar a posição. Mesmo número de contas, só a ordem trocada, e a órbita fecha para sempre. Esse “Euler de mãos trocadas” respeita uma propriedade geométrica do movimento, que o Euler comum viola. Às vezes, a precisão importa menos que respeitar a **forma** do problema.

## Treine

**1.** Um passo de Euler em $y' = 2y$, $y(0) = 3$, $h = 0,5$.

> [!resposta] Ver a resposta
>
> A inclinação na partida: $f = 2 \cdot 3 = 6$.
>
> $y_1 = 3 + 0,5 \cdot 6 = 3 + 3$ = **6**.
>
> O exato seria $3e^{1} \approx 8,15$: o passo é grande demais.

**2.** Se o erro com 100 passos é 0,04, qual será com 400?

> [!resposta] Ver a resposta
>
> Quatro vezes mais passos, passo quatro vezes menor.
>
> Em Euler, o erro acompanha o passo: $\frac{0,04}{4}$ = **cerca de 0,01**.

**3.** Euler erra para mais ou para menos em $y' = y$? Por quê?

> [!resposta] Ver a resposta
>
> $y'' = y' = y > 0$: a curva é côncava para cima.
>
> Ela fica acima de qualquer tangente, e Euler anda pela tangente.
>
> **Para menos**. Confira: um passo de 1 dá 2, e o certo é 2,718.
