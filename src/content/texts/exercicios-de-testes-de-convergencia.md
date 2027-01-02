> [!analogia] A triagem do hospital
>
> O enfermeiro não faz todos os exames em todo mundo. Ele olha e decide qual fazer. Aqui também: **termos não vão a zero?** Diverge, acabou. **Tem fatorial?** Razão. **Tem sinal alternado?** Leibniz. **Parece $\frac{1}{n^p}$?** Compare. Decida antes de calcular.

## Um exercício feito do começo ao fim

Cada série pede duas coisas: **escolher** o teste olhando a cara do termo, e **fazer** a conta do teste até chegar a um número. Aqui há fatorial e potência de $n$, e isso chama o teste da razão.

$\displaystyle\sum \frac{3^n\, n^2}{n!}$ converge?

```conta
Teste da razão
a_n = \frac{3^n\, n^2}{n!} \qquad a_{n+1} = \frac{3^{n+1}(n + 1)^2}{(n + 1)!} | escreva o termo e o seguinte: $n + 1$ no lugar de cada $n$
\frac{a_{n+1}}{a_n} = \frac{3^{n+1}}{3^n} \cdot \frac{(n + 1)^2}{n^2} \cdot \frac{n!}{(n + 1)!} | divida um pelo outro, juntando os parecidos
\frac{3^{n+1}}{3^n} = 3 | um 3 a mais em cima
\frac{n!}{(n + 1)!} = \frac{1}{n + 1} | $(n + 1)! = (n + 1) \cdot n!$, e o $n!$ corta
\frac{a_{n+1}}{a_n} = \frac{3(n + 1)^2}{n^2(n + 1)} = \frac{3(n + 1)}{n^2} | junte tudo e corte um $(n + 1)$
\frac{3(n + 1)}{n^2} \to 0 | embaixo tem grau 2 e em cima grau 1: o de baixo vence
0 < 1 | limite menor que 1: a série **converge**
```

Confira com os termos de verdade. Para $n = 1, 2, 3, 4$ eles valem $3$, $18$, $40,5$ e $54$: no começo **crescem**. Mas em $n = 10$ já caíram para $1,63$, e em $n = 15$, para $0,0025$. O que decide é o que acontece no fim.

## Fácil

**1.** $\displaystyle\sum \frac{3n^2}{n^2 + 8}$

> [!resposta] Ver a resolução
>
> A primeira pergunta é se os termos vão a zero. Divida em cima e embaixo por $n^2$:
>
> $$
> \frac{3n^2}{n^2 + 8} = \frac{3}{1 + \frac{8}{n^2}} \to \frac{3}{1} = 3
> $$
>
> Vão a 3, e não a zero. Longe no caminho, cada parcela soma quase 3, para sempre.
>
> **Diverge.** Com esse resultado, nenhum outro teste é necessário.

**2.** $\displaystyle\sum \frac{1}{n^2 + 5}$

> [!resposta] Ver a resolução
>
> O termo parece $\frac{1}{n^2}$, uma série $p$ com $p = 2 > 1$, que converge. Falta comparar.
>
> O de baixo é maior, $n^2 + 5 > n^2$. Dividir por um número maior dá um resultado menor:
>
> $$
> 0 < \frac{1}{n^2 + 5} < \frac{1}{n^2}
> $$
>
> Todos os termos são positivos e menores que os de uma soma finita. A soma deles também é finita: **converge**.
>
> O sentido importa. Ser menor que uma série que **converge** serve. Ser menor que uma que diverge não diria nada.

**3.** $\displaystyle\sum \frac{2^n}{n!}$

> [!resposta] Ver a resolução
>
> Há um fatorial: teste da **razão**. Divida o termo seguinte pelo atual:
>
> $$
> \frac{a_{n+1}}{a_n} = \frac{2^{n+1}}{(n + 1)!} \cdot \frac{n!}{2^n}
> $$
>
> Corte. $\frac{2^{n+1}}{2^n} = 2$. E $(n + 1)! = (n + 1) \cdot n!$, então $\frac{n!}{(n + 1)!} = \frac{1}{n + 1}$:
>
> $$
> = \frac{2}{n + 1} \to 0
> $$
>
> Zero é menor que 1: **converge**.
>
> Confira nos termos: $2, 2, 1,33, 0,67, 0,27, 0,09$. Caem cada vez mais rápido. (A soma, começando em $n = 0$, é $e^2$.)

**4.** $\displaystyle\sum \frac{(-1)^n}{\sqrt{n}}$

> [!resposta] Ver a resolução
>
> O $(-1)^n$ faz os sinais se alternarem: menos, mais, menos, mais. O teste de **Leibniz** pede duas coisas da parte sem sinal, $\frac{1}{\sqrt{n}}$.
>
> **Ela desce?** $\sqrt{n + 1} > \sqrt{n}$, então $\frac{1}{\sqrt{n + 1}} < \frac{1}{\sqrt{n}}$. Sim.
>
> **Ela vai a zero?** O de baixo cresce sem parar. Sim.
>
> As duas valem: **converge**.
>
> No desenho, os totais vão e voltam com passos cada vez menores, e se fecham em um ponto.
>
> Sem os sinais, seria $p = \frac{1}{2}$, que diverge. São as trocas de sinal que seguram a soma.

**5.** $\displaystyle\sum \left(\frac{n}{2n + 1}\right)^n$

> [!resposta] Ver a resolução
>
> O termo inteiro está elevado a $n$. O teste da **raiz** tira justamente esse expoente:
>
> $$
> \sqrt[n]{a_n} = \sqrt[n]{\left(\frac{n}{2n + 1}\right)^n} = \frac{n}{2n + 1}
> $$
>
> Ache o limite, dividindo por $n$ em cima e embaixo:
>
> $$
> \frac{1}{2 + \frac{1}{n}} \to \frac{1}{2}
> $$
>
> $\frac{1}{2}$ é menor que 1: **converge**.
>
> O sentido: longe no caminho, o termo se comporta como $\left(\frac{1}{2}\right)^n$, uma geométrica que encolhe.

## Médio

**6.** $\displaystyle\sum_{n=2}^{\infty} \frac{1}{n\ln n}$

> [!resposta] Ver a resolução
>
> O termo é positivo e desce. Dá para trocar a soma por uma área, com o teste da **integral**:
>
> $$
> \int_2^{\infty} \frac{1}{x\ln x}\, dx
> $$
>
> A derivada de $\ln x$ é $\frac{1}{x}$, e ela está ali. Substitua $u = \ln x$, $du = \frac{1}{x}\, dx$:
>
> $$
> \int \frac{du}{u} = \ln u = \ln(\ln x)
> $$
>
> Com $x$ sem parar, $\ln x$ vai a infinito, e $\ln(\ln x)$ também:
>
> $$
> \ln(\ln b) - \ln(\ln 2) \to \infty
> $$
>
> A área é infinita, então a série também é: **diverge**.
>
> Confira a lentidão: em $x = 1.000.000$, $\ln(\ln x) \approx 2,63$. Cresce, mas quase não se vê.

**7.** $\displaystyle\sum \frac{\sqrt{n}}{n^2 + 3}$

> [!resposta] Ver a resolução
>
> Para $n$ grande, o 3 quase não conta. Veja com quem o termo se parece:
>
> $$
> \frac{\sqrt{n}}{n^2} = \frac{n^{1/2}}{n^2} = \frac{1}{n^{3/2}}
> $$
>
> É uma série $p$ com $p = \frac{3}{2} > 1$, que converge.
>
> Agora confirme que os dois andam juntos, dividindo um pelo outro:
>
> $$
> \frac{\sqrt{n}}{n^2 + 3} \cdot n^{3/2} = \frac{n^2}{n^2 + 3} \to 1
> $$
>
> O limite é um número positivo e finito. A comparação no limite diz que as duas séries têm o mesmo destino.
>
> **Converge.**

**8.** $\displaystyle\sum \frac{n^4}{3^n}$

> [!resposta] Ver a resolução
>
> Potência com $n$ no expoente: teste da **razão**.
>
> $$
> \frac{a_{n+1}}{a_n} = \frac{(n + 1)^4}{3^{n+1}} \cdot \frac{3^n}{n^4}
> $$
>
> Junte os parecidos. $\frac{3^n}{3^{n+1}} = \frac{1}{3}$:
>
> $$
> = \left(\frac{n + 1}{n}\right)^4 \cdot \frac{1}{3}
> $$
>
> $\frac{n + 1}{n} = 1 + \frac{1}{n}$, que vai a 1. À quarta, continua indo a 1:
>
> $$
> \to 1 \cdot \frac{1}{3} = \frac{1}{3}
> $$
>
> É menor que 1: **converge**. A exponencial vence qualquer potência.
>
> Confira nos termos: em $n = 3$ vale $3$, em $n = 10$, $0,17$, e em $n = 20$, $0,00005$.

**9.** $\displaystyle\sum \frac{(-1)^n}{n^2}$ converge absolutamente ou só condicionalmente?

> [!resposta] Ver a resolução
>
> A pergunta é: ela converge por força própria ou só por causa das trocas de sinal? Tire os sinais, com o módulo:
>
> $$
> \left\lvert \frac{(-1)^n}{n^2} \right\rvert = \frac{1}{n^2}
> $$
>
> $\sum \frac{1}{n^2}$ é uma série $p$ com $p = 2 > 1$: converge.
>
> Como converge mesmo sem os sinais, a convergência é **absoluta**.
>
> Seria condicional se, sem os sinais, divergisse. É o caso de $\sum \frac{(-1)^n}{n}$.

**10.** $\displaystyle\sum \frac{\cos n}{n^3}$

> [!resposta] Ver a resolução
>
> O cosseno dá valores positivos e negativos sem ordem: $0,54$, $-0,42$, $-0,99$, $-0,65$, $0,28$. Não é mais, menos, mais, menos. Leibniz não serve.
>
> Tire os sinais. O cosseno nunca passa de 1 em tamanho:
>
> $$
> \left\lvert \frac{\cos n}{n^3} \right\rvert = \frac{\lvert \cos n \rvert}{n^3} \le \frac{1}{n^3}
> $$
>
> $\sum \frac{1}{n^3}$ tem $p = 3 > 1$: converge. Então a série sem sinais também converge, por comparação.
>
> E quem converge sem sinais converge com eles. **Converge absolutamente.**

## Difícil

**11.** $\displaystyle\sum \frac{n!}{n^n}$

> [!resposta] Ver a resolução
>
> Há fatorial: teste da **razão**. Escreva o seguinte dividido pelo atual:
>
> $$
> \frac{(n + 1)!}{(n + 1)^{n+1}} \cdot \frac{n^n}{n!}
> $$
>
> Corte. $\frac{(n + 1)!}{n!} = n + 1$. E $(n + 1)^{n+1} = (n + 1) \cdot (n + 1)^n$. O $(n + 1)$ vai embora:
>
> $$
> = \frac{n^n}{(n + 1)^n} = \left(\frac{n}{n + 1}\right)^n
> $$
>
> Vire a fração, para reconhecer o número $e$:
>
> $$
> = \frac{1}{\left(\frac{n + 1}{n}\right)^n} = \frac{1}{\left(1 + \frac{1}{n}\right)^n} \to \frac{1}{e}
> $$
>
> $\frac{1}{e} \approx 0,37$ é menor que 1: **converge**.
>
> Confira nos termos: $1$, $0,5$, $0,222$, $0,094$, $0,038$. A última divisão dá $\frac{0,038}{0,094} \approx 0,41$, perto de $0,37$.

**12.** O teste da razão em $\displaystyle\sum \frac{1}{n^2}$ dá 1. O que isso diz?

> [!resposta] Ver a resolução
>
> Veja a conta. A razão entre o termo seguinte e o atual:
>
> $$
> \frac{1}{(n + 1)^2} \cdot n^2 = \left(\frac{n}{n + 1}\right)^2 \to 1
> $$
>
> Menor que 1, converge. Maior que 1, diverge. **Igual a 1, o teste não decide nada.**
>
> E não decide mesmo. Com $\sum \frac{1}{n}$, a razão também vai a 1:
>
> $$
> \frac{n}{n + 1} \to 1
> $$
>
> e essa diverge. Duas séries com o mesmo resultado no teste e destinos opostos.
>
> Para decidir, use a série $p$: $\frac{1}{n^2}$ tem $p = 2 > 1$, e **converge**.
>
> Em termos feitos só de potências de $n$, a razão sempre dá 1. Nem tente: compare.

**13.** $\displaystyle\sum \frac{(-1)^n n}{n^2 + 1}$: absoluta, condicional ou diverge?

> [!resposta] Ver a resolução
>
> **Com os sinais.** Ela alterna. Confira as duas condições de Leibniz em $\frac{n}{n^2 + 1}$.
>
> Vai a zero? Divida por $n$: $\frac{1}{n + \frac{1}{n}} \to 0$. Sim.
>
> Desce? $\frac{1}{2}, \frac{2}{5}, \frac{3}{10}, \frac{4}{17}$, ou $0,5$, $0,4$, $0,3$, $0,24$. Sim: a derivada de $\frac{x}{x^2 + 1}$ é $\frac{1 - x^2}{(x^2 + 1)^2}$, negativa depois de 1.
>
> Então ela **converge**.
>
> **Sem os sinais.** Para $n$ grande, parece $\frac{n}{n^2} = \frac{1}{n}$. Confirme dividindo:
>
> $$
> \frac{n}{n^2 + 1} \cdot n = \frac{n^2}{n^2 + 1} \to 1
> $$
>
> Tem o mesmo destino da harmônica: **diverge**.
>
> Converge com os sinais e diverge sem eles: a convergência é **condicional**.

**14.** Quantos termos de $\displaystyle\sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{n^2}$ garantem erro menor que $0,01$?

> [!resposta] Ver a resolução
>
> Em série alternada com termos que descem a zero, o total verdadeiro fica sempre entre um total parcial e o seguinte. Por isso o erro é menor que o **primeiro termo que ficou de fora**.
>
> Somando $n$ termos, o próximo é $\frac{1}{(n + 1)^2}$. Queremos:
>
> $$
> \frac{1}{(n + 1)^2} < 0,01 = \frac{1}{100}
> $$
>
> Com frações de 1 em cima, a menor é a de baixo maior:
>
> $$
> (n + 1)^2 > 100 \quad \Rightarrow \quad n + 1 > 10
> $$
>
> $$
> n > 9
> $$
>
> O primeiro inteiro é 10. Com **10 termos**, o erro é menor que $\frac{1}{121} \approx 0,008$.
>
> Confira: a soma de 10 termos é $0,8180$, e o valor exato, $\frac{\pi^2}{12} \approx 0,8225$. A diferença é $0,0045$.

**15.** Para que valores de $p$ converge $\displaystyle\sum_{n=2}^{\infty} \frac{1}{n(\ln n)^p}$?

> [!resposta] Ver a resolução
>
> O termo é positivo e desce, e a derivada de $\ln n$ está ali ao lado: teste da **integral**.
>
> $$
> \int_2^{\infty} \frac{1}{x(\ln x)^p}\, dx
> $$
>
> Substitua $u = \ln x$, com $du = \frac{1}{x}\, dx$. Quando $x$ vai a infinito, $u$ também vai:
>
> $$
> \int_{\ln 2}^{\infty} \frac{1}{u^p}\, du
> $$
>
> É a mesma conta da série $p$. Com $p \ne 1$:
>
> $$
> \left[\frac{u^{1-p}}{1 - p}\right]_{\ln 2}^{\infty}
> $$
>
> Se $p > 1$, o expoente $1 - p$ é negativo, e a parte do infinito vai a zero: área finita. Se $p < 1$, o expoente é positivo: infinita. Com $p = 1$ dá $\ln u$, também infinita.
>
> Converge **só para $p > 1$**.
>
> Por isso $\frac{1}{n\ln n}$ diverge (exercício 6) e $\frac{1}{n(\ln n)^2}$ converge.

## Muito difícil

**16.** $\displaystyle\sum \left(\sqrt[n]{2} - 1\right)$

> [!resposta] Ver a resolução
>
> Escreva a raiz como potência e depois como exponencial:
>
> $$
> \sqrt[n]{2} = 2^{1/n} = e^{\frac{\ln 2}{n}}
> $$
>
> Com $n$ grande, o expoente é pequeno. E para $u$ pequeno, $e^u \approx 1 + u$. Então:
>
> $$
> \sqrt[n]{2} - 1 \approx \frac{\ln 2}{n}
> $$
>
> O termo parece a harmônica. Confirme com a comparação no limite, chamando $u = \frac{\ln 2}{n}$:
>
> $$
> \frac{\sqrt[n]{2} - 1}{\frac{1}{n}} = \ln 2 \cdot \frac{e^u - 1}{u} \to \ln 2 \cdot 1
> $$
>
> O limite é $\ln 2 \approx 0,69$, positivo e finito. Ela tem o mesmo destino de $\sum \frac{1}{n}$: **diverge**.
>
> Repare que os termos vão a zero, porque $\sqrt[n]{2} \to 1$. Não bastou.
>
> Confira com $n = 100$: $1,006956 - 1 = 0,006956$, e $\frac{\ln 2}{100} \approx 0,006931$.

**17.** $\displaystyle\sum_{n=2}^{\infty} \frac{1}{(\ln n)^{\ln n}}$

> [!resposta] Ver a resolução
>
> O $n$ está na base e no expoente, dentro de logaritmos. Reescreva. Todo número positivo $A$ é $e^{\ln A}$:
>
> $$
> (\ln n)^{\ln n} = e^{\ln n \cdot \ln(\ln n)}
> $$
>
> Agora agrupe de outro jeito. $e^{\ln n} = n$:
>
> $$
> = \left(e^{\ln n}\right)^{\ln(\ln n)} = n^{\ln(\ln n)}
> $$
>
> O termo da série é $\frac{1}{n^{\ln(\ln n)}}$. Parece uma série $p$, com um $p$ que **cresce**. Quando ele passa de 2, o termo fica menor que $\frac{1}{n^2}$:
>
> $$
> \ln(\ln n) > 2 \quad \Rightarrow \quad \ln n > e^2 \approx 7,39
> $$
>
> $$
> n > e^{7,39} \approx 1618
> $$
>
> De 1619 em diante, todos os termos são menores que os de $\sum \frac{1}{n^2}$, que converge. Os primeiros mil e poucos somam um número finito, e não mudam o destino.
>
> **Converge.**

**18.** A série $1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \cdots$ vale $\ln 2$. Some na ordem $1 - \frac{1}{2} - \frac{1}{4} + \frac{1}{3} - \frac{1}{6} - \frac{1}{8} + \cdots$. Dá o mesmo?

> [!resposta] Ver a resolução
>
> Agrupe a nova ordem de 3 em 3: um positivo e dois negativos.
>
> $$
> \left(1 - \tfrac{1}{2} - \tfrac{1}{4}\right) + \left(\tfrac{1}{3} - \tfrac{1}{6} - \tfrac{1}{8}\right) + \cdots
> $$
>
> Dentro de cada grupo, junte o positivo com o primeiro negativo, que é a metade dele:
>
> $$
> 1 - \frac{1}{2} = \frac{1}{2} \qquad \frac{1}{3} - \frac{1}{6} = \frac{1}{6}
> $$
>
> A soma vira:
>
> $$
> \frac{1}{2} - \frac{1}{4} + \frac{1}{6} - \frac{1}{8} + \cdots
> $$
>
> Ponha $\frac{1}{2}$ em evidência:
>
> $$
> = \frac{1}{2}\left(1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \cdots\right) = \frac{1}{2}\ln 2
> $$
>
> Deu **metade**! São os mesmos números, todos usados uma vez só, em outra ordem.
>
> Isso só acontece porque a convergência é condicional: sem os sinais ela é a harmônica, que diverge. É o teorema de Riemann. Em série absoluta, a ordem não importa.
>
> Confira os valores: $\ln 2 \approx 0,693$, e os 3 primeiros grupos somam $0,25 + 0,042 + 0,017 = 0,308$, a caminho de $0,347$.

**19.** Se $\sum a_n$ converge e $a_n > 0$, então $\sum a_n^2$ converge? E $\sum \sqrt{a_n}$?

> [!resposta] Ver a resolução
>
> **A de $a_n^2$.** Se $\sum a_n$ converge, os termos vão a zero. Então, de certo ponto em diante, todos ficam abaixo de 1:
>
> $$
> 0 < a_n < 1
> $$
>
> Multiplique por $a_n$, que é positivo:
>
> $$
> a_n^2 < a_n
> $$
>
> Elevar ao quadrado um número menor que 1 diminui: $0,1^2 = 0,01$. Então $\sum a_n^2$ é menor que uma série que converge. **Converge.** Os poucos termos do começo não mudam o destino.
>
> **A de $\sqrt{a_n}$.** A raiz faz o contrário: $\sqrt{0,01} = 0,1$, aumenta. Há risco. Um exemplo que falha é suficiente:
>
> $$
> a_n = \frac{1}{n^2} \quad \Rightarrow \quad \sqrt{a_n} = \frac{1}{n}
> $$
>
> A primeira converge ($p = 2$), e a segunda é a harmônica, que diverge.
>
> Então a resposta é **nem sempre**. Às vezes converge, como com $a_n = \frac{1}{n^4}$, em que a raiz dá $\frac{1}{n^2}$.

**20.** Para que valores de $x$ converge $\displaystyle\sum \frac{n^n x^n}{n!}$?

> [!resposta] Ver a resolução
>
> Teste da razão, com módulo, porque $x$ pode ser negativo:
>
> $$
> \frac{(n + 1)^{n+1}\lvert x \rvert^{n+1}}{(n + 1)!} \cdot \frac{n!}{n^n\lvert x \rvert^n}
> $$
>
> Corte: $\frac{n!}{(n + 1)!} = \frac{1}{n + 1}$, que baixa o expoente de $(n + 1)^{n+1}$ para $n$:
>
> $$
> = \left(\frac{n + 1}{n}\right)^n\lvert x \rvert \to e\lvert x \rvert
> $$
>
> Converge quando $e\lvert x \rvert < 1$, ou seja, $\lvert x \rvert < \frac{1}{e}$. Diverge quando $\lvert x \rvert > \frac{1}{e}$.
>
> **Nas pontas** a razão dá 1 e não decide. Use a fórmula de Stirling, $n! \approx \sqrt{2\pi n}\,\frac{n^n}{e^n}$.
>
> Em $x = \frac{1}{e}$, o termo é:
>
> $$
> \frac{n^n}{n!\,e^n} \approx \frac{1}{\sqrt{2\pi n}}
> $$
>
> É uma série $p$ com $p = \frac{1}{2}$: **diverge**.
>
> Em $x = -\frac{1}{e}$, são os mesmos tamanhos com sinais alternados. Eles descem a zero: **converge**, por Leibniz.
>
> Resposta: **$-\frac{1}{e} \le x < \frac{1}{e}$**.

## Errou algum? Volte aqui

- **1:** [O que é uma série infinita](/conceitos/o-que-e-uma-serie)
- **2, 7, 16, 17 e 19:** [Teste da comparação](/conceitos/teste-da-comparacao)
- **6 e 15:** [Teste da integral](/conceitos/teste-da-integral)
- **3, 5, 8, 11, 12 e 20:** [Teste da razão e teste da raiz](/conceitos/teste-da-razao-e-da-raiz)
- **4 e 14:** [Séries alternadas e o teste de Leibniz](/conceitos/teste-de-leibniz)
- **9, 10, 13 e 18:** [Convergência absoluta e condicional](/conceitos/convergencia-absoluta)
