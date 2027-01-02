> [!analogia] O lápis e o papel
>
> Contínua é a curva que você desenha **sem tirar o lápis do papel**. Tirou o lápis porque faltou um pontinho? Dá para consertar. Tirou porque pulou de andar? Não dá. Tirou porque a curva subiu sem fim? Também não.

## Um exercício feito do começo ao fim

Verificar a continuidade em um ponto é sempre o mesmo teste de **três perguntas**: o valor existe? O limite existe? Os dois são iguais?

A função $f(x) = \begin{cases} \dfrac{x^2 - x - 6}{x - 3}, & x \ne 3 \\ 4, & x = 3 \end{cases}$ é contínua em $x = 3$?

```conta
As três perguntas em $x = 3$
f(3) = 4 | **o valor existe?** Sim, a segunda linha da função diz quanto é
x^2 - x - 6 = (x - 3)(x + 2) | para o limite, fatore o de cima: soma 1 e produto $-6$
\frac{(x - 3)(x + 2)}{x - 3} = x + 2 | corte o que se repete: perto de 3, $x - 3$ não é zero
\lim_{x \to 3} f(x) = 3 + 2 = 5 | **o limite existe?** Sim, os dois lados levam ao 5
5 \ne 4 | **são iguais?** Não: o caminho leva ao 5, e o ponto está no 4
```

$f$ **não é contínua** em 3. É uma quebra que tem conserto: trocando a segunda linha por $f(3) = 5$, o ponto entra no lugar e a curva fecha. Confira perto dali: em $x = 3,01$, a fração vale $\frac{0,0501}{0,01} = 5,01$.

## Fácil

**1.** $f(x) = x^3 - 4x + 1$ é contínua em quais pontos?

> [!resposta] Ver a resolução
>
> Um polinômio só usa multiplicação, soma e subtração. Essas contas existem para qualquer número: não há divisão que possa dar por zero nem raiz de negativo.
>
> Além disso, mudar um pouco o $x$ muda só um pouco o resultado. Veja perto do 2: $f(2) = 8 - 8 + 1 = 1$ e $f(2,01) \approx 1,08$. Nenhum salto.
>
> Resposta: é contínua em **todos** os pontos.

**2.** Onde $f(x) = \dfrac{x}{x - 7}$ não é contínua?

> [!resposta] Ver a resolução
>
> Uma divisão de polinômios só quebra onde o de baixo vale zero:
>
> $$
> x - 7 = 0 \quad \Rightarrow \quad x = 7
> $$
>
> Ali não existe valor: seria $\frac{7}{0}$. E a curva explode perto dali. Em $x = 7,01$, dá $\frac{7,01}{0,01} = 701$.
>
> Em todos os outros números, a função é contínua. Ela **não é contínua só em $x = 7$**.

**3.** $\displaystyle\lim_{x \to 4} f(x) = 9$ e $f(4) = 2$. $f$ é contínua em 4?

> [!resposta] Ver a resolução
>
> Faça as três perguntas.
>
> **O valor existe?** Sim: $f(4) = 2$.
>
> **O limite existe?** Sim: é 9.
>
> **São iguais?** $9 \ne 2$. **Não.**
>
> Então $f$ **não é contínua** em 4. O caminho leva à altura 9, mas o ponto está na altura 2.
>
> É uma quebra que se conserta. Se trocássemos o valor para $f(4) = 9$, o ponto entraria no buraco, e a curva ficaria inteira.

**4.** O preço de uma corrida sobe R\$ 0,50 de cada vez, no taxímetro. Essa função é contínua?

> [!resposta] Ver a resolução
>
> O valor no taxímetro fica parado e, de repente, passa para o próximo. Por exemplo, de R\$ 10,00 para R\$ 10,50.
>
> Em nenhum instante ele mostrou R\$ 10,20. Logo antes da troca, o preço é 10,00. Logo depois, é 10,50. Os dois lados levam a lugares diferentes, então o limite ali não existe.
>
> **Não é contínua.** É uma quebra de **salto**, com tamanho 0,50. O gráfico é uma escada.

**5.** Uma criança tinha 90 cm aos 3 anos e 130 cm aos 8. Teve 1 metro exato em algum momento?

> [!resposta] Ver a resolução
>
> A altura de uma pessoa muda aos poucos. Ninguém passa de 99 cm para 101 cm sem passar pelo meio. Então a altura, ao longo do tempo, é uma função contínua.
>
> No começo, 90 cm. No fim, 130 cm. Veja onde está o 100:
>
> $$
> 90 < 100 < 130
> $$
>
> O **teorema do valor intermediário** diz: uma função contínua que vai de 90 até 130 passa por todos os valores entre eles. Resposta: **sim**.
>
> Repare no que o teorema não diz: ele garante que o momento existe, mas não conta qual foi.

## Médio

**6.** Ache $k$ para $f$ ser contínua: $f(x) = \begin{cases} kx + 2, & x \le 3 \\ x^2 - 1, & x > 3 \end{cases}$

> [!resposta] Ver a resolução
>
> Cada pedaço, sozinho, é um polinômio, e não quebra. O único lugar de risco é a emenda, em $x = 3$. Os dois pedaços precisam chegar à mesma altura.
>
> **Esquerda e o próprio ponto:**
>
> $$
> k \cdot 3 + 2 = 3k + 2
> $$
>
> **Direita:**
>
> $$
> 3^2 - 1 = 9 - 1 = 8
> $$
>
> Iguale:
>
> $$
> 3k + 2 = 8
> $$
>
> Tire 2 dos dois lados, $3k = 6$, e divida por 3: **$k = 2$**.
>
> Confira: $2 \cdot 3 + 2 = 8$, a mesma altura do outro lado.

**7.** Classifique as quebras de $f(x) = \dfrac{x^2 - 4}{x^2 - 5x + 6}$.

> [!resposta] Ver a resolução
>
> Uma fração quebra onde o de baixo zera. Fatore em cima e embaixo. Em cima, diferença de quadrados. Embaixo, soma 5 e produto 6:
>
> $$
> \frac{x^2 - 4}{x^2 - 5x + 6} = \frac{(x - 2)(x + 2)}{(x - 2)(x - 3)}
> $$
>
> O de baixo zera em $x = 2$ e em $x = 3$.
>
> **Em $x = 2$**, o fator também está em cima. Corte:
>
> $$
> \frac{x + 2}{x - 3} \to \frac{2 + 2}{2 - 3} = \frac{4}{-1} = -4
> $$
>
> O limite existe e é $-4$, mas a função não tem valor ali. É um **buraco**, na altura $-4$, e tem conserto.
>
> **Em $x = 3$**, nada corta. O de cima vale $3 + 2 = 5$ e o de baixo vai a zero. A fração explode: é uma **parede**, quebra infinita, sem conserto.
>
> Confira a parede: em $x = 3,01$, $\frac{5,01}{0,01} = 501$.

**8.** Mostre que $x^3 + x - 1 = 0$ tem solução entre 0 e 1.

> [!resposta] Ver a resolução
>
> Resolver a equação é achar onde $f(x) = x^3 + x - 1$ vale zero. Não precisamos achar o lugar, só mostrar que ele existe.
>
> $f$ é um polinômio, então é contínua. Calcule nas duas pontas:
>
> $$
> f(0) = 0 + 0 - 1 = -1
> $$
>
> $$
> f(1) = 1 + 1 - 1 = 1
> $$
>
> Uma ponta está **abaixo** do zero e a outra, **acima**. Como $-1 < 0 < 1$ e a curva não tem quebra, ela passa pelo zero em algum lugar entre 0 e 1. É o teorema do valor intermediário.
>
> Confira chegando perto: $f(0,68) \approx -0,006$ e $f(0,69) \approx 0,019$. A solução está entre os dois.

**9.** $f(x) = x^2$ tem máximo no intervalo $]{-1}, 2[$, sem as pontas? E em $[-1, 2]$?

> [!resposta] Ver a resolução
>
> Calcule as alturas no intervalo: $(-1)^2 = 1$, $0^2 = 0$ e $2^2 = 4$. O lado do 2 é o mais alto.
>
> **Sem as pontas**, o 2 não pode ser usado. Chegue perto: $1,9^2 = 3,61$, $1,99^2 = 3,9601$, $1,999^2 \approx 3,996$. Sempre dá para subir mais um pouco, e nunca se alcança o 4. **Não** tem máximo.
>
> **Com as pontas**, o 2 entra. Ali a altura é 4, e nenhuma outra é maior. O máximo é **4**, em $x = 2$.
>
> O teorema de Weierstrass garante máximo e mínimo para função contínua em intervalo **fechado**. Sem as pontas, a garantia acaba.

**10.** Que valor dar a $f(0)$ para $f(x) = \dfrac{\operatorname{sen} 3x}{x}$ ficar contínua em 0?

> [!resposta] Ver a resolução
>
> Em $x = 0$ a fórmula dá $\frac{0}{0}$, que não é valor nenhum. Para ficar contínua, o valor escolhido tem de ser igual ao **limite**.
>
> Ajuste para o limite conhecido $\frac{\sen u}{u} \to 1$. Dentro do seno há $3x$, então ponha $3x$ embaixo também:
>
> $$
> \frac{\sen 3x}{x} = 3 \cdot \frac{\sen 3x}{3x}
> $$
>
> Com $x$ indo a 0:
>
> $$
> 3 \cdot 1 = 3
> $$
>
> Então escolha **$f(0) = 3$**.
>
> Confira com $x = 0,01$: $\frac{\sen 0,03}{0,01} \approx 2,9996$.

## Difícil

**11.** Ache $a$ e $b$ para $f$ ser contínua em todo lugar: $f(x) = \begin{cases} 2, & x \le -1 \\ ax + b, & -1 < x < 3 \\ -2, & x \ge 3 \end{cases}$

> [!resposta] Ver a resolução
>
> Os três pedaços são contínuos por dentro. O risco está nas duas emendas, em $x = -1$ e em $x = 3$.
>
> **Emenda em $-1$.** À esquerda a altura é 2. A reta tem de chegar a 2 também:
>
> $$
> a \cdot (-1) + b = 2 \quad \Rightarrow \quad -a + b = 2
> $$
>
> **Emenda em $3$.** À direita a altura é $-2$:
>
> $$
> a \cdot 3 + b = -2 \quad \Rightarrow \quad 3a + b = -2
> $$
>
> Subtraia a primeira da segunda, e o $b$ some:
>
> $$
> (3a + b) - (-a + b) = -2 - 2
> $$
>
> $$
> 4a = -4 \quad \Rightarrow \quad a = -1
> $$
>
> Volte à primeira: $-(-1) + b = 2$, então $b = 1$.
>
> A reta é $y = -x + 1$. Confira: em $-1$ ela vale $2$, e em $3$ vale $-2$.

**12.** Use bissecção para achar a raiz de $x^3 + x - 1$ entre 0 e 1, com dois cortes.

> [!resposta] Ver a resolução
>
> Seja $f(x) = x^3 + x - 1$. Já sabemos que $f(0) = -1$ e $f(1) = 1$: o zero está entre 0 e 1. Bissecção é cortar ao meio e ficar com a metade onde o sinal **troca**.
>
> **Primeiro corte**, no meio de 0 e 1:
>
> $$
> f(0,5) = 0,125 + 0,5 - 1 = -0,375
> $$
>
> Negativo. Em 1 é positivo, então a troca está entre $0,5$ e $1$.
>
> **Segundo corte**, no meio de $0,5$ e $1$:
>
> $$
> f(0,75) \approx 0,422 + 0,75 - 1 = 0,172
> $$
>
> Positivo. Em $0,5$ é negativo, então a troca está entre $0,5$ e $0,75$.
>
> Com dois cortes, o intervalo passou de tamanho 1 para $0,25$. O palpite é o meio, $0,625$, com erro de no máximo $0,125$.
>
> O valor certo é $0,682\ldots$, que está mesmo lá dentro.

**13.** $f(x) = \dfrac{1}{x}$ vale $-1$ em $x = -1$ e $1$ em $x = 1$. Então passa por zero no meio?

> [!resposta] Ver a resolução
>
> O teorema do valor intermediário tem uma condição: a função precisa ser contínua no intervalo **inteiro**, de $-1$ a $1$.
>
> Veja em $x = 0$: $\frac{1}{0}$ não existe. Há uma quebra bem no meio do caminho. O teorema não pode ser usado.
>
> E de fato ela não passa pelo zero. Chegando a 0 pela esquerda, desce: $\frac{1}{-0,01} = -100$. Logo depois do 0, já está no alto: $\frac{1}{0,01} = 100$.
>
> Além disso, $\frac{1}{x} = 0$ pediria $1 = 0$, que é impossível. Resposta: **não**.

**14.** Mostre que $\cos x = x$ tem solução.

> [!resposta] Ver a resolução
>
> Passe tudo para um lado, para a pergunta virar “onde dá zero?”:
>
> $$
> g(x) = \cos x - x
> $$
>
> Cosseno e $x$ são contínuos, então $g$ também é. Procure dois pontos com sinais diferentes:
>
> $$
> g(0) = \cos 0 - 0 = 1
> $$
>
> $$
> g\left(\frac{\pi}{2}\right) = \cos\frac{\pi}{2} - \frac{\pi}{2} = 0 - 1,57 = -1,57
> $$
>
> Começa positiva e termina negativa, sem quebra no meio. Logo, passa pelo zero. Onde $g(x) = 0$, vale $\cos x = x$.
>
> Há solução entre $0$ e $\frac{\pi}{2}$.
>
> Confira com a calculadora em radianos: $\cos 0,739 \approx 0,739$.

**15.** Existe agora, na linha do Equador, um par de pontos opostos com a mesma temperatura. Por quê?

> [!resposta] Ver a resolução
>
> Escolha um ponto $P$ do Equador e chame de $P'$ o ponto do outro lado do mundo. Olhe a diferença de temperatura entre eles:
>
> $$
> D(P) = T(P) - T(P')
> $$
>
> Se $D(P) = 0$, já achamos o par. Senão, suponha que seja positiva, por exemplo $D(P) = 5$.
>
> Agora ande meia volta, de $P$ até $P'$. O oposto de $P'$ é $P$, então os dois trocam de papel:
>
> $$
> D(P') = T(P') - T(P) = -D(P) = -5
> $$
>
> Começou em $5$ e terminou em $-5$. A temperatura muda aos poucos de um lugar ao vizinho, então $D$ é contínua.
>
> Para ir de $5$ a $-5$ sem pular, $D$ passou por **zero**. Nesse lugar, $T(P) = T(P')$: os dois pontos opostos têm a mesma temperatura.

## Muito difícil

**16.** $f(x) = x$ se $x$ é racional, e $f(x) = 0$ se é irracional. Onde ela é contínua?

> [!resposta] Ver a resolução
>
> Perto de qualquer número há racionais e irracionais, sempre misturados. Então teste o que acontece ao chegar perto de um ponto $a$ por cada tipo.
>
> **Por racionais**, $f(x) = x$, e os valores vão para $a$.
>
> **Por irracionais**, $f(x) = 0$, e os valores vão para $0$.
>
> O limite só existe se os dois caminhos levam ao mesmo lugar:
>
> $$
> a = 0
> $$
>
> Em qualquer $a \ne 0$, os valores ficam pulando entre perto de $a$ e zero. Não há limite, e ela não é contínua.
>
> Em $a = 0$, os dois caminhos vão para 0, e $f(0) = 0$. As três perguntas têm resposta boa.
>
> Outro jeito de ver: $\lvert f(x) \rvert \le \lvert x \rvert$ sempre, então perto de 0 a função é espremida para 0.
>
> Ela é contínua **só em zero**. Um ponto só!

**17.** Mostre que todo polinômio de grau ímpar tem pelo menos uma raiz real.

> [!resposta] Ver a resolução
>
> Veja o que acontece longe do centro, com um exemplo: $p(x) = x^3 - 50x^2 - 9$. Ponha o maior grau em evidência:
>
> $$
> p(x) = x^3\left(1 - \frac{50}{x} - \frac{9}{x^3}\right)
> $$
>
> Com $x$ enorme, para qualquer lado, o parêntese fica perto de 1. Então o sinal de $p$ é o sinal de $x^3$.
>
> Em geral, com grau ímpar $n$, o sinal é o de $a \cdot x^n$. E expoente ímpar **mantém** o sinal do $x$: $(-10)^3 = -1000$ e $10^3 = 1000$. Então, longe, um lado é positivo e o outro é negativo.
>
> Há um ponto com valor negativo e outro com valor positivo. Polinômio é contínuo, então ele passa pelo zero entre os dois. Essa é a raiz.
>
> Com grau par isso falha: $(-10)^2 = 100$ e $10^2 = 100$, do mesmo lado. É por isso que $x^2 + 1$ pode não ter raiz.

**18.** $f$ é contínua em $[0, 1]$, e todos os valores dela estão em $[0, 1]$. Mostre que existe $c$ com $f(c) = c$.

> [!resposta] Ver a resolução
>
> $f(c) = c$ é o mesmo que $f(c) - c = 0$. Isso vira uma pergunta sobre zeros. Chame:
>
> $$
> g(x) = f(x) - x
> $$
>
> $g$ é contínua, porque $f$ e $x$ são. Olhe as pontas, lembrando que todo valor de $f$ está entre 0 e 1.
>
> Em 0:
>
> $$
> g(0) = f(0) - 0 = f(0) \ge 0
> $$
>
> Em 1:
>
> $$
> g(1) = f(1) - 1 \le 0
> $$
>
> Se alguma delas for exatamente zero, a própria ponta é o $c$. Senão, $g$ começa positiva e termina negativa, e passa pelo zero no meio do caminho.
>
> Nos dois casos existe $c$ com $g(c) = 0$, ou seja, $f(c) = c$.
>
> Veja um exemplo: $f(x) = \cos x$ leva $[0, 1]$ para dentro de $[0, 1]$, e o ponto é $c \approx 0,739$, do exercício 14.
>
> Mexa o café: pelo mesmo tipo de teorema, algum ponto da superfície volta ao lugar de antes.

**19.** Quantos cortes de bissecção bastam para achar uma raiz em um intervalo de tamanho 4 com erro menor que $10^{-6}$?

> [!resposta] Ver a resolução
>
> Cada corte divide o tamanho por 2. Começando em 4:
>
> $$
> 4 \to 2 \to 1 \to 0,5 \to \cdots
> $$
>
> Depois de $n$ cortes, o tamanho é $\frac{4}{2^n}$. A raiz está dentro, então o erro é no máximo esse. Queremos:
>
> $$
> \frac{4}{2^n} < 10^{-6}
> $$
>
> Multiplique por $2^n$ e por $10^6$:
>
> $$
> 2^n > 4 \cdot 10^6 = 4.000.000
> $$
>
> O $n$ está no expoente. Tire o logaritmo:
>
> $$
> n > \frac{\log 4.000.000}{\log 2} \approx \frac{6,602}{0,301} \approx 21,93
> $$
>
> Número de cortes é inteiro. Arredonde para cima: **22** cortes.
>
> Confira: $2^{21} = 2.097.152$ ainda é pouco, e $2^{22} = 4.194.304$ já passa de 4 milhões.

**20.** Uma mesa quadrada de 4 pernas iguais balança em um chão torto. Mostre que basta girá-la para firmar.

> [!resposta] Ver a resolução
>
> Chame as pernas de A, B, C e D, na ordem. A e C são opostas, B e D também. Em um chão torto, três pernas sempre tocam, e no máximo uma fica no ar.
>
> Para cada ângulo $\theta$ de giro, meça a folga de cada perna até o chão. Some em cada par e subtraia:
>
> $$
> h = (\text{folgas de A e C}) - (\text{folgas de B e D})
> $$
>
> Se uma perna de A ou C está no ar, $h$ é positivo. Se é de B ou D, $h$ é negativo. Se $h = 0$, nenhuma está no ar.
>
> Agora gire $90°$. A perna A vai para o lugar de B, B para o de C, e assim por diante. Os dois pares trocam de lugar:
>
> $$
> h(\theta + 90°) = -h(\theta)
> $$
>
> O chão é torto, mas sem degraus, então $h$ muda aos poucos: é contínua.
>
> Ela foi de um valor ao oposto dele sem pular. No caminho passou por **zero**. Nesse ângulo, as quatro pernas tocam o chão.
>
> A mesa fica firme, mas pode ficar inclinada.

## Errou algum? Volte aqui

- **1, 2, 6, 10, 11 e 16:** [Continuidade de uma função](/conceitos/funcao-continua)
- **3, 4 e 7:** [Tipos de descontinuidade](/conceitos/tipos-de-descontinuidade)
- **5, 8, 12, 13, 14, 15, 17, 18, 19 e 20:** [Teorema do valor intermediário](/conceitos/teorema-do-valor-intermediario)
- **9:** [Teorema de Weierstrass: máximo e mínimo garantidos](/conceitos/teorema-de-weierstrass)
