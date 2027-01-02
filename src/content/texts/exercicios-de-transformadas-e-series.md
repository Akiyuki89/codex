> [!analogia] Traduzir, resolver, traduzir de volta
>
> Um problema em japonês. Você traduz para o português, resolve e traduz a resposta. **Laplace** é o tradutor: a equação com derivadas vira uma conta de escola. **Fourier** é outro tradutor: transforma um som em uma lista de notas.

```figura
titulo: Senos somados viram uma onda quadrada
plano: -0.2 6.5 -1.5 1.5
altura: 240
controle: n 1 12 2 1
leitura: {n} notas somadas
curva verde: 4/pi*soma(sen((2*k-1)*x)/(2*k-1),1,n)
segmento neutro: 0 1 3.1416 1
segmento neutro: 3.1416 -1 6.2832 -1
```

## Um exercício feito do começo ao fim

Com Laplace, uma equação diferencial vira uma conta de frações. São quatro passos: transformar, isolar $Y$, quebrar em frações da tabela e voltar.

Resolva $y' - y = 6e^{-2t}$, com $y(0) = 1$.

```conta
Ida e volta por Laplace
\mathcal{L}\{y'\} = sY - y(0) = sY - 1 | derivar vira multiplicar por $s$, menos o valor do começo
sY - 1 - Y = \frac{6}{s + 2} | transforme tudo: $e^{-2t}$ vira $\frac{1}{s + 2}$
(s - 1)Y = 1 + \frac{6}{s + 2} = \frac{s + 8}{s + 2} | junte os $Y$ e some a fração
Y = \frac{s + 8}{(s - 1)(s + 2)} | isole o $Y$
s + 8 = A(s + 2) + B(s - 1) | frações parciais: quebre em $\frac{A}{s - 1} + \frac{B}{s + 2}$
s = 1: \; 9 = 3A \;\Rightarrow\; A = 3 | escolha o $s$ que apaga o $B$
s = -2: \; 6 = -3B \;\Rightarrow\; B = -2 | e o que apaga o $A$
Y = \frac{3}{s - 1} - \frac{2}{s + 2} | duas frações da tabela
y = 3e^t - 2e^{-2t} | leia a tabela de trás para a frente
```

Confira sem Laplace. $y(0) = 3 - 2 = 1$. E $y' = 3e^t + 4e^{-2t}$, então $y' - y = 4e^{-2t} + 2e^{-2t} = 6e^{-2t}$.

## Fácil

**1.** $\mathcal{L}\{5\}$ e $\mathcal{L}\{e^{3t}\}$

> [!resposta] Ver a resolução
>
> São duas linhas da tabela: a da constante e a da exponencial.
>
> **O 5.** A transformada de 1 é $\frac{1}{s}$. Um número multiplicando sai para fora:
>
> $$
> \mathcal{L}\{5\} = \frac{5}{s}
> $$
>
> **O $e^{3t}$.** Pela definição, os expoentes se juntam:
>
> $$
> \int_0^{\infty} e^{3t}e^{-st}\, dt = \int_0^{\infty} e^{-(s - 3)t}\, dt = \frac{1}{s - 3}
> $$
>
> Vale para $s > 3$.
>
> Confira a regra do sinal: $e^{3t}$, com mais, dá $s - 3$, com menos.

**2.** $\mathcal{L}\{2t + \operatorname{sen} 4t\}$

> [!resposta] Ver a resolução
>
> A transformada de uma soma é a soma das transformadas. Uma de cada vez.
>
> **$2t$:** a de $t$ é $\frac{1}{s^2}$. Com o 2, $\frac{2}{s^2}$.
>
> **$\sen 4t$:** a de $\sen at$ é $\frac{a}{s^2 + a^2}$. Com $a = 4$: $\frac{4}{s^2 + 16}$.
>
> $$
> \frac{2}{s^2} + \frac{4}{s^2 + 16}
> $$
>
> O erro comum é esquecer o 4 de cima. Para o cosseno, em cima iria $s$.

**3.** Que função tem transformada $\dfrac{6}{s + 2}$?

> [!resposta] Ver a resolução
>
> Leia a tabela de trás para a frente. $\frac{1}{s - a}$ vem de $e^{at}$.
>
> Escreva $s + 2$ como $s - (-2)$. Então $a = -2$. O 6 multiplica:
>
> $$
> \frac{6}{s + 2} \;\to\; 6e^{-2t}
> $$
>
> Confira pela ida: $\mathcal{L}\{6e^{-2t}\} = 6 \cdot \frac{1}{s + 2}$.

**4.** A série de Fourier de $f(x) = x^3$, em $[-\pi, \pi]$, tem senos ou cossenos?

> [!resposta] Ver a resolução
>
> Veja a simetria, trocando $x$ por $-x$:
>
> $$
> (-x)^3 = -x^3
> $$
>
> O sinal trocou: a função é **ímpar**.
>
> Seno é ímpar, e cosseno é par. Somas de cossenos são sempre pares, e não conseguem formar uma função ímpar. Então há só **senos**.
>
> Nos coeficientes: $x^3\cos nx$ é ímpar, e a integral de $-\pi$ a $\pi$ cancela um lado com o outro. Todo $a_n$ é 0.

**5.** $u = e^{-t}\operatorname{sen} x$ resolve a equação do calor $u_t = u_{xx}$?

> [!resposta] Ver a resolução
>
> Calcule os dois lados.
>
> **$u_t$**, com $x$ parado. A exponencial traz $-1$:
>
> $$
> u_t = -e^{-t}\sen x
> $$
>
> **$u_{xx}$**, com $t$ parado. O seno vira cosseno e depois menos seno:
>
> $$
> u_{xx} = -e^{-t}\sen x
> $$
>
> São **iguais**. **Sim**, resolve.
>
> Em palavras: a onda de calor mantém o formato e vai sumindo com o tempo.

## Médio

**6.** Resolva $y' + 3y = 0$, $y(0) = 7$, por Laplace.

> [!resposta] Ver a resolução
>
> **Transforme.** $\mathcal{L}\{y'\} = sY - y(0)$:
>
> $$
> sY - 7 + 3Y = 0
> $$
>
> **Isole o $Y$.** Junte os dois e passe o 7:
>
> $$
> (s + 3)Y = 7 \quad \Rightarrow \quad Y = \frac{7}{s + 3}
> $$
>
> **Volte.** $\frac{1}{s + 3}$ vem de $e^{-3t}$:
>
> $$
> y = 7e^{-3t}
> $$
>
> Confira: $y(0) = 7$, e $y' + 3y = -21e^{-3t} + 21e^{-3t} = 0$.

**7.** Ache a inversa de $\dfrac{s + 7}{s^2 + 4s + 3}$.

> [!resposta] Ver a resolução
>
> Essa fração não está na tabela. Quebre em pedaços que estejam.
>
> **Fatore embaixo:** dois números de soma 4 e produto 3.
>
> $$
> s^2 + 4s + 3 = (s + 1)(s + 3)
> $$
>
> **Frações parciais:**
>
> $$
> s + 7 = A(s + 3) + B(s + 1)
> $$
>
> Com $s = -1$: $6 = 2A$, então $A = 3$.
>
> Com $s = -3$: $4 = -2B$, então $B = -2$.
>
> $$
> \frac{3}{s + 1} - \frac{2}{s + 3}
> $$
>
> **Volte**, pela tabela:
>
> $$
> 3e^{-t} - 2e^{-3t}
> $$
>
> Confira em $s = 0$: $\frac{7}{3}$, e $3 - \frac{2}{3} = \frac{7}{3}$.

**8.** $\mathcal{L}\{e^{2t}\cos 3t\}$

> [!resposta] Ver a resolução
>
> Comece sem a exponencial. Pela tabela:
>
> $$
> \mathcal{L}\{\cos 3t\} = \frac{s}{s^2 + 9}
> $$
>
> Multiplicar por $e^{2t}$ desloca a transformada: troque **todo** $s$ por $s - 2$.
>
> $$
> \frac{s - 2}{(s - 2)^2 + 9}
> $$
>
> Por que isso acontece: na integral, $e^{2t} \cdot e^{-st} = e^{-(s - 2)t}$. O $s - 2$ faz o papel que era do $s$.
>
> O $s$ de cima também muda. É o que mais se esquece.

**9.** Ache o $b_1$ da onda quadrada: $f = 1$ em $(0, \pi)$ e $f = -1$ em $(-\pi, 0)$.

> [!resposta] Ver a resolução
>
> A fórmula do coeficiente do seno:
>
> $$
> b_1 = \frac{1}{\pi}\int_{-\pi}^{\pi} f(x)\sen x\, dx
> $$
>
> **Use a simetria.** A onda é ímpar e o seno também. Ímpar vezes ímpar é par: os dois lados contribuem igual. Fique com a metade direita, em que $f = 1$, e dobre:
>
> $$
> b_1 = \frac{2}{\pi}\int_0^{\pi} \sen x\, dx
> $$
>
> **A integral:**
>
> $$
> \big[-\cos x\big]_0^{\pi} = 1 + 1 = 2
> $$
>
> $$
> b_1 = \frac{2}{\pi} \cdot 2 = \frac{4}{\pi} \approx 1,27
> $$
>
> Passa de 1, a altura da onda. Os outros senos da soma corrigem o excesso.

**10.** Uma força de tamanho 1 liga em $t = 5$. Escreva com o degrau e ache a transformada.

> [!resposta] Ver a resolução
>
> O degrau $u(t - 5)$ vale 0 antes de 5 e 1 depois. É uma chave que liga em $t = 5$, com tamanho 1:
>
> $$
> f(t) = u(t - 5)
> $$
>
> **A transformada.** Antes de 5 a função é zero, e a integral começa em 5:
>
> $$
> \int_5^{\infty} e^{-st}\, dt = \left[-\frac{e^{-st}}{s}\right]_5^{\infty} = 0 + \frac{e^{-5s}}{s}
> $$
>
> $$
> \frac{e^{-5s}}{s}
> $$
>
> É a transformada de 1, vezes $e^{-5s}$. Esse fator é a marca de um atraso de 5.

## Difícil

**11.** Resolva $y'' + 3y' + 2y = 2$, $y(0) = 0$, $y'(0) = 0$, por Laplace.

> [!resposta] Ver a resolução
>
> **Transforme.** Com os dois começos zero, $y''$ vira $s^2Y$ e $y'$ vira $sY$:
>
> $$
> (s^2 + 3s + 2)Y = \frac{2}{s}
> $$
>
> Fatore, $s^2 + 3s + 2 = (s + 1)(s + 2)$, e isole:
>
> $$
> Y = \frac{2}{s(s + 1)(s + 2)}
> $$
>
> **Frações parciais:** $2 = A(s + 1)(s + 2) + Bs(s + 2) + Cs(s + 1)$.
>
> Com $s = 0$: $2 = 2A$, $A = 1$.
>
> Com $s = -1$: $2 = -B$, $B = -2$.
>
> Com $s = -2$: $2 = 2C$, $C = 1$.
>
> $$
> Y = \frac{1}{s} - \frac{2}{s + 1} + \frac{1}{s + 2}
> $$
>
> **Volte:**
>
> $$
> y = 1 - 2e^{-t} + e^{-2t}
> $$
>
> Confira o começo: $y(0) = 1 - 2 + 1 = 0$ e $y'(0) = 2 - 2 = 0$. A longo prazo vai para 1, que cumpre $2y = 2$.

**12.** Uma barra tem $u(x, 0) = 3\operatorname{sen} x + \operatorname{sen} 5x$, com $u_t = u_{xx}$. Ache $u(x, t)$. O que sobra depois de um tempo?

> [!resposta] Ver a resolução
>
> **Uma onda de cada vez.** Tente $u = g(t)\sen nx$. Duas derivadas em $x$ trazem $-n^2$:
>
> $$
> g' = -n^2g \quad \Rightarrow \quad g = e^{-n^2t}
> $$
>
> Cada onda some no seu próprio ritmo.
>
> **As duas do começo.** $3\sen x$ tem $n = 1$: o ritmo é $e^{-t}$. $\sen 5x$ tem $n = 5$: o ritmo é $e^{-25t}$.
>
> A equação é linear, então some:
>
> $$
> u = 3e^{-t}\sen x + e^{-25t}\sen 5x
> $$
>
> **Depois de um tempo.** Em $t = 0,2$: $e^{-0,2} \approx 0,82$ e $e^{-5} \approx 0,007$. A apertada já sumiu, e sobra a onda **larga**, $3e^{-t}\sen x$.
>
> O calor alisa: primeiro vão os detalhes finos.

**13.** Use a onda quadrada em $x = \frac{\pi}{2}$ para achar $1 - \frac{1}{3} + \frac{1}{5} - \cdots$

> [!resposta] Ver a resolução
>
> A série da onda quadrada só tem senos ímpares:
>
> $$
> f(x) = \frac{4}{\pi}\left(\sen x + \frac{\sen 3x}{3} + \frac{\sen 5x}{5} + \cdots\right)
> $$
>
> Ponha $x = \frac{\pi}{2}$. Ali a onda vale **1**. Os senos:
>
> $$
> \sen\frac{\pi}{2} = 1 \qquad \sen\frac{3\pi}{2} = -1 \qquad \sen\frac{5\pi}{2} = 1
> $$
>
> Eles alternam o sinal. Então:
>
> $$
> 1 = \frac{4}{\pi}\left(1 - \frac{1}{3} + \frac{1}{5} - \cdots\right)
> $$
>
> Multiplique por $\frac{\pi}{4}$:
>
> $$
> 1 - \frac{1}{3} + \frac{1}{5} - \cdots = \frac{\pi}{4} \approx 0,785
> $$
>
> Confira: $1 - \frac{1}{3} + \frac{1}{5} - \frac{1}{7} \approx 0,724$. Ela chega devagar, pulando de um lado para o outro.

**14.** Um sistema tem $Y = \dfrac{1}{s^2 + 2s + 10}$. Sem inverter, ele balança? Se acalma?

> [!resposta] Ver a resolução
>
> Os **polos** contam a história: são os $s$ que zeram o denominador.
>
> $$
> s^2 + 2s + 10 = 0
> $$
>
> $$
> s = \frac{-2 \pm \sqrt{4 - 40}}{2} = \frac{-2 \pm 6i}{2} = -1 \pm 3i
> $$
>
> **Parte imaginária** 3, diferente de zero: **balança**, a 3 radianos por unidade de tempo.
>
> **Parte real** $-1$, negativa: **se acalma**, como $e^{-t}$.
>
> Confira invertendo. Complete o quadrado: $(s + 1)^2 + 9$. É o seno de $3t$ deslocado, faltando um 3 em cima:
>
> $$
> y = \frac{1}{3}e^{-t}\sen 3t
> $$

**15.** Uma corda de violão presa nas pontas tem comprimento $L$. Você encurta para $\frac{L}{2}$. O que acontece com a nota?

> [!resposta] Ver a resolução
>
> Presa nas duas pontas, a corda só aceita ondas em que as pontas ficam paradas. Precisa caber um número inteiro de **meias ondas**:
>
> $$
> L = n \cdot \frac{\text{onda}}{2} \quad \Rightarrow \quad \text{onda} = \frac{2L}{n}
> $$
>
> A frequência é a velocidade $c$ dividida pelo tamanho da onda:
>
> $$
> \frac{nc}{2L}
> $$
>
> Troque $L$ por $\frac{L}{2}$:
>
> $$
> \frac{nc}{2 \cdot \frac{L}{2}} = \frac{nc}{L}
> $$
>
> É o **dobro**. Dobrar a frequência é subir uma **oitava**: a mesma nota, mais aguda.
>
> Confira no violão: a 12ª casa fica no meio da corda, e ali soa a oitava.

## Muito difícil

**16.** Ache $\mathcal{L}\{t\operatorname{sen} t\}$ sem fazer integral.

> [!resposta] Ver a resolução
>
> A regra: multiplicar por $t$ no tempo é derivar em $s$ e trocar o sinal.
>
> $$
> \mathcal{L}\{t\,f(t)\} = -\frac{d}{ds}F(s)
> $$
>
> Ela vem de derivar a definição: $\frac{d}{ds}e^{-st} = -te^{-st}$.
>
> A transformada do seno é $\frac{1}{s^2 + 1}$. Derive, escrevendo como potência:
>
> $$
> \frac{d}{ds}(s^2 + 1)^{-1} = -(s^2 + 1)^{-2} \cdot 2s
> $$
>
> Troque o sinal:
>
> $$
> \mathcal{L}\{t\sen t\} = \frac{2s}{(s^2 + 1)^2}
> $$
>
> Confira o formato: polos duplos em $\pm i$. Balanço com um $t$ na frente, que cresce.

**17.** Resolva $y'' + y = \delta(t - \pi)$, com $y(0) = 0$ e $y'(0) = 1$. O $\delta$ é uma martelada em $t = \pi$, com transformada $e^{-\pi s}$.

> [!resposta] Ver a resolução
>
> **Transforme.** $\mathcal{L}\{y''\} = s^2Y - s\,y(0) - y'(0) = s^2Y - 1$:
>
> $$
> s^2Y - 1 + Y = e^{-\pi s}
> $$
>
> **Isole:**
>
> $$
> Y = \frac{1}{s^2 + 1} + \frac{e^{-\pi s}}{s^2 + 1}
> $$
>
> **Volte.** O primeiro é $\sen t$. O segundo é o mesmo seno com atraso de $\pi$, que só liga depois:
>
> $$
> y = \sen t + u(t - \pi)\sen(t - \pi)
> $$
>
> **Simplifique.** Atrasar meia volta troca o sinal do seno: $\sen(t - \pi) = -\sen t$.
>
> Antes de $\pi$: $y = \sen t$.
>
> Depois de $\pi$: $y = \sen t - \sen t = 0$.
>
> Fica **zero** para sempre. Em $t = \pi$ a mola passava pelo centro com velocidade $-1$, e a martelada deu exatamente $+1$. Parou.

**18.** A série de Fourier de $f(x) = x^2$ em $[-\pi, \pi]$ é $\dfrac{\pi^2}{3} + 4\displaystyle\sum_{n=1}^{\infty} \frac{(-1)^n}{n^2}\cos nx$. Que soma aparece em $x = 0$?

> [!resposta] Ver a resolução
>
> Ponha $x = 0$. À esquerda, $0^2 = 0$. À direita, todo cosseno vira 1:
>
> $$
> 0 = \frac{\pi^2}{3} + 4\left(-1 + \frac{1}{4} - \frac{1}{9} + \frac{1}{16} - \cdots\right)
> $$
>
> Passe a soma para o outro lado, o que troca os sinais dela:
>
> $$
> 4\left(1 - \frac{1}{4} + \frac{1}{9} - \frac{1}{16} + \cdots\right) = \frac{\pi^2}{3}
> $$
>
> Divida por 4:
>
> $$
> 1 - \frac{1}{4} + \frac{1}{9} - \frac{1}{16} + \cdots = \frac{\pi^2}{12} \approx 0,822
> $$
>
> Confira com quatro termos: $1 - 0,25 + 0,111 - 0,0625 \approx 0,799$. Já está perto.

**19.** Ache $\displaystyle\int_0^{\infty} \frac{\operatorname{sen} t}{t}\, dt$ usando a transformada.

> [!resposta] Ver a resolução
>
> $\frac{\sen t}{t}$ não tem antiderivada conhecida. Use outra regra da tabela: **dividir** por $t$ é **integrar** em $s$, de $s$ até o infinito.
>
> $$
> \mathcal{L}\left\{\frac{\sen t}{t}\right\} = \int_s^{\infty} \frac{d\sigma}{\sigma^2 + 1}
> $$
>
> Essa tem antiderivada, o arco tangente:
>
> $$
> = \frac{\pi}{2} - \arctg s
> $$
>
> **O que é a integral pedida?** Pela definição, a transformada é $\int_0^{\infty} \frac{\sen t}{t}e^{-st}\, dt$. Com $s \to 0$, o $e^{-st}$ vira 1, e sobra exatamente o que se quer:
>
> $$
> \int_0^{\infty} \frac{\sen t}{t}\, dt = \frac{\pi}{2} - \arctg 0 = \frac{\pi}{2} \approx 1,57
> $$
>
> Confira o tamanho: a primeira onda, de 0 a $\pi$, dá cerca de $1,85$. As outras tiram e põem cada vez menos.

**20.** A temperatura do chão varia no ano como $\cos(\omega t)$. A uma profundidade $x$, ela é $e^{-ax}\cos(\omega t - ax)$. Ache $a$ em $u_t = ku_{xx}$. O que acontece na profundidade $\frac{\pi}{a}$?

> [!resposta] Ver a resolução
>
> Escreva $\theta = \omega t - ax$. Então $u = e^{-ax}\cos\theta$.
>
> **Em $t$:** $u_t = -\omega e^{-ax}\sen\theta$.
>
> **Em $x$**, uma vez. O $-a$ sai da exponencial e também do cosseno:
>
> $$
> u_x = -ae^{-ax}\cos\theta + ae^{-ax}\sen\theta
> $$
>
> **De novo.** Os cossenos cancelam, e os senos se somam:
>
> $$
> u_{xx} = -2a^2e^{-ax}\sen\theta
> $$
>
> **Ponha na equação** $u_t = ku_{xx}$ e divida pelo que é comum:
>
> $$
> \omega = 2ka^2 \quad \Rightarrow \quad a = \sqrt{\frac{\omega}{2k}}
> $$
>
> **Na profundidade $\frac{\pi}{a}$**, $ax = \pi$:
>
> $$
> u = e^{-\pi}\cos(\omega t - \pi) = -e^{-\pi}\cos\omega t
> $$
>
> O sinal virou: lá embaixo é “inverno” quando em cima é verão. E $e^{-\pi} \approx 0,04$: só 4% da variação. Boa adega.

## Errou algum? Volte aqui

- **1, 2 e 3:** [Transformada de Laplace](/conceitos/transformada-de-laplace)
- **7, 8, 10, 16 e 19:** [Propriedades da transformada de Laplace](/conceitos/propriedades-da-transformada-de-laplace)
- **6, 11, 14 e 17:** [Resolver equações com Laplace](/conceitos/resolver-equacoes-com-laplace)
- **4, 9, 13 e 18:** [Séries de Fourier](/conceitos/series-de-fourier)
- **5, 12, 15 e 20:** [Equações diferenciais parciais: calor e onda](/conceitos/equacoes-diferenciais-parciais)
