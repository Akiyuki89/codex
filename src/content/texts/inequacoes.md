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

```conta
Resolver $3x + 4 > 19$
3x > 15 | tire 4 dos dois lados: o sinal não muda
x > 5 | divida por 3, que é positivo: também não muda
3 \cdot 6 + 4 = 22 > 19 | teste um número da resposta: serve
3 \cdot 5 + 4 = 19 | a ponta dá igual, e não maior: o 5 fica de fora
```

A resposta é $(5, +\infty)$: qualquer número maior que 5.

## A regra extra

Ao **multiplicar ou dividir por um número negativo, vire o sinal**:

$$
-2x \le 8 \quad\Rightarrow\quad x \mathrel{\erro{\ge}} -4
$$

```conta
Por que vira: sem usar a regra
-2x \le 8 | o $x$ está com um número negativo
0 \le 8 + 2x | some $2x$ dos dois lados
-8 \le 2x | tire 8 dos dois lados
-4 \le x | divida por 2, positivo: o sinal fica
x \ge -4 | leia da direita para a esquerda: é o sinal virado
```

Desconfiou? Teste um número. Com $x = 0$: $-2 \cdot 0 = 0$, e $0 \le 8$ é verdade. O zero está em $x \ge -4$. Certo.

> [!sim] Fuja do negativo
>
> Dá para evitar a regra passando o $x$ para o lado em que ele fica positivo: $-2x \le 8$ vira $-8 \le 2x$, e daí $-4 \le x$.

## Duas condições ao mesmo tempo

$$
-1 < 2x + 3 \le 9
$$

Faça a mesma conta nas **três** partes:

```conta
Nas três ao mesmo tempo
-1 - 3 < 2x + 3 - 3 \le 9 - 3 | tire 3 de cada parte
-4 < 2x \le 6 | faça as contas
-2 < x \le 3 | divida cada parte por 2
```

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

Como $a > 0$, a curva sorri: positiva **fora** das raízes e negativa **entre** elas. Confira com um número de cada trecho:

```conta
Um teste por trecho, com $(x - 2)(x - 3)$
x = 0: \; (-2)(-3) = +6 | antes do 2: dois negativos, produto positivo
x = 2,5: \; (0,5)(-0,5) = -0,25 | entre as raízes: sinais diferentes, negativo
x = 4: \; (2)(1) = +2 | depois do 3: dois positivos
```

### 3. Escolha

Queremos $> 0$, então ficam os trechos de fora: $x < 2$ ou $x > 3$. As raízes não entram, porque ali dá zero.

> [!nao] Tirar a raiz dos dois lados
>
> De $x^2 < 9$ não sai apenas $x < 3$. O $-10$ é menor que 3, e o quadrado dele é 100. O certo é $-3 < x < 3$: passe o 9 para a esquerda e fatore, $(x + 3)(x - 3) < 0$, negativo só entre as raízes.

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

```conta
A prova, e um teste
(\sqrt{a} - \sqrt{b})^2 \ge 0 | todo quadrado é zero ou mais
a - 2\sqrt{ab} + b \ge 0 | abra: $(\sqrt{a})^2 = a$ e $\sqrt{a}\sqrt{b} = \sqrt{ab}$
a + b \ge 2\sqrt{ab} | some $2\sqrt{ab}$ dos dois lados
\frac{a + b}{2} \ge \sqrt{ab} | divida por 2
\frac{4 + 9}{2} = 6,5 \ge \sqrt{36} = 6 | com 4 e 9: a média comum ganha
```

Ela responde a problemas de verdade. Com 40 metros de cerca, qual é o maior terreno retangular? Os lados somam 20, então a média é 10, e a área $ab$ não passa de $10^2 = 100$ m². A igualdade só acontece com $a = b$: o melhor retângulo é o **quadrado**.

## Treine

**1.** Resolva $5 - 3x > 14$.

> [!resposta] Ver a resposta
>
> Tire 5 dos dois lados: $-3x > 9$.
>
> Divida por $-3$, que é negativo, e vire o sinal: **$x < -3$**.
>
> Teste com $-4$: $5 + 12 = 17 > 14$. Serve.

**2.** Resolva $x^2 \le 4x$.

> [!resposta] Ver a resposta
>
> Passe tudo para um lado: $x^2 - 4x \le 0$.
>
> Fatore: $x(x - 4) \le 0$, com raízes 0 e 4.
>
> A curva sorri, então é negativa entre elas, e as pontas entram por causa do “ou igual”: **$0 \le x \le 4$**.

**3.** Uma gráfica cobra R\$ 50 fixos mais R\$ 0,30 por cópia. Outra cobra R\$ 0,50 por cópia, sem taxa. A partir de quantas cópias a primeira compensa?

> [!resposta] Ver a resposta
>
> Com $x$ cópias: $50 + 0,30x < 0,50x$.
>
> Tire $0,30x$: $50 < 0,20x$. Divida por 0,20: $x > 250$.
>
> Em 250, empata: as duas cobram 125. A partir de **251** cópias.
