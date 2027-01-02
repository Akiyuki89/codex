> [!analogia] O retrato falado
>
> Um polinômio de Taylor é um retrato falado da função. Com a altura e a inclinação, você tem um rabisco. Com a curvatura, já lembra a pessoa. A cada derivada a mais, fica mais parecido, principalmente **perto do ponto** em que o desenhista estava.

```figura
titulo: O retrato melhora a cada termo
plano: -4.2 4.2 -2.4 2.4
altura: 240
controle: g 1 9 3 2
leitura: grau {g}
curva neutro: sen(x)
curva verde: soma((-1)^k*x^(2*k+1)/gama(2*k+2),0,(g-1)/2)
```

## Um exercício feito do começo ao fim

Um polinômio de Taylor copia a função em um ponto: a altura, a inclinação, a curvatura, e assim por diante. A receita de cada termo é a derivada no ponto dividida pelo fatorial.

Ache o polinômio de grau 3 de $f(x) = \ln(1 + x)$ em torno de 0 e use-o para estimar $\ln 1,2$.

```conta
As derivadas em $x = 0$
f(x) = \ln(1 + x) \; \to \; f(0) = 0 | a altura: $\ln 1 = 0$
f'(x) = (1 + x)^{-1} \; \to \; f'(0) = 1 | a derivada do log é 1 sobre o de dentro
f''(x) = -(1 + x)^{-2} \; \to \; f''(0) = -1 | regra da potência: o $-1$ desce
f'''(x) = 2(1 + x)^{-3} \; \to \; f'''(0) = 2 | o $-2$ desce: $(-1) \cdot (-2) = 2$
```

```conta
Montar e usar
P(x) = f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \frac{f'''(0)}{3!}x^3 | a receita: derivada sobre fatorial
P(x) = 0 + x - \frac{x^2}{2} + \frac{2x^3}{6} | troque os quatro números; $2! = 2$ e $3! = 6$
P(x) = x - \frac{x^2}{2} + \frac{x^3}{3} | $\frac{2}{6} = \frac{1}{3}$
P(0,2) = 0,2 - \frac{0,04}{2} + \frac{0,008}{3} | $\ln 1,2 = \ln(1 + 0,2)$, então $x = 0,2$
P(0,2) = 0,2 - 0,02 + 0,00267 = 0,18267 | faça as três contas
```

A calculadora responde $\ln 1,2 \approx 0,18232$. O erro é de $0,00035$. Ele é menor que o próximo termo da série, $\frac{0,2^4}{4} = 0,0004$, como deve ser quando os sinais se alternam.

## Fácil

**1.** Escreva os quatro primeiros termos de $e^x$ como série.

> [!resposta] Ver a resolução
>
> A receita de Maclaurin: cada termo é a derivada em 0, dividida pelo fatorial, vezes a potência.
>
> $$
> f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \frac{f'''(0)}{3!}x^3 + \cdots
> $$
>
> A derivada de $e^x$ é sempre $e^x$, e $e^0 = 1$. Então todas as derivadas em 0 valem **1**. Os fatoriais são $2! = 2$ e $3! = 3 \cdot 2 = 6$:
>
> $$
> 1 + x + \frac{x^2}{2} + \frac{x^3}{6} + \cdots
> $$
>
> Confira em $x = 0,1$: $1 + 0,1 + 0,005 + 0,000167 = 1,105167$, e $e^{0,1} \approx 1,105171$.

**2.** Escreva $\dfrac{1}{1 - 3x}$ como série. Onde vale?

> [!resposta] Ver a resolução
>
> A série geométrica é a base:
>
> $$
> \frac{1}{1 - u} = 1 + u + u^2 + u^3 + \cdots, \quad \lvert u \rvert < 1
> $$
>
> Aqui o de baixo é $1 - 3x$. Então $u = 3x$. Troque em todo lugar:
>
> $$
> 1 + (3x) + (3x)^2 + (3x)^3 + \cdots
> $$
>
> A potência pega o 3 também: $(3x)^2 = 9x^2$ e $(3x)^3 = 27x^3$.
>
> $$
> 1 + 3x + 9x^2 + 27x^3 + \cdots
> $$
>
> **Onde vale:** a condição também troca. $\lvert 3x \rvert < 1$, ou $\lvert x \rvert < \frac{1}{3}$.
>
> Confira em $x = 0,1$: $\frac{1}{0,7} \approx 1,4286$, e $1 + 0,3 + 0,09 + 0,027 = 1,417$. Faltam os termos seguintes.

**3.** $f(0) = 2$, $f'(0) = 5$ e $f''(0) = -4$. Escreva o polinômio de Taylor de grau 2.

> [!resposta] Ver a resolução
>
> O polinômio de grau 2 usa a altura, a inclinação e a curvatura:
>
> $$
> P(x) = f(0) + f'(0)x + \frac{f''(0)}{2!}x^2
> $$
>
> Troque os três números dados, com $2! = 2$:
>
> $$
> P(x) = 2 + 5x + \frac{-4}{2}x^2
> $$
>
> $$
> P(x) = 2 + 5x - 2x^2
> $$
>
> Confira derivando. $P(0) = 2$. $P'(x) = 5 - 4x$, e $P'(0) = 5$. $P''(x) = -4$. Os três bateram, e é para isso que serve dividir por 2.

**4.** Qual é o raio de convergência de $\displaystyle\sum \frac{x^n}{7^n}$?

> [!resposta] Ver a resolução
>
> Junte a potência:
>
> $$
> \frac{x^n}{7^n} = \left(\frac{x}{7}\right)^n
> $$
>
> É uma geométrica com razão $\frac{x}{7}$. Ela converge quando a razão é menor que 1 em tamanho:
>
> $$
> \left\lvert \frac{x}{7} \right\rvert < 1 \quad \Rightarrow \quad \lvert x \rvert < 7
> $$
>
> O **raio** é a distância do centro até onde a série para de funcionar. O centro é 0, então o raio é **7**.
>
> Confira dos dois lados. Em $x = 6$, os termos são $\left(\frac{6}{7}\right)^n$, que encolhem. Em $x = 8$, são $\left(\frac{8}{7}\right)^n$, que crescem.

**5.** Estime $\operatorname{sen}(0,1)$ com dois termos.

> [!resposta] Ver a resolução
>
> A série do seno só tem potências ímpares, com sinais alternados:
>
> $$
> \sen x = x - \frac{x^3}{3!} + \frac{x^5}{5!} - \cdots
> $$
>
> Use os dois primeiros, com $x = 0,1$ (em radianos) e $3! = 6$:
>
> $$
> 0,1 - \frac{0,1^3}{6} = 0,1 - \frac{0,001}{6}
> $$
>
> $$
> = 0,1 - 0,000167 = 0,099833
> $$
>
> O próximo termo, $\frac{0,1^5}{120}$, vale menos de $0,0000001$. Por isso o resultado já é igual ao da calculadora nas 6 casas.

## Médio

**6.** Escreva $e^{-x^2}$ como série, com quatro termos.

> [!resposta] Ver a resolução
>
> Derivar $e^{-x^2}$ várias vezes daria muito trabalho. Use a série pronta de $e^u$:
>
> $$
> e^u = 1 + u + \frac{u^2}{2} + \frac{u^3}{6} + \cdots
> $$
>
> Troque $u$ por $-x^2$. Faça as potências com cuidado no sinal:
>
> $(-x^2)^2 = x^4$: expoente par, o menos some.
>
> $(-x^2)^3 = -x^6$: expoente ímpar, o menos fica.
>
> $$
> e^{-x^2} = 1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6} + \cdots
> $$
>
> Confira em $x = 0,1$: $1 - 0,01 + 0,00005 = 0,99005$, e a calculadora dá $e^{-0,01} \approx 0,99005$.

**7.** Ache o raio de convergência de $\displaystyle\sum \frac{x^n}{n!}$.

> [!resposta] Ver a resolução
>
> Teste da razão, com módulo. O termo seguinte dividido pelo atual:
>
> $$
> \frac{\lvert x \rvert^{n+1}}{(n + 1)!} \cdot \frac{n!}{\lvert x \rvert^n}
> $$
>
> Corte: sobra um $\lvert x \rvert$ em cima e um $(n + 1)$ embaixo.
>
> $$
> = \frac{\lvert x \rvert}{n + 1}
> $$
>
> O $x$ é fixo, mesmo que seja grande, e o $n$ cresce sem parar. O limite é **0**, menor que 1, para qualquer $x$.
>
> Converge **sempre**: o raio é infinito. É a série de $e^x$.
>
> Confira com $x = 50$: no começo os termos crescem, mas a partir de $n = 50$ a razão é menor que 1, e eles começam a cair.

**8.** Ache Taylor de grau 2 de $\sqrt{x}$ em torno de 4.

> [!resposta] Ver a resolução
>
> Em torno de 4, a receita usa $(x - 4)$ no lugar de $x$:
>
> $$
> f(4) + f'(4)(x - 4) + \frac{f''(4)}{2}(x - 4)^2
> $$
>
> Derive, com $f(x) = x^{1/2}$, e troque $x$ por 4:
>
> $$
> f(4) = \sqrt{4} = 2
> $$
>
> $$
> f'(x) = \frac{1}{2}x^{-1/2} = \frac{1}{2\sqrt{x}} \quad \Rightarrow \quad f'(4) = \frac{1}{4}
> $$
>
> $$
> f''(x) = -\frac{1}{4}x^{-3/2} \quad \Rightarrow \quad f''(4) = -\frac{1}{4 \cdot 8} = -\frac{1}{32}
> $$
>
> porque $4^{3/2} = (\sqrt{4})^3 = 8$. Divida a última por 2: $-\frac{1}{64}$.
>
> $$
> 2 + \frac{x - 4}{4} - \frac{(x - 4)^2}{64}
> $$
>
> Confira com $x = 4,1$: $2 + 0,025 - 0,000156 = 2,024844$, e $\sqrt{4,1} \approx 2,024846$.

**9.** $\displaystyle\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$, com série.

> [!resposta] Ver a resolução
>
> Direto dá $\frac{1 - 1 - 0}{0} = \frac{0}{0}$. Em vez de L'Hôpital, escreva a série de $e^x$ e veja o que se cancela:
>
> $$
> e^x - 1 - x = \left(1 + x + \frac{x^2}{2} + \frac{x^3}{6} + \cdots\right) - 1 - x
> $$
>
> O $1$ e o $x$ vão embora:
>
> $$
> = \frac{x^2}{2} + \frac{x^3}{6} + \cdots
> $$
>
> Divida cada termo por $x^2$:
>
> $$
> \frac{1}{2} + \frac{x}{6} + \cdots
> $$
>
> Com $x$ indo a 0, tudo o que tem $x$ some. O limite é **$\frac{1}{2}$**.
>
> Confira com $x = 0,1$: $\frac{1,105171 - 1,1}{0,01} = 0,517$, e a série prevê $\frac{1}{2} + \frac{0,1}{6} \approx 0,517$.

**10.** Derive a série de $\dfrac{1}{1 - x}$ para achar a de $\dfrac{1}{(1 - x)^2}$.

> [!resposta] Ver a resolução
>
> Dentro do intervalo em que a série vale, dá para derivar **termo a termo**. Parta da geométrica:
>
> $$
> \frac{1}{1 - x} = 1 + x + x^2 + x^3 + x^4 + \cdots
> $$
>
> **Lado esquerdo.** É $(1 - x)^{-1}$. O $-1$ desce, e o miolo dá outro $-1$:
>
> $$
> (-1)(1 - x)^{-2} \cdot (-1) = \frac{1}{(1 - x)^2}
> $$
>
> **Lado direito.** O 1 some, $x$ vira 1, $x^2$ vira $2x$, $x^3$ vira $3x^2$:
>
> $$
> \frac{1}{(1 - x)^2} = 1 + 2x + 3x^2 + 4x^3 + \cdots
> $$
>
> Vale para $\lvert x \rvert < 1$.
>
> Confira em $x = 0,5$. Esquerda: $\frac{1}{0,25} = 4$. Direita, com 6 termos: $1 + 1 + 0,75 + 0,5 + 0,3125 + 0,1875 = 3,75$. Está indo para 4.

## Difícil

**11.** Ache o intervalo de convergência de $\displaystyle\sum_{n=1}^{\infty} \frac{(x - 3)^n}{n\,2^n}$.

> [!resposta] Ver a resolução
>
> O centro é 3, por causa do $(x - 3)$. Teste da razão:
>
> $$
> \frac{\lvert x - 3 \rvert^{n+1}}{(n + 1)2^{n+1}} \cdot \frac{n\,2^n}{\lvert x - 3 \rvert^n} = \frac{\lvert x - 3 \rvert}{2} \cdot \frac{n}{n + 1}
> $$
>
> $\frac{n}{n + 1}$ vai a 1. O limite é $\frac{\lvert x - 3 \rvert}{2}$, e tem de ser menor que 1:
>
> $$
> \lvert x - 3 \rvert < 2 \quad \Rightarrow \quad 1 < x < 5
> $$
>
> **Nas pontas** o teste dá 1 e não decide. Troque o $x$ e olhe cada uma.
>
> Em $x = 5$: $\frac{2^n}{n\,2^n} = \frac{1}{n}$. É a harmônica: **diverge**.
>
> Em $x = 1$: $\frac{(-2)^n}{n\,2^n} = \frac{(-1)^n}{n}$. Alternada, com termos descendo a zero: **converge**.
>
> O 1 entra e o 5 não. Intervalo: $[1, 5[$.

**12.** Calcule $\displaystyle\int_0^1 e^{-x^2}\, dx$ com 4 termos da série.

> [!resposta] Ver a resolução
>
> $e^{-x^2}$ não tem antiderivada com as funções comuns. Mas a série dela é feita de potências, e potência se integra. Do exercício 6:
>
> $$
> \int_0^1 \left(1 - x^2 + \frac{x^4}{2} - \frac{x^6}{6}\right) dx
> $$
>
> Integre termo a termo. O expoente sobe 1 e divide:
>
> $$
> \left[x - \frac{x^3}{3} + \frac{x^5}{10} - \frac{x^7}{42}\right]_0^1
> $$
>
> porque $2 \cdot 5 = 10$ e $6 \cdot 7 = 42$. Em 1, todas as potências valem 1. Em 0, tudo é 0.
>
> $$
> 1 - \frac{1}{3} + \frac{1}{10} - \frac{1}{42}
> $$
>
> $$
> \approx 1 - 0,3333 + 0,1 - 0,0238 = 0,7429
> $$
>
> O valor real é $0,7468$. O erro, $0,004$, é menor que o próximo termo: $\frac{1}{24 \cdot 9} \approx 0,0046$.

**13.** Quanto vale $1 - \dfrac{1}{3} + \dfrac{1}{5} - \dfrac{1}{7} + \cdots$?

> [!resposta] Ver a resolução
>
> Os números de baixo são ímpares e os sinais se alternam. Isso lembra a série do arco tangente. De onde ela vem? Da geométrica com $-x^2$:
>
> $$
> \frac{1}{1 + x^2} = 1 - x^2 + x^4 - x^6 + \cdots
> $$
>
> Integre os dois lados. O da esquerda é o arco tangente:
>
> $$
> \arctg x = x - \frac{x^3}{3} + \frac{x^5}{5} - \frac{x^7}{7} + \cdots
> $$
>
> Agora ponha $x = 1$. Todas as potências viram 1, e aparece a soma pedida:
>
> $$
> 1 - \frac{1}{3} + \frac{1}{5} - \frac{1}{7} + \cdots = \arctg 1
> $$
>
> Que ângulo tem tangente 1? É $45°$, ou $\frac{\pi}{4}$.
>
> A soma vale **$\frac{\pi}{4} \approx 0,785$**.
>
> (Em $x = 1$ a série ainda converge, por ser alternada. Um teorema de Abel garante que o valor é esse mesmo.)
>
> Confira com 4 termos: $1 - 0,333 + 0,2 - 0,143 = 0,724$. Com o quinto, $0,835$. Ela vai e volta em torno de $0,785$.

**14.** Qual é a 6ª derivada de $f(x) = \cos(x^2)$ em zero? E a 4ª?

> [!resposta] Ver a resolução
>
> Derivar $\cos(x^2)$ seis vezes seria um pesadelo. Use a série do cosseno e troque $x$ por $x^2$:
>
> $$
> \cos u = 1 - \frac{u^2}{2} + \frac{u^4}{24} - \cdots
> $$
>
> $$
> \cos(x^2) = 1 - \frac{x^4}{2} + \frac{x^8}{24} - \cdots
> $$
>
> A receita de Taylor diz que o número na frente de $x^n$ é $\frac{f^{(n)}(0)}{n!}$. Leia ao contrário:
>
> $$
> f^{(n)}(0) = n! \cdot (\text{número na frente de } x^n)
> $$
>
> **6ª derivada.** Não há termo com $x^6$. O número é 0, e a derivada também: **0**.
>
> **4ª derivada.** O número na frente de $x^4$ é $-\frac{1}{2}$, e $4! = 24$:
>
> $$
> 24 \cdot \left(-\frac{1}{2}\right) = -12
> $$
>
> A 4ª derivada em zero é **$-12$**.

**15.** Com quantos termos de $e = 1 + 1 + \frac{1}{2!} + \cdots$ o erro fica abaixo de $0,0001$?

> [!resposta] Ver a resolução
>
> A série é $e = \frac{1}{0!} + \frac{1}{1!} + \frac{1}{2!} + \cdots$. Parando em $\frac{1}{n!}$, o que fica de fora é:
>
> $$
> \frac{1}{(n + 1)!} + \frac{1}{(n + 2)!} + \cdots
> $$
>
> Há um limite pronto para esse resto: ele é menor que $\frac{3}{(n + 1)!}$, porque $e < 3$. Queremos isso abaixo de $0,0001$. Teste:
>
> $n = 5$: $\frac{3}{6!} = \frac{3}{720} \approx 0,0042$. Ainda não.
>
> $n = 6$: $\frac{3}{7!} = \frac{3}{5040} \approx 0,0006$. Ainda não.
>
> $n = 7$: $\frac{3}{8!} = \frac{3}{40320} \approx 0,00007$. **Agora sim.**
>
> Indo de $\frac{1}{0!}$ a $\frac{1}{7!}$, são **8 termos** (o zero conta).
>
> Confira: a soma dos 8 é $2,718254$, e $e \approx 2,718282$. O erro é $0,00003$.

## Muito difícil

**16.** Quanto vale $\displaystyle\sum_{n=1}^{\infty} \frac{n^2}{2^n}$?

> [!resposta] Ver a resolução
>
> A ideia é fazer aparecer $n$ e $n^2$ derivando. Parta da geométrica:
>
> $$
> \sum x^n = \frac{1}{1 - x}
> $$
>
> **Primeira vez.** Derivar faz descer um $n$: $nx^{n-1}$. Multiplique por $x$, para devolver o expoente:
>
> $$
> \sum nx^n = x \cdot \frac{1}{(1 - x)^2} = \frac{x}{(1 - x)^2}
> $$
>
> **Segunda vez.** Derive de novo, agora com a regra do quociente:
>
> $$
> \frac{(1 - x)^2 + 2x(1 - x)}{(1 - x)^4} = \frac{(1 - x) + 2x}{(1 - x)^3} = \frac{1 + x}{(1 - x)^3}
> $$
>
> No meio, cortou-se um $(1 - x)$. Multiplique por $x$:
>
> $$
> \sum n^2x^n = \frac{x(1 + x)}{(1 - x)^3}
> $$
>
> **Ponha $x = \frac{1}{2}$**, porque $\frac{n^2}{2^n} = n^2\left(\frac{1}{2}\right)^n$:
>
> $$
> \frac{0,5 \cdot 1,5}{0,5^3} = \frac{0,75}{0,125} = 6
> $$
>
> A soma vale **6**.
>
> Confira: os 5 primeiros são $0,5 + 1 + 1,125 + 1 + 0,781 = 4,41$. Com 10 termos, $5,86$.

**17.** Resolva $y' = y$, $y(0) = 1$, supondo $y = \sum a_n x^n$.

> [!resposta] Ver a resolução
>
> Suponha que a solução seja um polinômio sem fim, com números desconhecidos na frente:
>
> $$
> y = a_0 + a_1x + a_2x^2 + a_3x^3 + \cdots
> $$
>
> Derive termo a termo:
>
> $$
> y' = a_1 + 2a_2x + 3a_3x^2 + 4a_4x^3 + \cdots
> $$
>
> A equação diz $y' = y$. Duas séries são iguais quando os números na frente de cada potência são iguais. Compare:
>
> Sem $x$: $a_1 = a_0$
>
> Com $x$: $2a_2 = a_1$
>
> Com $x^2$: $3a_3 = a_2$
>
> Cada um é o anterior dividido pelo número da vez. E $y(0) = 1$ diz que $a_0 = 1$:
>
> $$
> a_1 = 1 \qquad a_2 = \frac{1}{2} \qquad a_3 = \frac{1}{2 \cdot 3} = \frac{1}{6}
> $$
>
> São os fatoriais: $a_n = \frac{1}{n!}$.
>
> $$
> y = 1 + x + \frac{x^2}{2} + \frac{x^3}{6} + \cdots = e^x
> $$
>
> A série descobriu a função sozinha. Confira: a derivada de $e^x$ é $e^x$, e $e^0 = 1$.

**18.** $\displaystyle\lim_{x \to 0} \frac{\operatorname{sen}(\tg x) - \tg(\operatorname{sen} x)}{x^7}$ é famoso por ser terrível. Por que L'Hôpital é uma má ideia, e o que fazer?

> [!resposta] Ver a resolução
>
> O de baixo é $x^7$, e L'Hôpital precisaria derivar **7 vezes**. Em cima há uma função dentro da outra, e cada derivada, com produto e cadeia, multiplica o número de termos. Seriam centenas ou milhares.
>
> Com séries, tudo vira multiplicação de polinômios. As peças:
>
> $$
> \sen x = x - \frac{x^3}{6} + \frac{x^5}{120} - \frac{x^7}{5040} + \cdots
> $$
>
> $$
> \tg x = x + \frac{x^3}{3} + \frac{2x^5}{15} + \frac{17x^7}{315} + \cdots
> $$
>
> Ponha uma dentro da outra e guarde só até $x^7$. Os resultados:
>
> $$
> \sen(\tg x) = x + \frac{x^3}{6} - \frac{x^5}{40} - \frac{55x^7}{1008} + \cdots
> $$
>
> $$
> \tg(\sen x) = x + \frac{x^3}{6} - \frac{x^5}{40} - \frac{107x^7}{5040} + \cdots
> $$
>
> Os três primeiros termos são **iguais** e se cancelam. É por isso que o limite precisa de $x^7$. Sobra:
>
> $$
> -\frac{55}{1008} + \frac{107}{5040} = \frac{-275 + 107}{5040} = -\frac{168}{5040} = -\frac{1}{30}
> $$
>
> O limite é **$-\frac{1}{30}$**.
>
> Com $x = 0,1$, a conta no computador dá cerca de $-0,033$. A diferença entre as duas funções ali é de $0,000000003$.

**19.** Mostre que $e$ é irracional.

> [!resposta] Ver a resolução
>
> Prove por contradição. Suponha que $e$ seja uma fração de inteiros positivos, $e = \frac{p}{q}$. Parta da série:
>
> $$
> e = 1 + \frac{1}{1!} + \frac{1}{2!} + \cdots + \frac{1}{q!} + \frac{1}{(q + 1)!} + \cdots
> $$
>
> Multiplique tudo por $q!$ e olhe três pedaços.
>
> **O lado esquerdo:** $q! \cdot \frac{p}{q}$. O $q$ corta com o do fatorial: é um **inteiro**.
>
> **Os termos até $\frac{1}{q!}$:** $q!$ dividido por um fatorial menor ou igual é sempre inteiro. Por exemplo, $\frac{5!}{3!} = 20$. A soma deles é um **inteiro**.
>
> **O resto:** inteiro menos inteiro é inteiro, então o que sobra também tem de ser. Veja o tamanho dele:
>
> $$
> \frac{1}{q + 1} + \frac{1}{(q + 1)(q + 2)} + \cdots
> $$
>
> Troque todos os fatores de baixo por $q + 1$, o que só aumenta a soma. Vira uma geométrica:
>
> $$
> < \frac{1}{q + 1} + \frac{1}{(q + 1)^2} + \cdots = \frac{\frac{1}{q + 1}}{1 - \frac{1}{q + 1}} = \frac{1}{q} \le 1
> $$
>
> O resto é maior que 0 e menor que 1. Não existe inteiro entre 0 e 1. **Contradição.**
>
> Logo, $e$ não é fração: é irracional.
>
> Veja com $q = 2$: $2e \approx 5,4366$. Os inteiros somam $2 + 2 + 1 = 5$, e o resto é $0,4366$, entre 0 e $\frac{1}{2}$.

**20.** Euler achou $\sum \frac{1}{n^2} = \frac{\pi^2}{6}$ comparando duas formas de $\frac{\operatorname{sen} x}{x}$. Refaça a ideia.

> [!resposta] Ver a resolução
>
> **Primeira forma, pela série.** Divida a série do seno por $x$:
>
> $$
> \frac{\sen x}{x} = 1 - \frac{x^2}{6} + \frac{x^4}{120} - \cdots
> $$
>
> **Segunda forma, pelas raízes.** $\frac{\sen x}{x}$ é zero em $\pm\pi, \pm 2\pi, \pm 3\pi$, e vale 1 em $x = 0$. Euler o tratou como um polinômio, com um fator para cada par de raízes:
>
> $$
> \left(1 - \frac{x^2}{\pi^2}\right)\left(1 - \frac{x^2}{4\pi^2}\right)\left(1 - \frac{x^2}{9\pi^2}\right)\cdots
> $$
>
> Veja que em $x = \pi$ o primeiro fator zera, e em $x = 0$ tudo vale 1.
>
> **Compare o $x^2$.** Ao multiplicar os fatores, o $x^2$ aparece escolhendo o pedaço com $x^2$ em um deles e o 1 em todos os outros:
>
> $$
> -\frac{1}{\pi^2} - \frac{1}{4\pi^2} - \frac{1}{9\pi^2} - \cdots
> $$
>
> Na primeira forma, o número é $-\frac{1}{6}$. São a mesma função, então:
>
> $$
> \frac{1}{6} = \frac{1}{\pi^2}\left(1 + \frac{1}{4} + \frac{1}{9} + \cdots\right)
> $$
>
> Multiplique por $\pi^2$:
>
> $$
> \sum \frac{1}{n^2} = \frac{\pi^2}{6} \approx 1,645
> $$
>
> Tratar o seno como polinômio precisava de uma justificativa, que só veio cem anos depois. Mas a resposta estava certa.
>
> Confira com 10 termos: a soma dá $1,550$. Com 100, $1,635$.

## Errou algum? Volte aqui

- **4, 7 e 11:** [Séries de potências e raio de convergência](/conceitos/series-de-potencias)
- **2, 10 e 16:** [Derivar e integrar séries](/conceitos/derivar-e-integrar-series)
- **3 e 8:** [Polinômio de Taylor](/conceitos/polinomio-de-taylor)
- **1, 6 e 14:** [Séries de Taylor e Maclaurin](/conceitos/series-de-taylor-e-maclaurin)
- **5, 15 e 19:** [Erro da aproximação de Taylor](/conceitos/erro-da-aproximacao-de-taylor)
- **9, 12, 13, 17, 18 e 20:** [Para que servem as séries](/conceitos/usos-das-series)
