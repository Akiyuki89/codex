> [!definicao]
>
> Uma **inequação** é uma comparação com um número escondido: em vez de $=$, ela usa $<$, $>$, $\le$ ou $\ge$. A resposta quase sempre é um **intervalo**, com infinitos números.

> [!analogia] A altura do brinquedo
>
> A placa diz “mínimo de 1,40 m”. Ela não pede uma altura exata: pede 1,40 **ou mais**. Quem tem 1,40, 1,55 ou 1,90 entra. A resposta é uma **faixa**, e saber se a beirada conta faz diferença para quem tem 1,40 em ponto.

```figura
titulo: Por que o sinal vira com número negativo
plano: -6 6 -1.2 1.4
altura: 150
eixos: x
marcas: 1 1
passo: 2 é menor que 5: está mais à esquerda.
ponto verde: 2 0 | 2
ponto lilas: 5 0 | 5
passo: Multiplique os dois por −1. Eles pulam para o outro lado do zero, como em um espelho.
ponto verde: -2 0 | −2
ponto lilas: -5 0 | −5
passo: No espelho, a ordem se inverte. Agora −5 é o menor.
ponto verde: -2 0 | −2
ponto lilas: -5 0 | −5
texto ambar: -3.5 1.1 | −5 < −2
```

## Resolver é quase igual a uma equação

Some e subtraia à vontade. O sinal não muda:

$$
3x + 4 > 19 \;\Rightarrow\; 3x > 15 \;\Rightarrow\; x > 5
$$

A resposta é $(5, +\infty)$: qualquer número maior que 5.

## A regra extra

Ao **multiplicar ou dividir por um número negativo, vire o sinal**:

$$
-2x \le 8 \quad\Rightarrow\quad x \mathrel{\erro{\ge}} -4
$$

Desconfiou? Teste um número. Com $x = 0$: $-2 \cdot 0 = 0$, e $0 \le 8$ é verdade. O zero está em $x \ge -4$. Certo.

> [!sim] Fuja do negativo
>
> Dá para evitar a regra passando o $x$ para o lado em que ele fica positivo: $-2x \le 8$ vira $-8 \le 2x$, e daí $-4 \le x$.

## Duas condições ao mesmo tempo

$$
-1 < 2x + 3 \le 9
$$

Faça a mesma conta nas **três** partes:

$$
-4 < 2x \le 6 \quad\Rightarrow\quad -2 < x \le 3
$$

A resposta é $(-2, 3]$.

## Inequação do 2º grau

**Resolva $x^2 - 5x + 6 > 0$.** A pergunta é: em que trechos a curva está **acima** do eixo?

```figura
titulo: x² − 5x + 6 está acima de zero antes do 2 e depois do 3
plano: -0.5 5.5 -1.5 7
curva neutro: (x-2)*(x-3)
curva verde: (x-2)*(x-3) -0.5 2 | + @ 1.2 3.4
curva verde: (x-2)*(x-3) 3 5.5 | + @ 3.8 3.4
curva erro: (x-2)*(x-3) 2 3 | − @ 2.5 -0.9
aberto ambar: 2 0
aberto ambar: 3 0
```

### 1. Ache as raízes

$x^2 - 5x + 6 = 0$ dá $x = 2$ e $x = 3$. Elas cortam a reta em três trechos.

### 2. Descubra o sinal de cada trecho

Como $a > 0$, a curva sorri: positiva **fora** das raízes e negativa **entre** elas.

### 3. Escolha

Queremos $> 0$, então ficam os trechos de fora: $x < 2$ ou $x > 3$. As raízes não entram, porque ali dá zero.

> [!nao] Tirar a raiz dos dois lados
>
> De $x^2 < 9$ não sai apenas $x < 3$. O $-10$ é menor que 3, e o quadrado dele é 100. O certo é $-3 < x < 3$.

## Produto e quociente: a tabela de sinais

**Resolva $\dfrac{x - 1}{x + 2} \ge 0$.** A tentação é multiplicar tudo por $x + 2$. Não pode: se $x + 2$ for negativo, o sinal vira, e você não sabe se é.

Olhe o sinal de cada parte em cada trecho:

| | $x < -2$ | $-2 < x < 1$ | $x > 1$ |
| --- | --- | --- | --- |
| $x - 1$ | $-$ | $-$ | $+$ |
| $x + 2$ | $-$ | $+$ | $+$ |
| quociente | $\verde{+}$ | $\erro{-}$ | $\verde{+}$ |

A resposta é $x < -2$ ou $x \ge 1$. O 1 entra, porque a fração vale zero. O $-2$ **nunca** entra: zeraria o denominador.

## Indo mais fundo: a desigualdade das médias

Para números positivos, a média comum nunca perde para a média geométrica:

$$
\frac{a + b}{2} \ge \sqrt{ab}
$$

A prova parte de algo que ninguém discute: um quadrado nunca é negativo.

$$
(\sqrt{a} - \sqrt{b})^2 \ge 0 \;\Rightarrow\; a - 2\sqrt{ab} + b \ge 0 \;\Rightarrow\; \frac{a + b}{2} \ge \sqrt{ab}
$$

Ela responde a problemas de verdade. Com 40 metros de cerca, qual é o maior terreno retangular? Os lados somam 20, então a média é 10, e a área $ab$ não passa de $10^2 = 100$ m². A igualdade só acontece com $a = b$: o melhor retângulo é o **quadrado**.

## Treine

**1.** Resolva $5 - 3x > 14$.

> [!resposta] Ver a resposta
>
> $-3x > 9$. Dividir por $-3$ vira o sinal: $x < -3$.

**2.** Resolva $x^2 \le 4x$.

> [!resposta] Ver a resposta
>
> $x^2 - 4x \le 0$, com raízes 0 e 4. A curva sorri, então é negativa entre elas: $0 \le x \le 4$.

**3.** Uma gráfica cobra R\$ 50 fixos mais R\$ 0,30 por cópia. Outra cobra R\$ 0,50 por cópia, sem taxa. A partir de quantas cópias a primeira compensa?

> [!resposta] Ver a resposta
>
> $50 + 0,30x < 0,50x$, então $50 < 0,20x$ e $x > 250$. A partir de **251** cópias.
