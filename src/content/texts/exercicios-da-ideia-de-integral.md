> [!analogia] A conta de água
>
> O hidrômetro mostra quanto passou no **total**. A torneira mostra a **vazão** de agora. Integrar é ir da vazão para o total: somar tudo o que passou, pedacinho por pedacinho. No gráfico da vazão, o total é a área embaixo da curva.

```figura
titulo: Mais fatias, menos erro
plano: -0.3 4.4 -0.4 4.6
altura: 240
controle: n 2 24 4 2
leitura: {n} retângulos somam {soma(4/n*((k-0.5)*4/n)^2/4,1,n)}. O exato é 5,33
retangulos verde: x^2/4 0 4 n 0.5
curva ambar: x^2/4
```

## Um exercício feito do começo ao fim

Uma integral definida tem dois tempos: **achar** a antiderivada e **subtrair** os valores nas pontas. Depois, dá para conferir o número com retângulos.

Calcule $\displaystyle\int_1^3 (x^2 + 2x)\, dx$.

```conta
Achar e subtrair
x^2 \to \frac{x^3}{3} \qquad 2x \to x^2 | antiderivada: o expoente sobe 1, e divide-se pelo novo expoente
F(x) = \frac{x^3}{3} + x^2 | junte as duas; derivando, volta a $x^2 + 2x$
F(3) = \frac{27}{3} + 9 = 18 | valor na ponta de cima
F(1) = \frac{1}{3} + 1 = \frac{4}{3} | valor na ponta de baixo
\int_1^3 (x^2 + 2x)\, dx = F(3) - F(1) | o teorema fundamental: a de cima menos a de baixo
= 18 - \frac{4}{3} = \frac{54 - 4}{3} = \frac{50}{3} | $18 = \frac{54}{3}$; dá aproximadamente $16,67$
```

Agora confira por fora, com 4 retângulos de largura $0,5$ e altura medida no meio de cada um. Os meios são $1,25$, $1,75$, $2,25$ e $2,75$, com alturas $4,0625$, $6,5625$, $9,5625$ e $13,0625$. A soma é $33,25$, e vezes a largura dá $33,25 \cdot 0,5 = 16,625$. É quase o $16,67$ da conta exata.

## Fácil

**1.** $\displaystyle\int (6x^2 - 4x + 5)\, dx$

> [!resposta] Ver a resolução
>
> Integrar sem limites é procurar uma função cuja derivada seja a de dentro. Para potências: o expoente **sobe 1**, e divide-se pelo expoente novo. Faça termo a termo.
>
> $6x^2$: o expoente vira 3, e $\frac{6}{3} = 2$. Dá $2x^3$.
>
> $-4x$: o expoente vira 2, e $\frac{-4}{2} = -2$. Dá $-2x^2$.
>
> $5$: é $5x^0$. Dá $5x$.
>
> $$
> 2x^3 - 2x^2 + 5x + C
> $$
>
> O $C$ é um número qualquer, porque a derivada de um número é zero, e não dá para saber qual era.
>
> Confira derivando: $6x^2 - 4x + 5 + 0$. Voltou ao começo.

**2.** $\displaystyle\int_1^3 2x\, dx$

> [!resposta] Ver a resolução
>
> **Antiderivada.** Que função tem derivada $2x$? É $x^2$.
>
> **Pontas.** O valor em cima menos o valor embaixo:
>
> $$
> \big[x^2\big]_1^3 = 3^2 - 1^2 = 9 - 1 = 8
> $$
>
> A integral vale **8**.
>
> Confira com geometria. Embaixo da reta $y = 2x$, de 1 a 3, há um trapézio. As alturas nas pontas são 2 e 6, e a largura é 2: $\frac{2 + 6}{2} \cdot 2 = 8$.

**3.** Calcule $\displaystyle\int_0^6 (6 - x)\, dx$ só com geometria.

> [!resposta] Ver a resolução
>
> A integral é a área entre a reta $y = 6 - x$ e o eixo. Veja as pontas: em $x = 0$ a altura é 6, e em $x = 6$ a altura é 0.
>
> É um triângulo com ângulo reto, base 6 e altura 6:
>
> $$
> \frac{\text{base} \cdot \text{altura}}{2} = \frac{6 \cdot 6}{2} = 18
> $$
>
> Confira pelo caminho da antiderivada:
>
> $$
> \left[6x - \frac{x^2}{2}\right]_0^6 = 36 - 18 = 18
> $$
>
> Bateu.

**4.** $\displaystyle\int_0^5 f = 12$ e $\displaystyle\int_0^2 f = 4$. Quanto é $\displaystyle\int_2^5 f$?

> [!resposta] Ver a resolução
>
> Áreas de trechos vizinhos se somam. O trecho de 0 a 5 é o de 0 a 2 mais o de 2 a 5:
>
> $$
> \int_0^5 f = \int_0^2 f + \int_2^5 f
> $$
>
> Troque o que se conhece:
>
> $$
> 12 = 4 + \int_2^5 f
> $$
>
> Tire 4 dos dois lados:
>
> $$
> \int_2^5 f = 12 - 4 = 8
> $$
>
> Não foi preciso saber quem é $f$.

**5.** $\displaystyle\int_{-3}^{3} (x^5 - 2x)\, dx$

> [!resposta] Ver a resolução
>
> Veja o que acontece ao trocar $x$ por $-x$. Expoentes ímpares trocam o sinal:
>
> $$
> (-x)^5 - 2(-x) = -x^5 + 2x = -(x^5 - 2x)
> $$
>
> A função é **ímpar**: do lado esquerdo ela é a cópia do lado direito, virada de cabeça para baixo.
>
> O intervalo vai de $-3$ a $3$, com o mesmo tanto para cada lado. A área de um lado conta como positiva, e a do outro, igual, como negativa. Elas se cancelam: **0**.
>
> Confira pela antiderivada, $\frac{x^6}{6} - x^2$. Os expoentes são pares, então ela vale o mesmo em $3$ e em $-3$, e a subtração dá zero.

## Médio

**6.** $f'(x) = 3x^2 - 4$ e $f(2) = 1$. Ache $f$.

> [!resposta] Ver a resolução
>
> $f$ é a antiderivada de $f'$. Integre termo a termo:
>
> $3x^2$ vira $\frac{3x^3}{3} = x^3$, e $-4$ vira $-4x$.
>
> $$
> f(x) = x^3 - 4x + C
> $$
>
> Há um $C$ desconhecido, e é para achá-lo que serve a outra informação, $f(2) = 1$. Troque $x$ por 2:
>
> $$
> 2^3 - 4 \cdot 2 + C = 1
> $$
>
> $$
> 8 - 8 + C = 1 \quad \Rightarrow \quad C = 1
> $$
>
> Resposta: **$f(x) = x^3 - 4x + 1$**.
>
> Confira as duas exigências: a derivada é $3x^2 - 4$, e $f(2) = 8 - 8 + 1 = 1$.

**7.** Aproxime $\displaystyle\int_0^4 x^2\, dx$ com 4 retângulos, pela direita. Compare com o exato.

> [!resposta] Ver a resolução
>
> De 0 a 4, com 4 retângulos, cada um tem largura $\frac{4 - 0}{4} = 1$.
>
> “Pela direita” quer dizer que a altura de cada um é medida na ponta direita: $x = 1, 2, 3, 4$. As alturas:
>
> $$
> 1^2, \; 2^2, \; 3^2, \; 4^2 \;=\; 1, 4, 9, 16
> $$
>
> Some as áreas, altura vezes largura:
>
> $$
> 1 \cdot 1 + 4 \cdot 1 + 9 \cdot 1 + 16 \cdot 1 = 30
> $$
>
> Agora o **exato**:
>
> $$
> \left[\frac{x^3}{3}\right]_0^4 = \frac{64}{3} - 0 \approx 21,3
> $$
>
> A aproximação deu mais. A função sobe, então a ponta direita é sempre a mais alta, e cada retângulo passa da curva. Pela esquerda daria $0 + 1 + 4 + 9 = 14$, a menos. O exato está entre os dois.

**8.** $\displaystyle\int_1^e \frac{3}{x}\, dx$

> [!resposta] Ver a resolução
>
> A regra da potência não serve para $\frac{1}{x}$: o expoente $-1$ viraria 0, e não se divide por zero. Para ele há uma antiderivada própria, $\ln x$. O 3 fica:
>
> $$
> \int \frac{3}{x}\, dx = 3\ln x + C
> $$
>
> Agora as pontas:
>
> $$
> \big[3\ln x\big]_1^e = 3\ln e - 3\ln 1
> $$
>
> $\ln e = 1$, porque $e^1 = e$. E $\ln 1 = 0$, porque $e^0 = 1$.
>
> $$
> 3 \cdot 1 - 3 \cdot 0 = 3
> $$
>
> A integral vale **3**.
>
> Confira pela ordem de grandeza: a altura cai de 3 até $1,1$, em uma largura de $1,72$. Uma altura de uns $1,75$ no meio daria perto de 3.

**9.** Qual é o valor médio de $f(x) = 3x^2$ em $[0, 4]$?

> [!resposta] Ver a resolução
>
> O valor médio é a altura de um retângulo com a mesma base e a mesma área da curva. Então é a área dividida pelo tamanho do intervalo:
>
> $$
> \frac{1}{4 - 0}\int_0^4 3x^2\, dx
> $$
>
> A antiderivada de $3x^2$ é $x^3$:
>
> $$
> \big[x^3\big]_0^4 = 64 - 0 = 64
> $$
>
> Divida por 4:
>
> $$
> \frac{64}{4} = 16
> $$
>
> A média é **16**.
>
> Confira: a função vai de $0$ a $48$. A média fica abaixo do meio, que é 24, porque a curva passa muito tempo baixa e só dispara no fim.

**10.** $\dfrac{d}{dx}\displaystyle\int_0^x \sqrt{1 + t^4}\, dt$

> [!resposta] Ver a resolução
>
> A integral de 0 até $x$ é a área acumulada até $x$. Derivar pergunta: com que rapidez essa área cresce quando $x$ anda?
>
> Ao andar um pouquinho, entra uma fatia fina com a altura da função **naquele** $x$. Então a rapidez é a própria altura:
>
> $$
> \frac{d}{dx}\int_0^x f(t)\, dt = f(x)
> $$
>
> Troque o $t$ por $x$:
>
> $$
> \sqrt{1 + x^4}
> $$
>
> É a primeira parte do teorema fundamental. Essa função nem tem antiderivada escrita com as funções comuns, e não fez falta.
>
> Confira em $x = 1$: a área de 1 a $1,01$ é aproximadamente $0,0142$, e dividida por $0,01$ dá $1,42$. Perto de $\sqrt{2} \approx 1,414$.

## Difícil

**11.** Qual é a **área total** entre $y = x^2 - 1$ e o eixo, de 0 a 2?

> [!resposta] Ver a resolução
>
> A integral conta como **negativo** o que está abaixo do eixo. Para a área total, separe os trechos. Onde a curva cruza o eixo?
>
> $$
> x^2 - 1 = 0 \quad \Rightarrow \quad x = 1
> $$
>
> De 0 a 1 ela está abaixo ($x = 0$ dá $-1$), e de 1 a 2, acima ($x = 2$ dá $3$). A antiderivada é $\frac{x^3}{3} - x$.
>
> **De 0 a 1:**
>
> $$
> \left(\frac{1}{3} - 1\right) - 0 = -\frac{2}{3}
> $$
>
> **De 1 a 2:**
>
> $$
> \left(\frac{8}{3} - 2\right) - \left(\frac{1}{3} - 1\right) = \frac{2}{3} + \frac{2}{3} = \frac{4}{3}
> $$
>
> Área não é negativa. Troque o sinal do primeiro e some:
>
> $$
> \frac{2}{3} + \frac{4}{3} = \frac{6}{3} = 2
> $$
>
> A área total é **2**. A integral direta de 0 a 2 daria $-\frac{2}{3} + \frac{4}{3} = \frac{2}{3}$, porque um pedaço come o outro.

**12.** Escreva como integral e calcule: $\displaystyle\lim_{n \to \infty} \sum_{k=1}^{n} \left(\frac{k}{n}\right)^4 \cdot \frac{1}{n}$

> [!resposta] Ver a resolução
>
> Uma soma de Riemann é altura vezes largura, somada em muitos retângulos. Encaixe os papéis:
>
> $\frac{1}{n}$ é a **largura**. Com $n$ retângulos dessa largura, o total é $n \cdot \frac{1}{n} = 1$.
>
> $\frac{k}{n}$ é o **ponto**. Com $k = 1$ ele é $\frac{1}{n}$, quase 0, e com $k = n$ ele é 1. O intervalo é $[0, 1]$.
>
> $\left(\frac{k}{n}\right)^4$ é a **altura** nesse ponto. A função é $x^4$.
>
> Com infinitos retângulos, a soma vira a integral:
>
> $$
> \int_0^1 x^4\, dx = \left[\frac{x^5}{5}\right]_0^1 = \frac{1}{5} - 0 = \frac{1}{5}
> $$
>
> O limite é **$\frac{1}{5}$**.
>
> Confira com $n = 10$: a soma dá $0,2533$. Com $n = 100$, $0,2050$. Está descendo para $0,2$.

**13.** $\dfrac{d}{dx}\displaystyle\int_x^{x^2} e^{t^2}\, dt$

> [!resposta] Ver a resolução
>
> Chame de $F$ uma antiderivada de $e^{t^2}$. Não é preciso saber qual é, só que $F'(t) = e^{t^2}$. A integral é:
>
> $$
> F(x^2) - F(x)
> $$
>
> Derive cada pedaço em $x$.
>
> **O de cima** é uma cadeia: a casca é $F$ e o miolo é $x^2$.
>
> $$
> F'(x^2) \cdot 2x = e^{(x^2)^2} \cdot 2x = 2x\,e^{x^4}
> $$
>
> **O de baixo** tem miolo $x$, com derivada 1:
>
> $$
> F'(x) = e^{x^2}
> $$
>
> Junte com o sinal de menos:
>
> $$
> 2x\,e^{x^4} - e^{x^2}
> $$
>
> Confira em $x = 1$: dá $2e - e = e \approx 2,72$. É positivo, e faz sentido: a ponta de cima corre o dobro da de baixo, e a área cresce.

**14.** $\displaystyle\int_0^3 \lvert x - 2 \rvert\, dx$

> [!resposta] Ver a resolução
>
> O módulo muda onde o de dentro é zero: $x - 2 = 0$, em $x = 2$. Quebre a integral ali.
>
> **De 0 a 2**, $x - 2$ é negativo, e o módulo troca o sinal: $2 - x$. É um triângulo de base 2 e altura 2:
>
> $$
> \frac{2 \cdot 2}{2} = 2
> $$
>
> **De 2 a 3**, é positivo: $x - 2$. Outro triângulo, de base 1 e altura 1:
>
> $$
> \frac{1 \cdot 1}{2} = 0,5
> $$
>
> Some:
>
> $$
> 2 + 0,5 = 2,5
> $$
>
> Confira pelas antiderivadas: $\left[2x - \frac{x^2}{2}\right]_0^2 = 4 - 2 = 2$ e $\left[\frac{x^2}{2} - 2x\right]_2^3 = -1,5 + 2 = 0,5$.

**15.** Sem calcular, mostre que $\displaystyle\int_0^1 e^{-x^2}\, dx$ fica entre $0,36$ e $1$.

> [!resposta] Ver a resolução
>
> Essa função não tem antiderivada escrita com as funções comuns. Mas dá para prender a área entre dois retângulos.
>
> Quando $x$ vai de 0 a 1, $x^2$ cresce, então $-x^2$ diminui, e $e^{-x^2}$ **desce**. Os extremos ficam nas pontas:
>
> $$
> e^{0} = 1 \qquad e^{-1} \approx 0,368
> $$
>
> Então, em todo o intervalo:
>
> $$
> 0,368 \le e^{-x^2} \le 1
> $$
>
> A base mede 1. O retângulo de altura $0,368$ cabe **embaixo** da curva, e o de altura 1 **cobre** a curva:
>
> $$
> 0,368 \cdot 1 \le \int_0^1 e^{-x^2}\, dx \le 1 \cdot 1
> $$
>
> Como $0,36$ é menor que $0,368$, a área está entre $0,36$ e $1$.
>
> O valor, calculado por computador, é $0,747$. Está mesmo no meio.

## Muito difícil

**16.** Mostre que $\displaystyle\int_0^{\pi/2} \frac{\operatorname{sen} x}{\operatorname{sen} x + \cos x}\, dx = \frac{\pi}{4}$ sem achar antiderivada.

> [!resposta] Ver a resolução
>
> Chame a integral de $I$. A ideia é escrevê-la de outro jeito e somar os dois.
>
> Troque $x$ por $\frac{\pi}{2} - x$. Isso só percorre o intervalo de trás para a frente, e a área é a mesma. Mas o seno e o cosseno trocam de lugar: $\sen\left(\frac{\pi}{2} - x\right) = \cos x$ e $\cos\left(\frac{\pi}{2} - x\right) = \sen x$.
>
> $$
> I = \int_0^{\pi/2} \frac{\cos x}{\cos x + \sen x}\, dx
> $$
>
> Some com a original. O de baixo é o mesmo:
>
> $$
> 2I = \int_0^{\pi/2} \frac{\sen x + \cos x}{\sen x + \cos x}\, dx
> $$
>
> A fração vale 1 em todo lugar. A integral de 1 é o tamanho do intervalo:
>
> $$
> 2I = \int_0^{\pi/2} 1\, dx = \frac{\pi}{2}
> $$
>
> Divida por 2:
>
> $$
> I = \frac{\pi}{4}
> $$
>
> Confira pelo desenho: a função vai de 0 a 1 e vale $\frac{1}{2}$ no meio. Altura média $\frac{1}{2}$ vezes largura $\frac{\pi}{2}$ dá $\frac{\pi}{4}$.

**17.** $\displaystyle\lim_{x \to 0} \frac{1}{x^3}\int_0^x \operatorname{sen}(t^2)\, dt$

> [!resposta] Ver a resolução
>
> Com $x$ indo a 0, a integral vai de 0 até 0: vale 0. E $x^3$ também vai a 0. É $\frac{0}{0}$, e L'Hôpital pode.
>
> Escreva como fração e derive em cima e embaixo. Em cima, pelo teorema fundamental, a derivada da integral é a função com $x$ no lugar de $t$:
>
> $$
> \frac{\int_0^x \sen(t^2)\, dt}{x^3} \;\to\; \frac{\sen(x^2)}{3x^2}
> $$
>
> Separe o $\frac{1}{3}$:
>
> $$
> \frac{1}{3} \cdot \frac{\sen(x^2)}{x^2}
> $$
>
> É o limite pronto $\frac{\sen u}{u} \to 1$, com $u = x^2$.
>
> $$
> \frac{1}{3} \cdot 1 = \frac{1}{3}
> $$
>
> O limite é **$\frac{1}{3}$**.
>
> Confira por estimativa: perto de 0, $\sen(t^2) \approx t^2$, e $\int_0^x t^2\, dt = \frac{x^3}{3}$. Dividido por $x^3$, dá $\frac{1}{3}$.

**18.** Ache $f$ contínua com $\displaystyle\int_0^x f(t)\, dt = x^2 + \int_0^1 f(t)\, dt \cdot x$.

> [!resposta] Ver a resolução
>
> Repare: $\int_0^1 f(t)\, dt$ não tem $x$. É um **número** fixo. Chame de $k$:
>
> $$
> \int_0^x f(t)\, dt = x^2 + kx
> $$
>
> Para achar $f$, derive os dois lados. À esquerda, o teorema fundamental devolve $f(x)$:
>
> $$
> f(x) = 2x + k
> $$
>
> Falta o $k$. Ele é a integral até 1, então ponha $x = 1$ na equação:
>
> $$
> \int_0^1 f(t)\, dt = 1^2 + k \cdot 1
> $$
>
> O lado esquerdo é o próprio $k$:
>
> $$
> k = 1 + k \quad \Rightarrow \quad 0 = 1
> $$
>
> **Impossível.** Nenhum número serve. Não existe essa função.
>
> A derivada mostrou que forma $f$ teria, mas não garantiu que ela existisse. Por isso é preciso voltar à equação do começo e conferir.

**19.** $\displaystyle\lim_{n \to \infty} \left(\frac{1}{n + 1} + \frac{1}{n + 2} + \cdots + \frac{1}{2n}\right)$

> [!resposta] Ver a resolução
>
> Cada termo é $\frac{1}{n + k}$, com $k$ de 1 a $n$. Procure uma soma de Riemann: falta aparecer a largura $\frac{1}{n}$. Divida em cima e embaixo por $n$:
>
> $$
> \frac{1}{n + k} = \frac{1}{n} \cdot \frac{1}{1 + \frac{k}{n}}
> $$
>
> A soma toda fica:
>
> $$
> \sum_{k=1}^{n} \frac{1}{1 + \frac{k}{n}} \cdot \frac{1}{n}
> $$
>
> A largura é $\frac{1}{n}$, o ponto é $\frac{k}{n}$, indo de 0 a 1, e a altura é $\frac{1}{1 + x}$. Com $n$ sem parar, vira:
>
> $$
> \int_0^1 \frac{1}{1 + x}\, dx = \big[\ln(1 + x)\big]_0^1
> $$
>
> $$
> = \ln 2 - \ln 1 = \ln 2 \approx 0,693
> $$
>
> Confira com $n = 2$: $\frac{1}{3} + \frac{1}{4} \approx 0,583$. Com $n = 10$: $0,669$. Está subindo para $0,693$.

**20.** $\displaystyle\int_0^{10} \lfloor x \rfloor\, dx$ e $\displaystyle\int_0^{10} (x - \lfloor x \rfloor)\, dx$

> [!resposta] Ver a resolução
>
> $\lfloor x \rfloor$ é o **piso**: o inteiro logo abaixo. De 0 a 1 ele vale 0, de 1 a 2 vale 1, e assim até o trecho de 9 a 10, em que vale 9. O gráfico é uma escada com degraus de largura 1.
>
> **A primeira integral** é a soma das áreas dos degraus, altura vezes 1:
>
> $$
> 0 + 1 + 2 + \cdots + 9 = \frac{9 \cdot 10}{2} = 45
> $$
>
> **A segunda** se separa em duas:
>
> $$
> \int_0^{10} x\, dx - \int_0^{10} \lfloor x \rfloor\, dx
> $$
>
> A de $x$ é um triângulo de base 10 e altura 10: $\frac{10 \cdot 10}{2} = 50$.
>
> $$
> 50 - 45 = 5
> $$
>
> Respostas: **45** e **5**.
>
> Confira a segunda pelo desenho. $x - \lfloor x \rfloor$ sobe de 0 a 1 e volta a 0, dez vezes. São 10 triângulos de área $\frac{1}{2}$: $10 \cdot \frac{1}{2} = 5$.

## Errou algum? Volte aqui

- **1 e 6:** [Antiderivadas: a derivada ao contrário](/conceitos/antiderivadas)
- **3 e 14:** [O que é a integral](/conceitos/o-que-e-a-integral)
- **11 e 20:** [Integral definida](/conceitos/integral-definida)
- **7, 12 e 19:** [Somas de Riemann](/conceitos/somas-de-riemann)
- **4, 5, 15 e 16:** [Propriedades das integrais](/conceitos/propriedades-das-integrais)
- **2, 8, 10, 13, 17 e 18:** [Teorema fundamental do cálculo](/conceitos/teorema-fundamental-do-calculo)
- **9:** [Teorema do valor médio para integrais](/conceitos/teorema-do-valor-medio-para-integrais)
