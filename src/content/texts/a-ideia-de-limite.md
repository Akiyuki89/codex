> [!definicao]
>
> O **limite** é o valor de que uma função se aproxima quando $x$ chega perto de um número. Não importa o que acontece **no** ponto, só o que acontece **em volta** dele.

> [!analogia] A ponte com uma tábua faltando
>
> A ponte tem um buraco de uma tábua, bem no meio. Você não pode pisar ali. Mesmo assim, olhando as tábuas dos dois lados, sabe exatamente a **altura** em que a tábua estaria. O limite é essa altura: a que as vizinhas anunciam.

```figura
titulo: O buraco em x = 2, visto dos dois lados
plano: -0.6 5 -0.6 7
altura: 280
curva verde: x+2
aberto ambar: 2 4
passo: A função (x² − 4)/(x − 2) não existe em x = 2.
tracejado neutro: 2 0 2 3.8
passo: Pela esquerda: em 1,5 vale 3,5. Em 1,9 vale 3,9.
ponto lilas: 1.5 3.5
ponto lilas: 1.9 3.9
seta lilas: 1.1 0.5 1.8 0.5
passo: Pela direita: em 2,5 vale 4,5. Em 2,1 vale 4,1.
ponto lilas: 2.5 4.5
ponto lilas: 2.1 4.1
seta lilas: 2.9 0.5 2.2 0.5
passo: Os dois lados apontam para o 4. Esse é o limite.
tracejado ambar: 0 4 1.9 4
texto ambar: 0.7 4.6 | limite = 4
```

## A escrita

$$
\lim_{\lilas{x \to 2}} \verde{\frac{x^2 - 4}{x - 2}} = \ambar{4}
$$

Lê-se: “o limite, quando $x$ **tende** a 2, é 4”. A seta $\to$ quer dizer “chega tão perto quanto se queira, **sem ser igual**”.

| $x$ | $1,9$ | $1,99$ | $1,999$ | $2,001$ | $2,01$ |
| --- | --- | --- | --- | --- | --- |
| $f(x)$ | $3,9$ | $3,99$ | $3,999$ | $4,001$ | $4,01$ |

```conta
De onde saem os números da tabela
f(1,9) = \frac{1,9^2 - 4}{1,9 - 2} = \frac{3,61 - 4}{-0,1} | troque $x$ por 1,9
= \frac{-0,39}{-0,1} = 3,9 | menos com menos, mais
f(2,1) = \frac{4,41 - 4}{0,1} = 4,1 | do outro lado do 2
\frac{(x - 2)(x + 2)}{x - 2} = x + 2 | por que dá tão redondo: a conta toda é $x + 2$, para $x \neq 2$
```

> [!nao] Limite não é o valor no ponto
>
> A função acima **não existe** em 2, e o limite é 4. Ela poderia até valer 100 em $x = 2$, por capricho: o limite continuaria sendo 4.

## Os dois lados precisam concordar

Aproxime-se só pela esquerda, $x \to a^-$, ou só pela direita, $x \to a^+$:

$$
\lim_{x \to a} f(x) = L \quad\Leftrightarrow\quad \lim_{x \to a^-} f(x) = L \;\text{ e }\; \lim_{x \to a^+} f(x) = L
$$

```figura
titulo: Três jeitos de um limite não existir
plano: -3 3 -3 3
altura: 260
passo: Salto: a esquerda chega em −1, e a direita, em 1. Não há acordo.
segmento verde: -3 -1 0 -1
segmento lilas: 0 1 3 1
aberto verde: 0 -1
aberto lilas: 0 1
passo: Explosão: 1/x² cresce sem parar perto do zero.
curva erro: 1/x^2 -3 -0.55
curva erro: 1/x^2 0.55 3
passo: Indecisão: sen(1/x) oscila cada vez mais depressa e não se decide.
curva ambar: sen(1/x) -3 -0.03
curva ambar: sen(1/x) 0.03 3
```

No segundo caso, os dois lados sobem juntos, e escreve-se $\lim_{x \to 0} \frac{1}{x^2} = +\infty$. É um jeito de dizer **como** o limite deixa de existir. O infinito não é um número a que se chega.

## Calcular

**Primeiro, tente substituir.** Para polinômios, raízes, exponenciais, seno e companhia, dentro do domínio, funciona direto:

$$
\lim_{x \to 3} (x^2 + 1) = 3^2 + 1 = 10
$$

Funções assim, sem buraco nem salto, se chamam **contínuas**: dá para desenhar sem tirar o lápis do papel.

**Deu $\frac{0}{0}$?** Não é resposta. É um aviso: há algo escondido em cima e embaixo. **Transforme**.

### Fatorar

```conta
O limite de $\frac{x^2 - 9}{x - 3}$ em 3
\frac{3^2 - 9}{3 - 3} = \frac{0}{0} | tente substituir: indeterminado
\frac{x^2 - 9}{x - 3} = \frac{\cancel{(x - 3)}(x + 3)}{\cancel{x - 3}} | diferença de quadrados, e corte
\lim_{x \to 3} (x + 3) | sobrou uma função contínua
= 3 + 3 = 6 | agora a substituição funciona
```

Pode cortar porque $x$ chega perto de 3, mas **não é** 3.

### Multiplicar pelo conjugado

```conta
O limite de $\frac{\sqrt{x + 4} - 2}{x}$ em 0
\frac{\sqrt{4} - 2}{0} = \frac{0}{0} | substituir não resolve
\frac{\sqrt{x + 4} - 2}{x} \cdot \frac{\sqrt{x + 4} + 2}{\sqrt{x + 4} + 2} | o parceiro, com o sinal trocado
= \frac{(x + 4) - 4}{x(\sqrt{x + 4} + 2)} | $(p - q)(p + q) = p^2 - q^2$: a raiz sumiu de cima
= \frac{x}{x(\sqrt{x + 4} + 2)} = \frac{1}{\sqrt{x + 4} + 2} | $4 - 4 = 0$; corte o $x$
\to \frac{1}{\sqrt{4} + 2} = \frac{1}{4} | agora troque $x$ por 0
```

> [!atencao] O que o resultado diz
>
> $\frac{0}{0}$: continue trabalhando. $\frac{5}{0}$: explode para mais ou menos infinito. $\frac{0}{5}$: é 0, e acabou.

## Limites no infinito

Para onde vai $f(x)$ quando $x$ cresce sem parar?

$$
\lim_{x \to \infty} \frac{1}{x} = 0
$$

Em frações de polinômios, divida tudo pela maior potência de baixo, e as migalhas somem:

```conta
O limite de $\frac{3x^2 + 5x}{x^2 - 7}$ no infinito
\frac{3x^2}{x^2} = 3 \qquad \frac{5x}{x^2} = \frac{5}{x} \qquad \frac{7}{x^2} | divida cada termo por $x^2$
\frac{3 + \frac{5}{x}}{1 - \frac{7}{x^2}} | a mesma fração, arrumada
\frac{5}{x} \to 0 \qquad \frac{7}{x^2} \to 0 | número fixo sobre algo enorme
\frac{3 + 0}{1 - 0} = 3 | o limite
x = 1000: \; \frac{3.005.000}{999.993} \approx 3,005 | prova com um $x$ grande
```

É a [assíntota horizontal](/conceitos/funcoes-racionais) com outro nome.

> [!nao] Infinito menos infinito não é zero
>
> $\infty - \infty$, $\frac{\infty}{\infty}$, $0 \cdot \infty$ e $1^\infty$ também são **indeterminações**. O caso mais famoso: $\left(1 + \frac{1}{x}\right)^x$ parece $1^\infty = 1$ e vai para $e \approx 2,718$. Veja: $1,1^{10} \approx 2,594$, $1,01^{100} \approx 2,705$ e $1,001^{1000} \approx 2,717$.

## A pergunta que criou o Cálculo

Qual é a **velocidade** de um carro **neste instante**? Velocidade é distância dividida por tempo, e em um instante passaram 0 metros em 0 segundos: $\frac{0}{0}$.

A saída é o limite. Para uma pedra que caiu $d(t) = 5t^2$ metros, meça a velocidade média entre 2 segundos e um tiquinho depois, $2 + h$:

```conta
A velocidade média entre $2$ e $2 + h$
\frac{d(2 + h) - d(2)}{h} = \frac{5(2 + h)^2 - 5 \cdot 2^2}{h} | distância percorrida sobre tempo
= \frac{5(4 + 4h + h^2) - 20}{h} | abra o quadrado
= \frac{20 + 20h + 5h^2 - 20}{h} = \frac{20h + 5h^2}{h} | distribua; o 20 se cancela
= 20 + 5h | divida os dois termos por $h$, que não é zero
h = 0,1: \; 20,5 \qquad h = 0,01: \; 20,05 | tempos cada vez menores
\lim_{h \to 0} (20 + 5h) = 20 | encolha o $h$ até o fim
```

No instante $t = 2$, a pedra vai a **20 metros por segundo**.

```figura
titulo: A reta gira até encostar na curva
plano: -0.5 4 -5 50
altura: 270
marcas: 1 10
curva verde: 5*x^2
controle: h 0.05 1.1 1 0.05
leitura: inclinação = {20+5*h}
curva lilas: 20+(20+5*h)*(x-2)
ponto ambar: 2 20
ponto ambar: 2+h 5*(2+h)^2
```

Arraste o $h$ para perto de zero: a reta que cortava a curva em dois pontos passa a **tocar** em um só. A inclinação dela é a **derivada**, primeiro assunto do Cálculo.

## Indo mais fundo: “perto” com precisão

“Chegar perto” é vago. A definição rigorosa é um **desafio**. Você escolhe a tolerância na saída, $\varepsilon$ (épsilon), tão pequena quanto quiser. Eu preciso responder com uma distância na entrada, $\delta$ (delta), que garanta:

$$
0 < \lvert x - a \rvert < \delta \quad\Rightarrow\quad \lvert f(x) - L \rvert < \varepsilon
$$

Se eu **sempre** consigo responder, o limite é $L$.

**Exemplo:** $\lim_{x \to 2} (3x + 1) = 7$. Você exige erro menor que $\varepsilon$:

```conta
Do erro na saída à distância na entrada
\lvert (3x + 1) - 7 \rvert < \varepsilon | o que você exige
\lvert 3x - 6 \rvert < \varepsilon | $1 - 7 = -6$
3\lvert x - 2 \rvert < \varepsilon | 3 em evidência
\lvert x - 2 \rvert < \frac{\varepsilon}{3} | divida por 3
\delta = \frac{\varepsilon}{3} | a minha resposta, pronta para qualquer pedido
```

Pediu erro de $0,003$? Fique a $0,001$ do 2. Vale para qualquer pedido. $\blacksquare$

Repare no $0 <$ do começo: ele exclui o próprio $x = a$. É a tradução exata de “não importa o que acontece no ponto”.

Outro limite famoso, com ângulo em **radianos**:

$$
\lim_{x \to 0} \frac{\operatorname{sen} x}{x} = 1
$$

```conta
Apertar entre duas áreas, no círculo de raio 1
\frac{\operatorname{sen} x}{2} < \frac{x}{2} < \frac{\tg x}{2} | triângulo de dentro, fatia de pizza, triângulo de fora
1 < \frac{x}{\operatorname{sen} x} < \frac{1}{\cos x} | multiplique por 2 e divida por $\operatorname{sen} x$, positivo
\cos x < \frac{\operatorname{sen} x}{x} < 1 | vire as frações: as desigualdades viram junto
\cos x \to 1 | quando $x \to 0$, a ponta de baixo encosta em 1
\frac{\operatorname{sen} x}{x} \to 1 | preso entre 1 e 1, não tem outra saída
```

Para ângulos pequenos, o seno e o ângulo são quase iguais. Veja: $\operatorname{sen} 0,1 \approx 0,0998$, e $\frac{0,0998}{0,1} = 0,998$. Dele sai a derivada do seno.

## Treine

**1.** Calcule $\displaystyle\lim_{x \to 1} \frac{x^2 + x - 2}{x - 1}$.

> [!resposta] Ver a resposta
>
> Substituir dá $\frac{0}{0}$: fatore. Dois números com produto $-2$ e soma 1: 2 e $-1$.
>
> $\frac{(x - 1)(x + 2)}{x - 1} = x + 2$.
>
> Em $x \to 1$: $1 + 2$ = **3**.

**2.** Calcule $\displaystyle\lim_{x \to \infty} \frac{2x + 1}{x^2}$.

> [!resposta] Ver a resposta
>
> Divida tudo por $x^2$: $\frac{\frac{2}{x} + \frac{1}{x^2}}{1}$.
>
> As duas frações vão para zero.
>
> $\frac{0 + 0}{1}$ = **0**. O de baixo tem grau maior e vence.

**3.** Existe $\displaystyle\lim_{x \to 0} \frac{\lvert x \rvert}{x}$?

> [!resposta] Ver a resposta
>
> Pela direita, $x > 0$ e $\lvert x \rvert = x$: $\frac{x}{x} = 1$.
>
> Pela esquerda, $x < 0$ e $\lvert x \rvert = -x$: $\frac{-x}{x} = -1$.
>
> Os lados não concordam: **não existe**.
