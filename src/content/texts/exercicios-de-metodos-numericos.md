> [!analogia] Andar de olhos fechados
>
> Você olha para onde vai o caminho, fecha os olhos, dá um passo reto e abre de novo. É o método de **Euler**. Passos curtos: quase não sai da trilha. Passos longos: cai no mato. O **Runge-Kutta** espia quatro vezes antes de cada passo.

```figura
titulo: Euler com passos menores
plano: -0.15 2.15 -0.5 8
altura: 250
controle: n 1 10 2 1
leitura: {n} passos: {(1+2/n)^n}. O exato é 7,39
curva neutro: exp(x) 0 2
curva verde: (1+2/n)^piso(x*n/2)*(1+x-2/n*piso(x*n/2)) 0 2
ponto verde: 2 (1+2/n)^n
ponto lilas: 2 7.389
```

## Um exercício feito do começo ao fim

Um passo de Euler usa uma inclinação só, a do começo. Um passo de Heun usa a média de duas, a do começo e a do fim. Vale comparar os dois na mesma equação.

Em $y' = x - y$, com $y(0) = 2$, estime $y(1)$ com dois passos de $h = 0,5$.

```conta
Com Euler
x_0 = 0: \; y' = 0 - 2 = -2 | inclinação no ponto de partida
y_1 = 2 + 0,5 \cdot (-2) = 1 | valor antigo mais passo vezes inclinação
x_1 = 0,5: \; y' = 0,5 - 1 = -0,5 | inclinação no ponto novo
y_2 = 1 + 0,5 \cdot (-0,5) = 0,75 | segundo passo: chegou em $x = 1$
```

```conta
Com Heun
k_1 = -2, \quad \text{palpite} = 1 | começa igual ao Euler, mas ainda não anda
k_2 = 0,5 - 1 = -0,5 | inclinação no lugar do palpite
y_1 = 2 + 0,5 \cdot \frac{-2 - 0,5}{2} = 1,375 | anda com a **média** das duas
k_1 = 0,5 - 1,375 = -0,875 | segundo passo, a partir de $(0,5;\ 1,375)$
\text{palpite} = 1,375 - 0,4375 = 0,9375 | passo de teste com $k_1$
k_2 = 1 - 0,9375 = 0,0625 | inclinação no lugar do palpite
y_2 = 1,375 + 0,5 \cdot (-0,40625) \approx 1,172 | média: $\frac{-0,875 + 0,0625}{2} = -0,40625$
```

A solução exata é $y = x - 1 + 3e^{-x}$, e $y(1) = \frac{3}{e} \approx 1,104$. Euler errou $0,35$, e Heun, $0,07$: cinco vezes menos, com o dobro de trabalho.

## Fácil

**1.** $y' = x + y$, $y(0) = 1$, $h = 0,1$. Dê um passo de Euler.

> [!resposta] Ver a resolução
>
> A equação dá a inclinação em qualquer ponto. No começo, $x = 0$ e $y = 1$:
>
> $$
> y' = 0 + 1 = 1
> $$
>
> Euler anda em linha reta com essa inclinação. Novo valor é o antigo mais o passo vezes a inclinação:
>
> $$
> y_1 = 1 + 0,1 \cdot 1 = 1,1
> $$
>
> Em $x = 0,1$, a estimativa é **$1,1$**.
>
> O exato é $1,1103$. Euler ficou um pouco abaixo, porque a curva sobe cada vez mais, e ele usou só a inclinação do começo.

**2.** Dê o segundo passo do exercício 1.

> [!resposta] Ver a resolução
>
> Agora o ponto de partida é o que o primeiro passo deu: $x = 0,1$ e $y = 1,1$. A inclinação muda:
>
> $$
> y' = 0,1 + 1,1 = 1,2
> $$
>
> Ande de novo:
>
> $$
> y_2 = 1,1 + 0,1 \cdot 1,2 = 1,1 + 0,12 = 1,22
> $$
>
> Em $x = 0,2$, a estimativa é **$1,22$**.
>
> Confira com o exato, $y = 2e^x - x - 1$: em $0,2$ dá $1,2428$. O erro, de $0,023$, é pouco mais que o dobro do erro do primeiro passo. Eles vão se acumulando.

**3.** Quantos passos de $h = 0,05$ vão de $x = 0$ a $x = 2$?

> [!resposta] Ver a resolução
>
> É a distância dividida pelo tamanho do passo:
>
> $$
> \frac{2 - 0}{0,05} = 40
> $$
>
> São **40 passos**.
>
> Confira ao contrário: $40 \cdot 0,05 = 2$.
>
> Cortar o passo pela metade dobra a conta: seriam 80.

**4.** Quantas vezes o RK4 olha a inclinação em cada passo? E o Euler?

> [!resposta] Ver a resolução
>
> **Euler** olha **1** vez, no começo do passo, e anda reto.
>
> **RK4** olha **4** vezes: uma no começo ($k_1$), duas no meio ($k_2$ e $k_3$) e uma no fim ($k_4$).
>
> Depois ele faz uma média em que o meio vale o dobro:
>
> $$
> \frac{k_1 + 2k_2 + 2k_3 + k_4}{6}
> $$
>
> Cada olhada custa uma conta. O RK4 gasta 4 vezes mais por passo, mas erra tão menos que compensa.

**5.** Euler com $h = 0,1$ errou $0,06$. Qual erro esperar com $h = 0,05$?

> [!resposta] Ver a resolução
>
> O Euler é de ordem 1: o erro total acompanha o passo na mesma proporção.
>
> O passo foi dividido por 2:
>
> $$
> \frac{0,1}{0,05} = 2
> $$
>
> Então o erro também:
>
> $$
> \frac{0,06}{2} = 0,03
> $$
>
> Cerca de **$0,03$**. É uma previsão aproximada, que melhora com passos pequenos.

## Médio

**6.** $y' = -2y$, $y(0) = 1$. Use Euler com $h = 0,5$ até $x = 1$. Compare com o exato.

> [!resposta] Ver a resolução
>
> Veja o que um passo faz, com $y' = -2y$:
>
> $$
> y_1 = y_0 + 0,5 \cdot (-2y_0) = y_0 - y_0 = 0
> $$
>
> Já no primeiro passo deu **0**. No segundo, a inclinação é $-2 \cdot 0 = 0$, e continua em 0.
>
> **O exato:** $y = e^{-2x}$, e em $x = 1$:
>
> $$
> e^{-2} \approx 0,135
> $$
>
> Euler diz que acabou tudo, e na verdade sobram 13,5%. O passo está **grande demais**: a inclinação muda muito dentro dele.
>
> Confira com $h = 0,1$: cada passo multiplica por $0,8$, e $0,8^{10} \approx 0,107$. Bem mais perto.

**7.** Dê um passo de Heun em $y' = x + y$, $y(0) = 1$, $h = 0,1$. O exato é $1,1103$.

> [!resposta] Ver a resolução
>
> **Primeira inclinação**, no começo:
>
> $$
> k_1 = 0 + 1 = 1
> $$
>
> **Palpite**, com Euler: $1 + 0,1 \cdot 1 = 1,1$, em $x = 0,1$.
>
> **Segunda inclinação**, no lugar do palpite:
>
> $$
> k_2 = 0,1 + 1,1 = 1,2
> $$
>
> **Ande com a média** das duas:
>
> $$
> \frac{1 + 1,2}{2} = 1,1
> $$
>
> $$
> y_1 = 1 + 0,1 \cdot 1,1 = 1,11
> $$
>
> Compare com o exato, $1,1103$. Euler deu $1,1$ e errou $0,0103$. Heun errou $0,0003$: umas **30 vezes menos**, com uma conta a mais.

**8.** O RK4 errou $0,0032$ com $h = 0,2$. Que erro esperar com $h = 0,1$?

> [!resposta] Ver a resolução
>
> O RK4 é de ordem 4: o erro acompanha a **quarta potência** do passo.
>
> O passo foi dividido por 2. O erro é dividido por:
>
> $$
> 2^4 = 16
> $$
>
> $$
> \frac{0,0032}{16} = 0,0002
> $$
>
> Espera-se **$0,0002$**.
>
> Compare: no Euler, o mesmo corte só dividiria o erro por 2, e daria $0,0016$.

**9.** Dê um passo de RK4 em $y' = y$, $y(0) = 1$, $h = 1$.

> [!resposta] Ver a resolução
>
> A inclinação é o próprio $y$. Faça as quatro olhadas, com $h = 1$.
>
> **No começo:** $k_1 = 1$.
>
> **No meio, andando meio passo com $k_1$:** $1 + 0,5 \cdot 1 = 1,5$. Então $k_2 = 1,5$.
>
> **No meio, andando com $k_2$:** $1 + 0,5 \cdot 1,5 = 1,75$. Então $k_3 = 1,75$.
>
> **No fim, andando o passo todo com $k_3$:** $1 + 1,75 = 2,75$. Então $k_4 = 2,75$.
>
> **A média**, com o meio valendo o dobro:
>
> $$
> \frac{1 + 2 \cdot 1,5 + 2 \cdot 1,75 + 2,75}{6} = \frac{10,25}{6} \approx 1,7083
> $$
>
> $$
> y_1 = 1 + 1 \cdot 1,7083 = 2,7083
> $$
>
> O exato é $e \approx 2,7183$. Um passo **enorme**, e o erro é de $0,01$.
>
> Confira: o resultado é $1 + 1 + \frac{1}{2} + \frac{1}{6} + \frac{1}{24}$, os cinco primeiros termos da série de $e$.

**10.** Em $y' = -y$, a curva exata fica acima ou abaixo de Euler?

> [!resposta] Ver a resolução
>
> A solução exata é $y = e^{-x}$. A segunda derivada diz para que lado ela entorta:
>
> $$
> y'' = e^{-x} > 0
> $$
>
> É positiva: uma tigela. E uma tigela fica sempre **acima** das suas tangentes.
>
> Euler anda pela tangente. Então ele fica **abaixo**, e a curva exata, **acima** dele.
>
> Confira com $h = 0,1$ até $x = 1$: Euler dá $0,9^{10} \approx 0,349$, e o exato, $e^{-1} \approx 0,368$.

## Difícil

**11.** Em $y' = -100y$, para que passos Euler explode?

> [!resposta] Ver a resolução
>
> Veja o que um passo faz:
>
> $$
> y_1 = y_0 + h \cdot (-100y_0) = (1 - 100h)y_0
> $$
>
> Cada passo multiplica pelo mesmo número. Para encolher, como a solução real, o tamanho dele tem de ser menor que 1:
>
> $$
> -1 < 1 - 100h < 1
> $$
>
> Tire 1 dos três: $-2 < -100h < 0$. Divida por $-100$, e os sinais viram:
>
> $$
> 0 < h < 0,02
> $$
>
> Com **$h$ acima de $0,02$**, explode.
>
> Confira com $h = 0,03$: o fator é $1 - 3 = -2$. Os valores vão $1, -2, 4, -8, \ldots$, crescendo e trocando de sinal. A solução de verdade já estaria em zero.

**12.** Euler implícito usa a inclinação do **fim**: $y_1 = y_0 + h \cdot f(y_1)$. Resolva para $y' = -100y$. Explode?

> [!resposta] Ver a resolução
>
> Agora a inclinação é a do fim, $-100y_1$:
>
> $$
> y_1 = y_0 - 100h\,y_1
> $$
>
> O $y_1$ está nos dois lados. Junte:
>
> $$
> y_1 + 100h\,y_1 = y_0 \quad \Rightarrow \quad (1 + 100h)y_1 = y_0
> $$
>
> $$
> y_1 = \frac{y_0}{1 + 100h}
> $$
>
> O passo $h$ é positivo, então o denominador é sempre maior que 1. Cada passo **divide**: **nunca explode**, com nenhum passo.
>
> Confira com $h = 0,03$, que derrubou o outro: divide por 4. Vai $1$; $0,25$; $0,0625$. Encolhe, como deve.
>
> O preço é resolver uma equação em cada passo. Aqui ela foi curta. Em geral não é.

**13.** Uma conta com $h$ deu $2,40$ e, com $\frac{h}{2}$, $2,46$, por Euler. Qual é uma estimativa melhor?

> [!resposta] Ver a resolução
>
> No Euler, metade do passo dá metade do erro. Chame de $E$ o erro da primeira conta e de $V$ o valor verdadeiro:
>
> $$
> V = 2,40 + E \qquad V = 2,46 + \frac{E}{2}
> $$
>
> Iguale as duas:
>
> $$
> 2,40 + E = 2,46 + \frac{E}{2} \quad \Rightarrow \quad \frac{E}{2} = 0,06
> $$
>
> Então ainda faltam $0,06$ para a segunda conta:
>
> $$
> V \approx 2,46 + 0,06 = 2,52
> $$
>
> A melhor estimativa é **$2,52$**.
>
> Não foi preciso um passo menor: as duas contas ruins, juntas, dizem para onde a resposta vai. É a **extrapolação de Richardson**.

**14.** Simule uma mola $x'' = -x$ com Euler, de $x = 1$, $v = 0$, $h = 0,1$. A energia $x^2 + v^2$ se mantém?

> [!resposta] Ver a resolução
>
> Escreva a mola com duas letras: $x' = v$ e $v' = -x$. Um passo de Euler usa os valores antigos nas duas:
>
> $$
> x_1 = x + 0,1v \qquad v_1 = v - 0,1x
> $$
>
> **A energia nova.** Abra os quadrados:
>
> $$
> x_1^2 = x^2 + 0,2xv + 0,01v^2
> $$
>
> $$
> v_1^2 = v^2 - 0,2xv + 0,01x^2
> $$
>
> Some. O termo do meio cancela:
>
> $$
> x_1^2 + v_1^2 = 1,01(x^2 + v^2)
> $$
>
> **Não** se mantém: cresce **1% por passo**.
>
> Confira no começo: $x_1 = 1$ e $v_1 = -0,1$. A energia foi de 1 para $1,01$.
>
> Em 70 passos ela dobra. A mola de mentira balança cada vez mais. Por isso os jogos usam a velocidade **nova** para mover o $x$.

**15.** Você precisa de erro $10^{-8}$. Com $h = 0,1$, Euler errou $10^{-2}$ e RK4, $10^{-6}$. Quantas vezes diminuir o passo em cada um?

> [!resposta] Ver a resolução
>
> **Euler**, de ordem 1: o erro acompanha $h$. Precisa cair de $10^{-2}$ para $10^{-8}$:
>
> $$
> \frac{10^{-2}}{10^{-8}} = 10^6
> $$
>
> O passo tem de ser **um milhão** de vezes menor.
>
> **RK4**, de ordem 4: o erro acompanha $h^4$. Precisa cair de $10^{-6}$ para $10^{-8}$, 100 vezes. Se o passo é dividido por $n$:
>
> $$
> n^4 = 100 \quad \Rightarrow \quad n = \sqrt{\sqrt{100}} = \sqrt{10} \approx 3,2
> $$
>
> O passo tem de ser só **3,2** vezes menor.
>
> Compare o trabalho até $x = 1$. Euler: 10 milhões de olhadas. RK4: uns 32 passos de 4 olhadas, 128. Olhar quatro vezes por passo sai muito barato.

## Muito difícil

**16.** Mostre que Euler em $y' = y$, $y(0) = 1$, com $n$ passos até $x = 1$, dá $\left(1 + \frac{1}{n}\right)^n$. O que isso diz?

> [!resposta] Ver a resolução
>
> **Um passo.** A inclinação é o próprio $y$:
>
> $$
> y_1 = y_0 + h\,y_0 = (1 + h)y_0
> $$
>
> Cada passo multiplica por $1 + h$.
>
> **O tamanho do passo.** De 0 a 1 em $n$ passos: $h = \frac{1}{n}$.
>
> **Os $n$ passos**, a partir de $y_0 = 1$:
>
> $$
> \left(1 + \frac{1}{n}\right)^n
> $$
>
> **O que isso diz.** O exato é $y(1) = e$. Quanto mais passos, mais perto Euler chega:
>
> $$
> n = 1: \; 2 \qquad n = 10: \; 2,594 \qquad n = 1000: \; 2,717
> $$
>
> No limite, é a definição de $e$. É a mesma conta dos juros: 100% ao ano, dividido em $n$ vezes. Juros compostos são o método de Euler do crescimento contínuo.

**17.** Conserte a simulação da mola do exercício 14 mudando só a ordem: primeiro a velocidade, depois a posição **com a velocidade nova**. Dê um passo com $h = 0,1$ e compare a energia.

> [!resposta] Ver a resolução
>
> Comece em $x = 1$ e $v = 0$.
>
> **Primeiro a velocidade**, com a posição antiga:
>
> $$
> v = 0 - 0,1 \cdot 1 = -0,1
> $$
>
> **Depois a posição**, com a velocidade **nova**:
>
> $$
> x = 1 + 0,1 \cdot (-0,1) = 0,99
> $$
>
> **A energia:**
>
> $$
> 0,99^2 + (-0,1)^2 = 0,9801 + 0,01 = 0,9901
> $$
>
> No Euler comum deu $1,01$. Aqui ficou um pouco abaixo de 1.
>
> O importante é o que vem depois. Nos passos seguintes, ela oscila perto de 1, um pouco para cima e um pouco para baixo, e **não cresce sem parar**. Simulando 2000 passos, fica sempre entre $0,94$ e $1,06$.
>
> É o Euler **simplético**, usado em jogos e em órbitas de planetas. Mudou só a ordem de duas linhas.

**18.** Com dois passos de tamanho $h$, a fórmula $\dfrac{f(x + h) - f(x - h)}{2h}$ erra a derivada quanto? Use Taylor.

> [!resposta] Ver a resolução
>
> Escreva Taylor para os dois lados do ponto, com tudo calculado em $x$:
>
> $$
> f(x + h) = f + hf' + \frac{h^2}{2}f'' + \frac{h^3}{6}f''' + \cdots
> $$
>
> $$
> f(x - h) = f - hf' + \frac{h^2}{2}f'' - \frac{h^3}{6}f''' + \cdots
> $$
>
> **Subtraia.** O $f$ e o $f''$ são iguais nas duas e somem. Os outros dobram:
>
> $$
> f(x + h) - f(x - h) = 2hf' + \frac{h^3}{3}f''' + \cdots
> $$
>
> **Divida por $2h$:**
>
> $$
> f' + \frac{h^2}{6}f''' + \cdots
> $$
>
> O erro é cerca de **$\frac{h^2}{6}f'''$**. Como é $h^2$, metade do passo dá um **quarto** do erro.
>
> Olhando para um lado só, o $f''$ não cancela, e o erro é $\frac{h}{2}f''$, bem maior.
>
> Confira com $f = e^x$ em 0 e $h = 0,1$: $\frac{e^{0,1} - e^{-0,1}}{0,2} \approx 1,00167$. O erro previsto é $\frac{0,01}{6} \approx 0,00167$.

**19.** Diminuir $h$ sempre ajuda? O computador arredonda com erro de uns $10^{-16}$. Ache o melhor $h$ para $\dfrac{f(x + h) - f(x)}{h}$, com $f$ e $f''$ perto de 1.

> [!resposta] Ver a resolução
>
> São dois erros que brigam.
>
> **O da fórmula.** Por Taylor, $\frac{f(x + h) - f(x)}{h} = f' + \frac{h}{2}f'' + \cdots$. Com $f''$ perto de 1, o erro é $\frac{h}{2}$. **Diminui** com $h$.
>
> **O do arredondamento.** Cada valor de $f$ tem erro de uns $10^{-16}$. A diferença de dois pode ter $2 \cdot 10^{-16}$, e isso é dividido por $h$. **Aumenta** quando $h$ diminui.
>
> $$
> E(h) = \frac{h}{2} + \frac{2 \cdot 10^{-16}}{h}
> $$
>
> **O menor total.** Derive e iguale a zero:
>
> $$
> \frac{1}{2} - \frac{2 \cdot 10^{-16}}{h^2} = 0 \quad \Rightarrow \quad h^2 = 4 \cdot 10^{-16}
> $$
>
> $$
> h = 2 \cdot 10^{-8}
> $$
>
> Ali o erro total é $10^{-8} + 10^{-8} = 2 \cdot 10^{-8}$.
>
> **Não**, diminuir sempre não ajuda. Com $h = 10^{-12}$, o arredondamento já daria $2 \cdot 10^{-4}$: dez mil vezes pior.

**20.** Para que passos $h$ o Euler com passo $h$ em $x'' + x' + x = 0$ (como sistema) não explode?

> [!resposta] Ver a resolução
>
> **O sistema.** $x' = v$ e $v' = -x - v$. Os autovalores cumprem:
>
> $$
> \lambda^2 + \lambda + 1 = 0 \quad \Rightarrow \quad \lambda = \frac{-1 \pm i\sqrt{3}}{2}
> $$
>
> **O que Euler faz.** Cada passo multiplica a parte de cada autovalor por $1 + h\lambda$:
>
> $$
> 1 + h\lambda = \left(1 - \frac{h}{2}\right) \pm i\,\frac{h\sqrt{3}}{2}
> $$
>
> **O tamanho ao quadrado** é a soma dos quadrados das duas partes:
>
> $$
> \left(1 - \frac{h}{2}\right)^2 + \frac{3h^2}{4} = 1 - h + \frac{h^2}{4} + \frac{3h^2}{4}
> $$
>
> $$
> = 1 - h + h^2
> $$
>
> **Para encolher**, isso tem de ser menor que 1:
>
> $$
> h^2 - h < 0 \quad \Rightarrow \quad h(h - 1) < 0 \quad \Rightarrow \quad 0 < h < 1
> $$
>
> Resposta: **$h < 1$**. Em $h = 1$ ele fica girando sem encolher, e acima explode.
>
> Confira: com $h = 0,5$, $1 - 0,5 + 0,25 = 0,75$, encolhe. Com $h = 2$, $1 - 2 + 4 = 3$, cresce.

## Errou algum? Volte aqui

- **1, 2, 3, 5, 6, 10, 11, 12, 13, 14, 16, 17, 18, 19 e 20:** [Método de Euler](/conceitos/metodo-de-euler)
- **4, 7, 8, 9 e 15:** [Método de Runge-Kutta](/conceitos/runge-kutta)
