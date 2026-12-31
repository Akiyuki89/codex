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

## Fácil

**1.** Qual é a altura do ponto mais baixo de $y = 5\cosh\frac{x}{5}$?

> [!resposta] Ver a resolução
>
> $\cosh 0 = 1$: altura **5**.

**2.** Uma hélice tem raio 3 e sobe 8 por volta. Qual é o caminho em uma volta?

> [!resposta] Ver a resolução
>
> Desenrole: catetos $6\pi$ e 8.
>
> $\sqrt{36\pi^2 + 64} \approx 20,5$

**3.** Na curva de Koch, cada lado vira 4 pedaços de $\frac{1}{3}$. Por quanto o comprimento é multiplicado?

> [!resposta] Ver a resolução
>
> $\frac{4}{3}$ a cada passo.

**4.** Que figura é $x = \cos t$, $y = \operatorname{sen} t$, no jogo de Lissajous?

> [!resposta] Ver a resolução
>
> Mesmo ritmo, com um quarto de volta de atraso: um **círculo**.

**5.** Um cabo de ponte pênsil, com o peso da pista bem distribuído, é catenária ou parábola?

> [!resposta] Ver a resolução
>
> **Parábola.** Catenária é quando pesa só o próprio fio.

## Médio

**6.** Qual é o comprimento de $y = \cosh x$, de $0$ a $2$?

> [!resposta] Ver a resolução
>
> $\sqrt{1 + \operatorname{senh}^2 x} = \cosh x$.
>
> $\int_0^2 \cosh x\, dx = \operatorname{senh} 2 \approx 3,63$

**7.** Começando com um lado de 1 m, em que passo a curva de Koch passa de 10 m?

> [!resposta] Ver a resolução
>
> $\left(\frac{4}{3}\right)^n > 10$: $n > \frac{\ln 10}{\ln(4/3)} \approx 8,004$.
>
> No **9º** passo. (No 8º, falta 1 cm!)

**8.** Qual é a dimensão de uma figura com 3 cópias de si mesma, cada uma com metade do tamanho?

> [!resposta] Ver a resolução
>
> $D = \frac{\log 3}{\log 2} \approx 1,585$: mais que uma linha, menos que uma área.
>
> É o triângulo de Sierpinski.

**9.** Uma escada caracol tem raio 1 m e sobe 3 m em uma volta e meia. Quanto mede o corrimão?

> [!resposta] Ver a resolução
>
> Desenrole: $1,5 \cdot 2\pi = 3\pi$ na horizontal e 3 na vertical.
>
> $\sqrt{9\pi^2 + 9} \approx 9,89$ m

**10.** Em $x = \operatorname{sen} 2t$, $y = \operatorname{sen} 3t$, quantas vezes a curva encosta no lado direito do quadrado? E no de cima?

> [!resposta] Ver a resolução
>
> $\operatorname{sen} 2t = 1$: **2** vezes por ciclo. $\operatorname{sen} 3t = 1$: **3** vezes.
>
> Contando os toques, você descobre a razão dos ritmos. É assim que se afina com osciloscópio.

## Difícil

**11.** A área do floco de neve de Koch é infinita, como o comprimento?

> [!resposta] Ver a resolução
>
> Começa com área $A$. Cada passo acrescenta $\frac{A}{3}\left(\frac{4}{9}\right)^{n-1}$.
>
> Geométrica: $A + \frac{A/3}{1 - 4/9} = \frac{8}{5}A$.
>
> Área **finita**, com contorno infinito.

**12.** O número $c = i$ está no conjunto de Mandelbrot? Itere $z \to z^2 + c$, a partir de 0.

> [!resposta] Ver a resolução
>
> $0 \to i \to -1 + i \to -i \to -1 + i \to \cdots$
>
> Fica dando volta e nunca foge: **está**.

**13.** Um DNA tem 3,4 nm por volta e raio 1 nm. Que ângulo a hélice faz com a horizontal?

> [!resposta] Ver a resolução
>
> $\tg\theta = \frac{3,4}{2\pi} \approx 0,541$
>
> $\theta \approx 28,4°$

**14.** Medindo um litoral com régua de 100 km, dá 2.000 km. Com régua de 25 km, dá 2.800 km. Qual é a dimensão?

> [!resposta] Ver a resolução
>
> Pedaços: $20$ e $112$. A régua ficou 4 vezes menor.
>
> $D = \frac{\log(112/20)}{\log 4} \approx 1,24$
>
> Quanto menor a régua, maior o litoral. “O tamanho do litoral” não tem resposta única.

**15.** Por que o arco de pedra mais firme é uma catenária de cabeça para baixo?

> [!resposta] Ver a resolução
>
> Na corrente, cada elo só é **puxado**, na direção da curva.
>
> De cabeça para baixo, as forças trocam de sinal: cada pedra só é **apertada**, na direção do arco.
>
> Pedra aguenta aperto e não aguenta puxão. Gaudí projetava assim, com correntes penduradas.

## Muito difícil

**16.** Mostre que, na catenária $y = a\cosh\frac{x}{a}$, a área embaixo dela é sempre $a$ vezes o comprimento.

> [!resposta] Ver a resolução
>
> Área de $0$ a $b$: $a^2\operatorname{senh}\frac{b}{a}$.
>
> $ds = \sqrt{1 + \operatorname{senh}^2\frac{x}{a}}\, dx = \cosh\frac{x}{a}\, dx$, então o comprimento é $a\operatorname{senh}\frac{b}{a}$.
>
> A razão é $a$, em **qualquer** pedaço.

**17.** O conjunto de Cantor: tire o terço do meio de $[0, 1]$, depois o terço do meio de cada pedaço, sem parar. Quanto se tira? O que sobra? Qual é a dimensão?

> [!resposta] Ver a resolução
>
> Tira $\frac{1}{3} + \frac{2}{9} + \frac{4}{27} + \cdots = \frac{1/3}{1 - 2/3} = 1$. Tudo!
>
> Mesmo assim, sobram infinitos pontos, como $0$, $\frac{1}{3}$ e até $\frac{1}{4}$.
>
> São 2 cópias com $\frac{1}{3}$ do tamanho: dimensão $\frac{\ln 2}{\ln 3} \approx 0,631$. Mais que pontos, menos que uma linha.

**18.** Uma fita de 10 cm de largura é enrolada em um cano de raio 5 cm, sem sobrar buraco nem sobrepor. Que ângulo ela faz com o eixo do cano?

> [!resposta] Ver a resolução
>
> Desenrole o cano: vira uma faixa de largura $2\pi \cdot 5 \approx 31,4$ cm.
>
> Com ângulo $\alpha$ com o eixo, a fita cobre $\frac{10}{\cos\alpha}$ da volta. Para fechar, $\frac{10}{\cos\alpha} = 31,4$.
>
> $\cos\alpha \approx 0,318$: $\alpha \approx 71,4°$.

**19.** Uma aranha está na lateral de um copo cilíndrico, por fora, a 4 cm da borda. A mosca está **dentro**, a 4 cm da borda, do lado oposto. A volta do copo mede 12 cm. Qual é o menor caminho?

> [!resposta] Ver a resolução
>
> Desenrole: a mosca fica a 6 cm na horizontal, na mesma altura.
>
> Para passar da borda, reflita a mosca para cima dela: 8 cm na vertical.
>
> $\sqrt{36 + 64} = 10$ cm, em dois pedaços de hélice.

**20.** No conjunto de Mandelbrot, mostre que, se algum $\lvert z_n \rvert > 2$ e $\lvert z_n \rvert \ge \lvert c \rvert$, a sequência foge para o infinito.

> [!resposta] Ver a resolução
>
> $\lvert z_{n+1} \rvert \ge \lvert z_n \rvert^2 - \lvert c \rvert \ge \lvert z_n \rvert^2 - \lvert z_n \rvert = \lvert z_n \rvert(\lvert z_n \rvert - 1)$.
>
> Como $\lvert z_n \rvert - 1 > 1$, ela cresce, e cada vez mais depressa.
>
> Por isso o desenho é feito testando só se passou de 2.

## Errou algum? Volte aqui

- **1, 5, 6, 15 e 16:** [Catenária: a corrente pendurada](/conceitos/catenaria)
- **2, 9, 13, 18 e 19:** [Hélice](/conceitos/helice)
- **4 e 10:** [Curvas de Lissajous](/conceitos/curvas-de-lissajous)
- **3, 7, 8, 11, 12, 14, 17 e 20:** [Fractais: curvas sem fim](/conceitos/fractais)
