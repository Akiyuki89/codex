> [!analogia] O radar de velocidade média
>
> Você passou pelo radar A às 14 h e pelo B, a 60 km, às 14h30. Média: 120 km/h. Mesmo sem ninguém ver, em **algum instante** o velocímetro marcou exatamente 120. É o teorema do valor médio, e é assim que a multa por média funciona.

```figura
titulo: Em algum ponto, a tangente é paralela à reta
plano: -0.4 4.4 -0.8 4.8
altura: 240
curva neutro: x^2/4
segmento ambar: 0 0 4 4
curva verde: x-1
ponto verde: 2 1 | c @ 2.3 0.55
ponto ambar: 0 0
ponto ambar: 4 4
```

## Um exercício feito do começo ao fim

Um teorema só vale quando as **condições** dele valem. Por isso a resolução começa conferindo, e só depois faz a conta.

Ache o ponto $c$ do teorema do valor médio para $f(x) = \sqrt{x}$ em $[1, 9]$.

```conta
Achar o $c$ do valor médio
f'(x) = \frac{1}{2\sqrt{x}} | **condições**: $\sqrt{x}$ é contínua em $[1, 9]$ e tem derivada por dentro
\frac{f(9) - f(1)}{9 - 1} = \frac{3 - 1}{8} = \frac{1}{4} | a inclinação **média**: a da reta que liga as duas pontas
\frac{1}{2\sqrt{c}} = \frac{1}{4} | o teorema diz que em algum $c$ a inclinação é igual à média
2\sqrt{c} = 4 | frações iguais com 1 em cima: os de baixo são iguais
\sqrt{c} = 2 | divida por 2
c = 4 | eleve ao quadrado; 4 está entre 1 e 9, então serve
```

Confira: em $x = 4$ a inclinação é $\frac{1}{2 \cdot 2} = \frac{1}{4}$, a mesma da média. No desenho, a tangente em 4 é paralela à reta que liga $(1, 1)$ a $(9, 3)$.

## Fácil

**1.** Ache os pontos críticos de $f(x) = x^2 - 10x + 3$.

> [!resposta] Ver a resolução
>
> Ponto crítico é onde a derivada vale zero ou não existe. Derive:
>
> $$
> f'(x) = 2x - 10
> $$
>
> É um polinômio, existe em todo lugar. Então só resta procurar onde é zero:
>
> $$
> 2x - 10 = 0 \quad \Rightarrow \quad 2x = 10 \quad \Rightarrow \quad x = 5
> $$
>
> Há um só: **$x = 5$**.
>
> Confira com os vizinhos: $f(5) = -22$, $f(4) = -21$ e $f(6) = -21$. Ali é o fundo da parábola.

**2.** $f'(3) = 0$. Então $f$ tem um topo ou um fundo em $x = 3$?

> [!resposta] Ver a resolução
>
> **Nem sempre.** Derivada zero quer dizer que a curva está plana ali. Topos e fundos são planos, mas há outros lugares planos.
>
> Veja $f(x) = (x - 3)^3$. A derivada é:
>
> $$
> f'(x) = 3(x - 3)^2
> $$
>
> Em $x = 3$ ela vale zero. Agora olhe os vizinhos: $f(2) = -1$, $f(3) = 0$ e $f(4) = 1$.
>
> A curva vinha subindo, parou por um instante e continuou subindo. Não é topo nem fundo.
>
> O teorema de Fermat vale só em um sentido: **se** há topo ou fundo por dentro e a derivada existe, **então** ela é zero. A volta não é garantida.

**3.** Rolle vale para $f(x) = x^2 - 4x$ em $[0, 4]$? Ache o $c$.

> [!resposta] Ver a resolução
>
> Rolle tem três condições. Confira uma a uma.
>
> **Contínua em $[0, 4]$:** é polinômio, sim.
>
> **Derivável por dentro:** é polinômio, sim.
>
> **Mesma altura nas pontas:**
>
> $$
> f(0) = 0 - 0 = 0 \qquad f(4) = 16 - 16 = 0
> $$
>
> Sim. Então o teorema vale: em algum ponto entre 0 e 4 a tangente é deitada. Ache-o:
>
> $$
> f'(c) = 2c - 4 = 0 \quad \Rightarrow \quad c = 2
> $$
>
> Confira: 2 está mesmo dentro do intervalo. É o fundo da parábola, com $f(2) = -4$.

**4.** Um corredor fez 10 km em 50 minutos. Em algum instante a velocidade dele foi exatamente 12 km/h?

> [!resposta] Ver a resolução
>
> Passe o tempo para horas, porque a velocidade está em km/h: 50 minutos são $\frac{50}{60} = \frac{5}{6}$ de hora.
>
> A velocidade média:
>
> $$
> \frac{10}{\frac{5}{6}} = 10 \cdot \frac{6}{5} = 12 \text{ km/h}
> $$
>
> A posição do corredor muda sem saltos, e ele tem velocidade em cada instante. Então o teorema do valor médio vale: em algum momento, a velocidade do instante foi igual à média.
>
> Resposta: **sim**, 12 km/h exatos em algum momento.
>
> Faz sentido: se ele tivesse ficado sempre abaixo de 12, a média seria menor. Sempre acima, seria maior.

**5.** $\displaystyle\lim_{x \to 0} \frac{e^x - 1}{x}$

> [!resposta] Ver a resolução
>
> Troque $x$ por 0: $\frac{e^0 - 1}{0} = \frac{1 - 1}{0} = \frac{0}{0}$. É um dos casos em que L'Hôpital pode ser usado.
>
> Derive o de cima e o de baixo, cada um **sozinho** (não é a regra do quociente).
>
> Em cima: $e^x - 1$ vira $e^x$. Embaixo: $x$ vira $1$.
>
> $$
> \lim_{x \to 0} \frac{e^x}{1} = e^0 = 1
> $$
>
> O limite é **1**.
>
> Confira com $x = 0,01$: $\frac{1,01005 - 1}{0,01} = 1,005$.

## Médio

**6.** Ache o $c$ do valor médio para $f(x) = x^3$ em $[0, 3]$.

> [!resposta] Ver a resolução
>
> $x^3$ é polinômio, então as condições valem. Ache a inclinação média entre as pontas:
>
> $$
> \frac{f(3) - f(0)}{3 - 0} = \frac{27 - 0}{3} = 9
> $$
>
> Agora procure onde a derivada, $3x^2$, é igual a 9:
>
> $$
> 3c^2 = 9 \quad \Rightarrow \quad c^2 = 3
> $$
>
> $c = \sqrt{3}$ ou $c = -\sqrt{3}$. O $c$ tem de estar entre 0 e 3, então o negativo sai:
>
> $$
> c = \sqrt{3} \approx 1,73
> $$
>
> Confira: $3 \cdot (\sqrt{3})^2 = 3 \cdot 3 = 9$.

**7.** Ache os pontos críticos de $f(x) = x + \dfrac{9}{x}$.

> [!resposta] Ver a resolução
>
> Escreva $\frac{9}{x}$ como $9x^{-1}$. A derivada é $-9x^{-2}$:
>
> $$
> f'(x) = 1 - \frac{9}{x^2}
> $$
>
> Iguale a zero:
>
> $$
> 1 = \frac{9}{x^2} \quad \Rightarrow \quad x^2 = 9
> $$
>
> $$
> x = 3 \quad \text{ou} \quad x = -3
> $$
>
> A derivada não existe em $x = 0$. Mas a própria função também não existe ali, porque divide por zero. Um ponto fora do domínio **não conta** como crítico.
>
> São dois: **$3$ e $-3$**.
>
> Confira perto do 3: $f(3) = 6$, $f(2) = 6,5$ e $f(4) = 6,25$. Ali é um fundo.

**8.** $\displaystyle\lim_{x \to \infty} \frac{\ln x}{x}$

> [!resposta] Ver a resolução
>
> Quando $x$ cresce, $\ln x$ também vai a infinito, devagar. É $\frac{\infty}{\infty}$: L'Hôpital pode.
>
> Derive em cima e embaixo, separados:
>
> $$
> \frac{(\ln x)'}{(x)'} = \frac{\frac{1}{x}}{1} = \frac{1}{x}
> $$
>
> Com $x$ enorme, $\frac{1}{x}$ vai a zero. O limite é **0**.
>
> Quer dizer que o logaritmo cresce muito mais devagar que o $x$.
>
> Confira: em $x = 1000$, $\frac{6,9}{1000} = 0,0069$. Em $x = 1.000.000$, $\frac{13,8}{1.000.000}$, menor ainda.

**9.** $\displaystyle\lim_{x \to 0} \frac{x - \operatorname{sen} x}{x^3}$

> [!resposta] Ver a resolução
>
> Troque $x$ por 0: $\frac{0 - 0}{0} = \frac{0}{0}$. L'Hôpital pode. Derive em cima e embaixo:
>
> $$
> \frac{1 - \cos x}{3x^2}
> $$
>
> Em 0: $\frac{1 - 1}{0} = \frac{0}{0}$ de novo. Mais uma vez:
>
> $$
> \frac{\sen x}{6x}
> $$
>
> Em 0: $\frac{0}{0}$ outra vez. Mais uma:
>
> $$
> \frac{\cos x}{6}
> $$
>
> Agora em 0 dá $\frac{1}{6}$, um número. Pare aqui. O limite é **$\frac{1}{6}$**.
>
> Confira sempre o $\frac{0}{0}$ antes de cada vez. Se derivasse mais uma, acharia 0, que está errado.
>
> Com números, $x = 0,1$: $\frac{0,1 - 0,0998334}{0,001} \approx 0,1666$.

**10.** Por que Rolle não vale para $f(x) = \lvert x \rvert$ em $[-1, 1]$, se $f(-1) = f(1)$?

> [!resposta] Ver a resolução
>
> Confira as três condições.
>
> **Contínua:** o módulo não tem quebra. Certo.
>
> **Mesma altura nas pontas:** $\lvert -1 \rvert = 1$ e $\lvert 1 \rvert = 1$. Certo.
>
> **Derivável por dentro:** aqui falha. Em $x = 0$ há um bico. À esquerda a inclinação é $-1$, e à direita, $1$.
>
> Falta uma condição, então Rolle **não garante** nada.
>
> E de fato o que ele prometeria não acontece: a derivada só vale $-1$ ou $1$. Nunca é zero. Por isso todas as condições precisam ser conferidas.

## Difícil

**11.** Mostre que $x^3 + 3x + 1 = 0$ tem **uma única** raiz real.

> [!resposta] Ver a resolução
>
> São duas perguntas: existe alguma raiz? Pode haver mais de uma? Chame $f(x) = x^3 + 3x + 1$.
>
> **Existe.** Procure dois pontos com sinais diferentes:
>
> $$
> f(-1) = -1 - 3 + 1 = -3
> $$
>
> $$
> f(0) = 0 + 0 + 1 = 1
> $$
>
> A função é contínua e vai de negativo a positivo: passa pelo zero entre $-1$ e $0$.
>
> **Não há duas.** Suponha que houvesse, em $r$ e em $s$. Então $f(r) = f(s) = 0$, a mesma altura. Rolle diria que entre elas há um ponto com derivada zero. Veja a derivada:
>
> $$
> f'(x) = 3x^2 + 3
> $$
>
> $3x^2$ nunca é negativo, então $f'(x)$ é pelo menos 3. **Nunca** é zero. Contradição.
>
> Existe uma, e não pode haver duas: a raiz é **única**. Ela fica perto de $-0,322$.

**12.** $\displaystyle\lim_{x \to 0^+} x\ln x$

> [!resposta] Ver a resolução
>
> Com $x$ indo a 0 pela direita, $x \to 0$ e $\ln x \to -\infty$. É $0 \cdot (-\infty)$, e não dá para saber quem ganha. L'Hôpital precisa de fração. Multiplicar por $x$ é o mesmo que dividir por $\frac{1}{x}$:
>
> $$
> x\ln x = \frac{\ln x}{\frac{1}{x}}
> $$
>
> Agora é $\frac{-\infty}{\infty}$. Pode. Derive em cima, $\frac{1}{x}$, e embaixo, $-\frac{1}{x^2}$:
>
> $$
> \frac{\frac{1}{x}}{-\frac{1}{x^2}} = \frac{1}{x} \cdot (-x^2) = -x
> $$
>
> Com $x \to 0$, $-x \to 0$. O limite é **0**: o $x$ ganha do logaritmo.
>
> Confira com $x = 0,001$: $0,001 \cdot (-6,9) = -0,0069$.

**13.** Use o valor médio para mostrar que $\lvert \operatorname{sen} a - \operatorname{sen} b \rvert \le \lvert a - b \rvert$.

> [!resposta] Ver a resolução
>
> Use o valor médio com $f(x) = \sen x$, no intervalo entre $b$ e $a$. O seno é contínuo e derivável em todo lugar, então pode. A derivada é $\cos x$.
>
> O teorema dá um $c$ entre os dois com:
>
> $$
> \frac{\sen a - \sen b}{a - b} = \cos c
> $$
>
> Multiplique os dois lados por $a - b$:
>
> $$
> \sen a - \sen b = \cos c \cdot (a - b)
> $$
>
> Tire o módulo dos dois lados:
>
> $$
> \lvert \sen a - \sen b \rvert = \lvert \cos c \rvert \cdot \lvert a - b \rvert
> $$
>
> O cosseno nunca passa de 1 em tamanho: $\lvert \cos c \rvert \le 1$. Trocar por 1 só pode aumentar o lado direito:
>
> $$
> \lvert \sen a - \sen b \rvert \le \lvert a - b \rvert
> $$
>
> Se $a = b$, os dois lados são zero, e também vale.
>
> Exemplo: $\lvert \sen 2 - \sen 1 \rvert \approx 0,07$, menor que $\lvert 2 - 1 \rvert = 1$.

**14.** Ache o erro: $\displaystyle\lim_{x \to 1} \frac{x^2 + 1}{x + 1} = \lim_{x \to 1} \frac{2x}{1} = 2$.

> [!resposta] Ver a resolução
>
> Faça o que se deve fazer primeiro: troque $x$ por 1 na fração original.
>
> $$
> \frac{1^2 + 1}{1 + 1} = \frac{2}{2} = 1
> $$
>
> Deu um número, sem nenhum problema. O limite já é esse: **1**.
>
> O erro foi usar L'Hôpital sem conferir. A regra só vale com $\frac{0}{0}$ ou $\frac{\infty}{\infty}$. Aqui era $\frac{2}{2}$, então ela **não podia** ser usada, e por isso deu 2.
>
> Confira com $x = 1,01$: $\frac{2,0201}{2,01} \approx 1,005$. Perto de 1, e longe de 2.

**15.** $\displaystyle\lim_{x \to 0^+} x^x$

> [!resposta] Ver a resolução
>
> Direto dá $0^0$, que não é um valor: a base puxa para 0 e o expoente puxa para 1. Quando o $x$ está no expoente, tire o logaritmo para ele descer. Chame $y = x^x$:
>
> $$
> \ln y = x\ln x
> $$
>
> Esse limite é o do exercício 12:
>
> $$
> \lim_{x \to 0^+} x\ln x = 0
> $$
>
> Então $\ln y \to 0$. Mas a pergunta é sobre $y$, e não sobre $\ln y$. Desfaça o logaritmo:
>
> $$
> y = e^{\ln y} \to e^0 = 1
> $$
>
> O limite é **1**.
>
> Confira: $0,1^{0,1} \approx 0,794$, $0,01^{0,01} \approx 0,955$ e $0,001^{0,001} \approx 0,993$. Está subindo para 1.

## Muito difícil

**16.** Mostre que $e^x \ge 1 + x$ para todo $x$.

> [!resposta] Ver a resolução
>
> Mostrar que $e^x \ge 1 + x$ é mostrar que a diferença nunca é negativa. Chame:
>
> $$
> g(x) = e^x - 1 - x
> $$
>
> Ache o menor valor de $g$. Derive:
>
> $$
> g'(x) = e^x - 1
> $$
>
> Ela é zero quando $e^x = 1$, ou seja, em $x = 0$. Veja o sinal dos dois lados.
>
> **Antes de 0**, $e^x$ é menor que 1, e $g'$ é negativa: $g$ desce.
>
> **Depois de 0**, $e^x$ é maior que 1, e $g'$ é positiva: $g$ sobe.
>
> Desce até 0 e depois sobe: o menor valor de todos está em $x = 0$.
>
> $$
> g(0) = e^0 - 1 - 0 = 0
> $$
>
> Se o menor valor é 0, então $g(x) \ge 0$ sempre, e isso é $e^x \ge 1 + x$.
>
> Exemplo: em $x = -2$, $e^{-2} \approx 0,135$ e $1 - 2 = -1$. Certo.
>
> No desenho: $y = 1 + x$ é a tangente a $e^x$ em 0, e a curva fica toda acima dela.

**17.** $\displaystyle\lim_{x \to 0} \left(\frac{1}{x} - \frac{1}{e^x - 1}\right)$

> [!resposta] Ver a resolução
>
> Cada pedaço explode, e a conta vira $\infty - \infty$, que não diz nada. Junte em uma fração só:
>
> $$
> \frac{1}{x} - \frac{1}{e^x - 1} = \frac{e^x - 1 - x}{x(e^x - 1)}
> $$
>
> Em 0 dá $\frac{1 - 1 - 0}{0} = \frac{0}{0}$: L'Hôpital. Em cima: $e^x - 1$. Embaixo é um produto: $1 \cdot (e^x - 1) + x \cdot e^x$.
>
> $$
> \frac{e^x - 1}{e^x - 1 + xe^x}
> $$
>
> Em 0 dá $\frac{0}{0}$ de novo. Mais uma vez. Em cima: $e^x$. Embaixo: $e^x + e^x + xe^x$.
>
> $$
> \frac{e^x}{2e^x + xe^x}
> $$
>
> Em 0: $\frac{1}{2 + 0} = \frac{1}{2}$.
>
> O limite é **$\frac{1}{2}$**.
>
> Confira com $x = 0,1$: $10 - \frac{1}{0,105171} \approx 10 - 9,508 = 0,492$.

**18.** Quantas raízes reais tem $e^x = 3x$?

> [!resposta] Ver a resolução
>
> Passe tudo para um lado: $g(x) = e^x - 3x$. A pergunta vira quantas vezes $g$ passa por zero. Derive:
>
> $$
> g'(x) = e^x - 3
> $$
>
> Zero quando $e^x = 3$, ou seja, $x = \ln 3 \approx 1,10$. É o único ponto crítico. Antes dele $g$ desce, depois sobe: é o fundo.
>
> Altura do fundo, com $e^{\ln 3} = 3$:
>
> $$
> g(\ln 3) = 3 - 3\ln 3 \approx 3 - 3,296 = -0,296
> $$
>
> Está **abaixo** de zero. Agora os lados: $g(0) = 1$ e $g(2) = e^2 - 6 \approx 1,39$, ambos positivos.
>
> De $g(0) = 1$ desce até $-0,296$: cruza o zero **uma vez**. Do fundo sobe até positivo: cruza **mais uma**.
>
> São **duas** raízes. Não pode haver uma terceira: entre três raízes, Rolle daria dois pontos com $g' = 0$, e só há um.
>
> Elas ficam perto de $0,62$ e $1,51$. Confira a primeira: $e^{0,62} \approx 1,86$ e $3 \cdot 0,62 = 1,86$.

**19.** $f(0) = 0$ e $\lvert f'(x) \rvert \le \lvert f(x) \rvert$ em $[0, \frac{1}{2}]$. Mostre que $f$ é zero ali.

> [!resposta] Ver a resolução
>
> Chame de $M$ o maior valor de $\lvert f \rvert$ no intervalo. Ele existe, porque $f$ é contínua em um intervalo fechado. Digamos que aconteça no ponto $p$: $\lvert f(p) \rvert = M$.
>
> Se $p = 0$, então $M = \lvert f(0) \rvert = 0$, e acabou. Senão, use o valor médio entre 0 e $p$. Existe um $c$ com:
>
> $$
> f(p) - f(0) = f'(c) \cdot (p - 0)
> $$
>
> Como $f(0) = 0$, tirando o módulo:
>
> $$
> M = \lvert f(p) \rvert = \lvert f'(c) \rvert \cdot p
> $$
>
> Agora use o que foi dado. $\lvert f'(c) \rvert \le \lvert f(c) \rvert$, e isso não passa do maior valor, $M$. E $p \le \frac{1}{2}$:
>
> $$
> M \le M \cdot \frac{1}{2}
> $$
>
> Um número que não é negativo só pode ser menor ou igual à própria metade se for **zero**. Por exemplo, $8 \le 4$ é falso.
>
> Então $M = 0$. O maior valor de $\lvert f \rvert$ é 0, logo $f$ é zero no intervalo inteiro.

**20.** Um carro anda 100 km em 1 hora, parado no começo e no fim. Mostre que, em algum momento, a aceleração (em módulo) foi de pelo menos 400 km/h².

> [!resposta] Ver a resolução
>
> Prove por contradição: suponha que a aceleração tenha sido **sempre** menor que 400, em módulo.
>
> **Primeira meia hora.** O carro sai parado. Com aceleração abaixo de 400, no instante $t$ a velocidade é menor que $400t$. É o valor médio aplicado à velocidade.
>
> **Segunda meia hora.** O carro termina parado em $t = 1$. Pelo mesmo motivo, de trás para a frente, a velocidade é menor que $400(1 - t)$.
>
> Desenhe essas duas retas. Elas formam um triângulo com base 1 hora. O ponto mais alto fica em $t = \frac{1}{2}$:
>
> $$
> 400 \cdot \frac{1}{2} = 200 \text{ km/h}
> $$
>
> A distância é a área embaixo da velocidade, que fica toda dentro do triângulo:
>
> $$
> \text{distância} < \frac{1 \cdot 200}{2} = 100 \text{ km}
> $$
>
> Mas o carro andou **exatamente** 100 km. Não pode ser menor que 100. Contradição.
>
> Logo, em algum momento a aceleração foi de pelo menos 400 km/h², em módulo.

## Errou algum? Volte aqui

- **1, 2 e 7:** [Pontos críticos e o teorema de Fermat](/conceitos/teorema-de-fermat-e-pontos-criticos)
- **3, 10, 11 e 18:** [Teorema de Rolle](/conceitos/teorema-de-rolle)
- **4, 6, 13, 16, 19 e 20:** [Teorema do valor médio](/conceitos/teorema-do-valor-medio)
- **5, 8, 9, 12, 14, 15 e 17:** [Regra de L'Hôpital](/conceitos/regra-de-lhopital)
