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

$$
\lim_{x \to 3} \frac{x^2 - 9}{x - 3} = \lim_{x \to 3} \frac{\cancel{(x - 3)}(x + 3)}{\cancel{x - 3}} = 6
$$

Pode cortar porque $x$ chega perto de 3, mas **não é** 3.

### Multiplicar pelo conjugado

$$
\lim_{x \to 0} \frac{\sqrt{x + 4} - 2}{x} = \lim_{x \to 0} \frac{(x + 4) - 4}{x(\sqrt{x + 4} + 2)} = \lim_{x \to 0} \frac{1}{\sqrt{x + 4} + 2} = \frac{1}{4}
$$

> [!atencao] O que o resultado diz
>
> $\frac{0}{0}$: continue trabalhando. $\frac{5}{0}$: explode para mais ou menos infinito. $\frac{0}{5}$: é 0, e acabou.

## Limites no infinito

Para onde vai $f(x)$ quando $x$ cresce sem parar?

$$
\lim_{x \to \infty} \frac{1}{x} = 0
$$

Em frações de polinômios, divida tudo pela maior potência de baixo, e as migalhas somem:

$$
\lim_{x \to \infty} \frac{3x^2 + 5x}{x^2 - 7} = \lim_{x \to \infty} \frac{3 + \frac{5}{x}}{1 - \frac{7}{x^2}} = \frac{3 + 0}{1 - 0} = 3
$$

É a [assíntota horizontal](/conceitos/funcoes-racionais) com outro nome.

> [!nao] Infinito menos infinito não é zero
>
> $\infty - \infty$, $\frac{\infty}{\infty}$, $0 \cdot \infty$ e $1^\infty$ também são **indeterminações**. O caso mais famoso: $\left(1 + \frac{1}{x}\right)^x$ parece $1^\infty = 1$ e vai para $e \approx 2,718$.

## A pergunta que criou o Cálculo

Qual é a **velocidade** de um carro **neste instante**? Velocidade é distância dividida por tempo, e em um instante passaram 0 metros em 0 segundos: $\frac{0}{0}$.

A saída é o limite. Para uma pedra que caiu $d(t) = 5t^2$ metros, meça a velocidade média entre 2 segundos e um tiquinho depois, $2 + h$:

$$
\frac{5(2 + h)^2 - 5 \cdot 2^2}{h} = \frac{20h + 5h^2}{h} = 20 + 5h
$$

Agora encolha o $h$: com $h \to 0$, sobra $20$. No instante $t = 2$, a pedra vai a **20 metros por segundo**.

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

$$
\lvert (3x + 1) - 7 \rvert = 3\lvert x - 2 \rvert < \varepsilon \quad\Leftrightarrow\quad \lvert x - 2 \rvert < \frac{\varepsilon}{3}
$$

Respondo $\delta = \frac{\varepsilon}{3}$. Pediu erro de $0,003$? Fique a $0,001$ do 2. Vale para qualquer pedido. $\blacksquare$

Repare no $0 <$ do começo: ele exclui o próprio $x = a$. É a tradução exata de “não importa o que acontece no ponto”.

Outro limite famoso, com ângulo em **radianos**:

$$
\lim_{x \to 0} \frac{\operatorname{sen} x}{x} = 1
$$

Para ângulos pequenos, o seno e o ângulo são quase iguais. Veja: $\operatorname{sen} 0,1 \approx 0,0998$. Dele sai a derivada do seno.

## Treine

**1.** Calcule $\displaystyle\lim_{x \to 1} \frac{x^2 + x - 2}{x - 1}$.

> [!resposta] Ver a resposta
>
> $\frac{(x - 1)(x + 2)}{x - 1} = x + 2$, que vai para **3**.

**2.** Calcule $\displaystyle\lim_{x \to \infty} \frac{2x + 1}{x^2}$.

> [!resposta] Ver a resposta
>
> O de baixo tem grau maior: **0**.

**3.** Existe $\displaystyle\lim_{x \to 0} \frac{\lvert x \rvert}{x}$?

> [!resposta] Ver a resposta
>
> **Não.** Pela direita, dá 1. Pela esquerda, $-1$. Os lados não concordam.
