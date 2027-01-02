> [!analogia] O varal, o som e a samambaia
>
> O varal vazio desenha uma catenária. Dois sons juntos desenham uma figura de Lissajous. A escada caracol, uma hélice. A samambaia repete a folha inteira em cada folhinha: fractal. A natureza não sabe matemática, mas segue estas curvas.

```figura
titulo: Dois ritmos, um desenho
plano: -1.9 1.9 -1.4 1.4
altura: 260
eixos: nenhum
controle: a 1 5 3 1
controle: b 1 5 2 1
leitura: ritmos {a} e {b}
parametrica verde: sen(a*t) sen(b*t+0.6) 0 2*pi
```

## Um exercício feito do começo ao fim

Duas contas aparecem muito aqui. Na hélice, **desenrole** o cilindro e use Pitágoras. No fractal, conte **quantas cópias** e **quanto cada uma encolheu**.

Ache o comprimento de uma volta da hélice $(3\cos t,\ 3\sen t,\ 4t)$. Depois, a dimensão do tapete feito de 8 cópias de si mesmo, cada uma com $\frac{1}{3}$ do tamanho.

```conta
Uma volta da hélice, de dois jeitos
\vec{r}\,' = (-3\sen t,\ 3\cos t,\ 4) | derive cada parte: é a velocidade
\lvert\vec{r}\,'\rvert = \sqrt{9\sen^2 t + 9\cos^2 t + 16} | o tamanho dela
= \sqrt{9 + 16} = 5 | $\sen^2 t + \cos^2 t = 1$: a rapidez não muda
5 \cdot 2\pi = 10\pi \approx 31,4 | rapidez vezes o tempo de uma volta
\text{base } 2\pi \cdot 3 = 6\pi, \quad \text{altura } 4 \cdot 2\pi = 8\pi | agora desenrole: a volta do cilindro e a subida
\sqrt{(6\pi)^2 + (8\pi)^2} = 10\pi | Pitágoras: o mesmo resultado
```

```conta
A dimensão do tapete
N = 8, \quad \text{tamanho } \frac{1}{3} | quantas cópias, e quanto cada uma encolheu
3^D = 8 | a regra: 3 vezes maior em tamanho, 8 vezes maior em “quantidade”
D = \frac{\log 8}{\log 3} | tire o logaritmo: o expoente desce
= \frac{0,903}{0,477} \approx 1,89 | quase uma área, que seria 2
```

A regra vale também para figuras comuns. Um quadrado cheio tem 9 cópias com $\frac{1}{3}$ do lado, e $3^D = 9$ dá $D = 2$. Tirar o quadradinho do meio baixou a dimensão para $1,89$.

## Fácil

**1.** Qual é a altura do ponto mais baixo de $y = 5\cosh\frac{x}{5}$?

> [!resposta] Ver a resolução
>
> O cosseno hiperbólico tem o menor valor em zero:
>
> $$
> \cosh 0 = \frac{e^0 + e^0}{2} = \frac{1 + 1}{2} = 1
> $$
>
> O ponto mais baixo está em $x = 0$:
>
> $$
> y = 5 \cdot 1 = 5
> $$
>
> A altura é **5**. Na catenária $y = a\cosh\frac{x}{a}$, o $a$ é sempre a altura do fundo.

**2.** Uma hélice tem raio 3 e sobe 8 por volta. Qual é o caminho em uma volta?

> [!resposta] Ver a resolução
>
> Corte o cilindro de cima a baixo e **desenrole**. Ele vira um retângulo, e a hélice, uma reta inclinada.
>
> **A base** é a volta do círculo: $2\pi \cdot 3 = 6\pi \approx 18,85$.
>
> **A altura** é o que sobe: 8.
>
> $$
> \sqrt{(6\pi)^2 + 8^2} \approx \sqrt{355,3 + 64} \approx 20,5
> $$
>
> O caminho mede cerca de **20,5**. Tem de ser maior que a volta reta, $18,85$. É.

**3.** Na curva de Koch, cada lado vira 4 pedaços de $\frac{1}{3}$. Por quanto o comprimento é multiplicado?

> [!resposta] Ver a resolução
>
> Cada pedaço é trocado por 4 menores, cada um com um terço do tamanho:
>
> $$
> 4 \cdot \frac{1}{3} = \frac{4}{3}
> $$
>
> O comprimento é multiplicado por **$\frac{4}{3}$** a cada passo: cresce um terço.
>
> Como isso se repete sem parar, o comprimento passa de qualquer número.

**4.** Que figura é $x = \cos t$, $y = \operatorname{sen} t$, no jogo de Lissajous?

> [!resposta] Ver a resolução
>
> Elimine o $t$, com a identidade de sempre:
>
> $$
> x^2 + y^2 = \cos^2 t + \sen^2 t = 1
> $$
>
> É um **círculo** de raio 1.
>
> Os dois movimentos têm o mesmo ritmo, e um está um quarto de volta atrasado em relação ao outro. Sem atraso nenhum, $x = y$, e a figura seria uma reta inclinada.

**5.** Um cabo de ponte pênsil, com o peso da pista bem distribuído, é catenária ou parábola?

> [!resposta] Ver a resolução
>
> Depende de como o peso está distribuído.
>
> **Na ponte**, o que pesa é a pista. Cada metro na **horizontal** carrega o mesmo. Isso dá uma **parábola**.
>
> **No varal**, só pesa o próprio fio. Cada metro **de fio** pesa o mesmo, e nos trechos inclinados há mais fio por metro de chão. Isso dá uma catenária.
>
> A resposta é **parábola**.
>
> As duas são tão parecidas que Galileu chegou a achar que a corrente pendurada era uma parábola.

## Médio

**6.** Qual é o comprimento de $y = \cosh x$, de $0$ a $2$?

> [!resposta] Ver a resolução
>
> O comprimento de um gráfico é $\int \sqrt{1 + (y')^2}\, dx$. A derivada de $\cosh x$ é $\operatorname{senh} x$:
>
> $$
> \sqrt{1 + \operatorname{senh}^2 x}
> $$
>
> Use $\cosh^2 x - \operatorname{senh}^2 x = 1$. Então $1 + \operatorname{senh}^2 x = \cosh^2 x$, e a raiz é $\cosh x$:
>
> $$
> \int_0^2 \cosh x\, dx = \big[\operatorname{senh} x\big]_0^2 = \operatorname{senh} 2
> $$
>
> $$
> = \frac{e^2 - e^{-2}}{2} \approx \frac{7,389 - 0,135}{2} \approx 3,63
> $$
>
> Confira: em linha reta, de $(0, 1)$ a $(2;\ 3,76)$, são $\sqrt{4 + 7,6} \approx 3,41$. A curva é um pouco maior.

**7.** Começando com um lado de 1 m, em que passo a curva de Koch passa de 10 m?

> [!resposta] Ver a resolução
>
> Depois de $n$ passos, o comprimento é $\left(\frac{4}{3}\right)^n$ metros. Queremos passar de 10:
>
> $$
> \left(\frac{4}{3}\right)^n > 10
> $$
>
> O $n$ está no expoente. Tire o logaritmo dos dois lados:
>
> $$
> n > \frac{\ln 10}{\ln\frac{4}{3}} \approx \frac{2,3026}{0,2877} \approx 8,004
> $$
>
> O passo é um número inteiro, e 8 ainda não chega. É no **9º**.
>
> Confira: $\left(\frac{4}{3}\right)^8 \approx 9,99$ m, e falta 1 cm. $\left(\frac{4}{3}\right)^9 \approx 13,3$ m.

**8.** Qual é a dimensão de uma figura com 3 cópias de si mesma, cada uma com metade do tamanho?

> [!resposta] Ver a resolução
>
> A regra da dimensão: se a figura é feita de $N$ cópias, e cada uma encolheu por um fator $k$, então $k^D = N$.
>
> Aqui são 3 cópias, com metade do tamanho:
>
> $$
> 2^D = 3
> $$
>
> Tire o logaritmo:
>
> $$
> D = \frac{\log 3}{\log 2} \approx \frac{0,477}{0,301} \approx 1,585
> $$
>
> É mais que uma linha, que tem 1, e menos que uma área, que tem 2. É o triângulo de **Sierpinski**.
>
> Confira a regra com um quadrado: 4 cópias com metade do lado dão $2^D = 4$, e $D = 2$.

**9.** Uma escada caracol tem raio 1 m e sobe 3 m em uma volta e meia. Quanto mede o corrimão?

> [!resposta] Ver a resolução
>
> Desenrole o cilindro. O corrimão vira uma reta.
>
> **Na horizontal:** uma volta mede $2\pi \cdot 1$. Uma volta e meia:
>
> $$
> 1,5 \cdot 2\pi = 3\pi \approx 9,42 \text{ m}
> $$
>
> **Na vertical:** 3 m.
>
> $$
> \sqrt{(3\pi)^2 + 3^2} = 3\sqrt{\pi^2 + 1} \approx 9,89 \text{ m}
> $$
>
> O corrimão mede cerca de **9,89 m**.
>
> A conta é com a volta e meia inteira, e não com uma volta só.

**10.** Em $x = \operatorname{sen} 2t$, $y = \operatorname{sen} 3t$, quantas vezes a curva encosta no lado direito do quadrado? E no de cima?

> [!resposta] Ver a resolução
>
> Encostar no lado **direito** é ter $x = 1$:
>
> $$
> \sen 2t = 1 \quad \Rightarrow \quad 2t = 90° \;\text{ ou }\; 450°
> $$
>
> Em um ciclo, $t$ vai de 0 a $360°$, e $2t$, de 0 a $720°$: cabem **2** vezes.
>
> Encostar **em cima** é ter $y = 1$:
>
> $$
> \sen 3t = 1 \quad \Rightarrow \quad 3t = 90°,\ 450°,\ 810°
> $$
>
> $3t$ vai até $1080°$: cabem **3** vezes.
>
> Os toques contam os ritmos: 2 e 3. Olhando o desenho, dá para descobrir a razão sem saber as fórmulas. É assim que se compara a afinação de dois sons no osciloscópio.

## Difícil

**11.** A área do floco de neve de Koch é infinita, como o comprimento?

> [!resposta] Ver a resolução
>
> Comece com um triângulo de área $A$ e veja o que cada passo acrescenta.
>
> **No 1º passo** nasce um triângulo em cada um dos 3 lados, com um terço do tamanho. A área de cada um é $\frac{1}{9}$ da original:
>
> $$
> 3 \cdot \frac{A}{9} = \frac{A}{3}
> $$
>
> **Nos passos seguintes**, há 4 vezes mais triângulos, cada um com $\frac{1}{9}$ da área do anterior. O acréscimo é multiplicado por $\frac{4}{9}$.
>
> É uma geométrica, com razão menor que 1. A soma dos acréscimos:
>
> $$
> \frac{A/3}{1 - \frac{4}{9}} = \frac{A}{3} \cdot \frac{9}{5} = \frac{3A}{5}
> $$
>
> $$
> A + \frac{3A}{5} = \frac{8}{5}A
> $$
>
> **Não** é infinita: é $\frac{8}{5}$ do triângulo inicial.
>
> O contorno é multiplicado por $\frac{4}{3}$, maior que 1, e cresce para sempre. Área finita, contorno infinito.

**12.** O número $c = i$ está no conjunto de Mandelbrot? Itere $z \to z^2 + c$, a partir de 0.

> [!resposta] Ver a resolução
>
> Comece em 0 e repita: eleve ao quadrado e some $i$. Lembre que $i^2 = -1$.
>
> $0^2 + i = i$.
>
> $i^2 + i = -1 + i$.
>
> $(-1 + i)^2 + i = 1 - 2i - 1 + i = -i$.
>
> $(-i)^2 + i = -1 + i$. Esse já apareceu.
>
> A partir daqui, ela fica alternando entre $-1 + i$ e $-i$, para sempre. Os tamanhos são $\sqrt{2} \approx 1,41$ e 1. Nunca passa de 2, e nunca foge.
>
> **Está** no conjunto de Mandelbrot.
>
> Compare com $c = 1$: $0, 1, 2, 5, 26, \ldots$ Foge, e não está.

**13.** Um DNA tem 3,4 nm por volta e raio 1 nm. Que ângulo a hélice faz com a horizontal?

> [!resposta] Ver a resolução
>
> Desenrole uma volta do DNA. É um triângulo retângulo.
>
> **A base** é a volta do cilindro de raio 1 nm: $2\pi \approx 6,28$ nm.
>
> **A altura** é a subida: $3,4$ nm.
>
> O ângulo com a horizontal tem tangente igual a subida sobre base:
>
> $$
> \tg\theta = \frac{3,4}{6,28} \approx 0,541
> $$
>
> $$
> \theta = \arctg 0,541 \approx 28,4°
> $$
>
> O ângulo é de cerca de **$28,4°$**.
>
> Confira: com $45°$, a subida seria igual à base. Como ela é pouco mais da metade, o ângulo é bem menor.

**14.** Medindo um litoral com régua de 100 km, dá 2.000 km. Com régua de 25 km, dá 2.800 km. Qual é a dimensão?

> [!resposta] Ver a resolução
>
> A dimensão compara quantos pedaços de régua cabem com o quanto a régua encolheu.
>
> **Com 100 km:** $\frac{2000}{100} = 20$ pedaços.
>
> **Com 25 km:** $\frac{2800}{25} = 112$ pedaços.
>
> A régua ficou 4 vezes menor, e os pedaços aumentaram $\frac{112}{20} = 5,6$ vezes:
>
> $$
> 4^D = 5,6 \quad \Rightarrow \quad D = \frac{\log 5,6}{\log 4} \approx 1,24
> $$
>
> Em uma linha reta, seriam 4 vezes mais pedaços, e $D = 1$. Aqui há mais, porque a régua menor entra nas enseadas que a grande pulou.
>
> Quanto menor a régua, **maior** o litoral. “O tamanho do litoral” não tem uma resposta única: depende da régua.

**15.** Por que o arco de pedra mais firme é uma catenária de cabeça para baixo?

> [!resposta] Ver a resolução
>
> **Na corrente pendurada**, cada elo só sabe ser **puxado**. Ela se ajeita até que, em todo ponto, a força esteja exatamente na direção da curva. Essa curva é a catenária.
>
> **De cabeça para baixo**, o peso passa a apontar para o outro lado em relação à curva. Todas as forças trocam de sinal: onde havia puxão, há **aperto**, na mesma direção, ao longo do arco.
>
> **E a pedra?** Ela aguenta muito aperto e quase nenhum puxão. Com as forças só apertando, sem entortar o arco para os lados, ele fica de pé mesmo sem cimento.
>
> Gaudí projetava assim: pendurava correntes com pesos, fotografava e virava a foto.

## Muito difícil

**16.** Mostre que, na catenária $y = a\cosh\frac{x}{a}$, a área embaixo dela é sempre $a$ vezes o comprimento.

> [!resposta] Ver a resolução
>
> **A área** de $0$ a $b$. A antiderivada de $\cosh\frac{x}{a}$ é $a\operatorname{senh}\frac{x}{a}$:
>
> $$
> \int_0^b a\cosh\frac{x}{a}\, dx = a^2\operatorname{senh}\frac{b}{a}
> $$
>
> **O comprimento.** A derivada de $y$ é $\operatorname{senh}\frac{x}{a}$:
>
> $$
> \sqrt{1 + \operatorname{senh}^2\frac{x}{a}} = \cosh\frac{x}{a}
> $$
>
> $$
> \int_0^b \cosh\frac{x}{a}\, dx = a\operatorname{senh}\frac{b}{a}
> $$
>
> **Divida** um pelo outro:
>
> $$
> \frac{a^2\operatorname{senh}(b/a)}{a\operatorname{senh}(b/a)} = a
> $$
>
> O $b$ sumiu. Em **qualquer** pedaço, a área é $a$ vezes o comprimento. Está mostrado.
>
> Por quê? Dentro das duas integrais está o mesmo $\cosh\frac{x}{a}$. A altura da curva é sempre $a$ vezes o fator de comprimento.

**17.** O conjunto de Cantor: tire o terço do meio de $[0, 1]$, depois o terço do meio de cada pedaço, sem parar. Quanto se tira? O que sobra? Qual é a dimensão?

> [!resposta] Ver a resolução
>
> **Quanto se tira.** No 1º passo, $\frac{1}{3}$. No 2º, dois pedaços de $\frac{1}{9}$. No 3º, quatro de $\frac{1}{27}$:
>
> $$
> \frac{1}{3} + \frac{2}{9} + \frac{4}{27} + \cdots
> $$
>
> Geométrica de razão $\frac{2}{3}$:
>
> $$
> \frac{1/3}{1 - 2/3} = \frac{1/3}{1/3} = 1
> $$
>
> Tira-se um comprimento **1**, que é o intervalo todo.
>
> **O que sobra.** Mesmo assim, há pontos que nunca são tirados. As pontas dos pedaços ficam sempre: $0$, $1$, $\frac{1}{3}$, $\frac{2}{3}$, $\frac{1}{9}$… E até alguns que não são pontas, como $\frac{1}{4}$. São **infinitos**, mas sem comprimento.
>
> **A dimensão.** São 2 cópias, com um terço do tamanho:
>
> $$
> 3^D = 2 \quad \Rightarrow \quad D = \frac{\ln 2}{\ln 3} \approx 0,631
> $$
>
> Mais que pontos soltos, que têm 0, e menos que uma linha, que tem 1.

**18.** Uma fita de 10 cm de largura é enrolada em um cano de raio 5 cm, sem sobrar buraco nem sobrepor. Que ângulo ela faz com o eixo do cano?

> [!resposta] Ver a resolução
>
> Desenrole o cano. Ele vira uma faixa de largura igual à volta:
>
> $$
> 2\pi \cdot 5 = 10\pi \approx 31,4 \text{ cm}
> $$
>
> A fita enrolada vira uma tira **inclinada** nessa faixa. Chame de $\alpha$ o ângulo dela com o eixo do cano.
>
> **Quanto da volta ela cobre?** Cortando a tira na direção da volta, o corte é inclinado, e mede mais que a largura dela:
>
> $$
> \frac{10}{\cos\alpha}
> $$
>
> **Sem buraco nem sobra:** ao dar uma volta, a fita encontra a si mesma. O corte tem de medir exatamente a volta:
>
> $$
> \frac{10}{\cos\alpha} = 31,4 \quad \Rightarrow \quad \cos\alpha = \frac{10}{31,4} \approx 0,318
> $$
>
> $$
> \alpha \approx 71,4°
> $$
>
> Confira um extremo. Uma fita de 31,4 cm de largura cobriria a volta toda sem inclinar: $\cos\alpha = 1$ e $\alpha = 0°$.

**19.** Uma aranha está na lateral de um copo cilíndrico, por fora, a 4 cm da borda. A mosca está **dentro**, a 4 cm da borda, do lado oposto. A volta do copo mede 12 cm. Qual é o menor caminho?

> [!resposta] Ver a resolução
>
> Desenrole o copo. A lateral vira um retângulo de 12 cm de largura.
>
> **Na horizontal.** O lado oposto fica a meia volta:
>
> $$
> \frac{12}{2} = 6 \text{ cm}
> $$
>
> **Na vertical.** A aranha está por fora, e a mosca, por dentro. Ela tem de subir até a borda e descer do outro lado. **Desdobre** também a parede de dentro para cima, como uma página que se vira na borda. A mosca, que estava 4 cm abaixo, fica 4 cm **acima** da borda:
>
> $$
> 4 + 4 = 8 \text{ cm}
> $$
>
> **O menor caminho** é a reta:
>
> $$
> \sqrt{6^2 + 8^2} = \sqrt{100} = 10 \text{ cm}
> $$
>
> Enrolando de volta, são dois pedaços de hélice, que se encontram na borda.
>
> Compare com o caminho de subir, dar meia volta e descer: $4 + 6 + 4 = 14$ cm.

**20.** No conjunto de Mandelbrot, mostre que, se algum $\lvert z_n \rvert > 2$ e $\lvert z_n \rvert \ge \lvert c \rvert$, a sequência foge para o infinito.

> [!resposta] Ver a resolução
>
> Chame de $R$ o tamanho de $z_n$. Sabe-se que $R > 2$ e $R \ge \lvert c \rvert$.
>
> **O próximo valor** é $z_n^2 + c$. O tamanho de $z_n^2$ é $R^2$. Somar $c$ pode diminuir esse tamanho, mas no máximo em $\lvert c \rvert$:
>
> $$
> \lvert z_{n+1} \rvert \ge R^2 - \lvert c \rvert
> $$
>
> Como $\lvert c \rvert \le R$:
>
> $$
> \lvert z_{n+1} \rvert \ge R^2 - R = R(R - 1)
> $$
>
> **Compare com $R$.** Como $R > 2$, o fator $R - 1$ é maior que 1. Então o tamanho **cresceu**.
>
> E continua valendo no passo seguinte: o novo tamanho também passa de 2 e de $\lvert c \rvert$. Agora o fator é maior ainda. A cada passo ela cresce pelo menos tanto quanto no anterior: **foge** para o infinito.
>
> Confira com $R = 3$ e $c = -3$: $9 - 3 = 6$, depois $36 - 3 = 33$.
>
> Por isso o desenho é feito testando só se o valor passou de 2.

## Errou algum? Volte aqui

- **1, 5, 6, 15 e 16:** [Catenária: a corrente pendurada](/conceitos/catenaria)
- **2, 9, 13, 18 e 19:** [Hélice](/conceitos/helice)
- **4 e 10:** [Curvas de Lissajous](/conceitos/curvas-de-lissajous)
- **3, 7, 8, 11, 12, 14, 17 e 20:** [Fractais: curvas sem fim](/conceitos/fractais)
