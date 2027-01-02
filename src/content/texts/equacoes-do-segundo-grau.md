> [!definicao]
>
> Uma equação do **2º grau** tem o $x$ elevado ao quadrado: $ax^2 + bx + c = 0$, com $a \neq 0$. As respostas se chamam **raízes**, e podem ser duas, uma ou nenhuma.

> [!analogia] A bola jogada para cima
>
> Você joga uma bola e pergunta: “em que momento ela está a 2 metros do chão?”. São **dois** momentos: um na subida e outro na descida. Se perguntar pela altura máxima, é **um** só. Se perguntar por uma altura a que ela nunca chega, **nenhum**.

```figura
titulo: Quantas vezes a curva toca o chão
plano: -1 5 -3 6
passo: Delta positivo: a curva cruza o eixo em dois lugares. Duas raízes.
curva verde: (x-1)*(x-3)
ponto ambar: 1 0 | 1 @ 0.7 -0.8
ponto ambar: 3 0 | 3 @ 3.3 -0.8
passo: Delta zero: ela só encosta. Uma raiz.
curva verde: (x-2)^2
ponto ambar: 2 0 | 2 @ 2 -0.9
passo: Delta negativo: ela passa por cima. Nenhuma raiz real.
curva verde: (x-2)^2+1.5
```

## Antes da fórmula, veja se precisa dela

**Falta o termo do meio.** Isole o quadrado e tire a raiz, sem esquecer os **dois** sinais:

$$
x^2 - 25 = 0 \;\Rightarrow\; x^2 = 25 \;\Rightarrow\; x = \pm 5
$$

**Falta o número solto.** Coloque o $x$ em evidência:

$$
x^2 - 6x = 0 \;\Rightarrow\; x(x - 6) = 0 \;\Rightarrow\; x = 0 \text{ ou } x = 6
$$

O segundo caso usa uma ideia preciosa: **se um produto dá zero, algum dos fatores é zero**.

$$
A \cdot B = 0 \quad\Leftrightarrow\quad A = 0 \ \text{ ou }\ B = 0
$$

> [!nao] Dividir os dois lados por x
>
> Em $x^2 = 6x$, dividir por $x$ dá $x = 6$, e a resposta $x = 0$ **some**. Você dividiu por algo que podia ser zero. Passe tudo para um lado e fatore.

## Soma e produto

Quando $a = 1$, procure dois números de cabeça. Em $x^2 - 5x + 6 = 0$, eles precisam **somar 5** e **multiplicar 6**: são 2 e 3.

$$
\verde{x_1 + x_2} = -\frac{b}{a} \qquad\qquad \lilas{x_1 \cdot x_2} = \frac{c}{a}
$$

```conta
De onde vem
a(x - x_1)(x - x_2) = 0 | se $x_1$ e $x_2$ são as raízes, é este produto que zera nelas
ax^2 - a\verde{(x_1 + x_2)}x + a\lilas{x_1x_2} = 0 | abra os parênteses
-a\verde{(x_1 + x_2)} = b \Rightarrow \verde{x_1 + x_2} = -\frac{b}{a} | compare com $ax^2 + bx + c$: o termo do meio
a\lilas{x_1x_2} = c \Rightarrow \lilas{x_1x_2} = \frac{c}{a} | e o último
2 + 3 = 5 \quad 2 \cdot 3 = 6 | no exemplo, $-\frac{-5}{1} = 5$ e $\frac{6}{1} = 6$
```

## A fórmula que resolve todas

Primeiro, o **discriminante**, chamado de delta:

$$
\Delta = b^2 - 4ac
$$

Depois, a fórmula de **Bhaskara**:

$$
x = \frac{-b \pm \sqrt{\Delta}}{2a}
$$

O $\pm$ guarda duas contas em uma: com $+$ e com $-$.

**Exemplo:** $2x^2 - 7x + 3 = 0$. Aqui $a = 2$, $b = -7$ e $c = 3$.

```conta
Bhaskara, linha a linha
\Delta = (-7)^2 - 4 \cdot 2 \cdot 3 | $b^2 - 4ac$
\Delta = 49 - 24 = 25 | positivo: duas raízes
x = \frac{-(-7) \pm \sqrt{25}}{2 \cdot 2} = \frac{7 \pm 5}{4} | ponha na fórmula
x_1 = \frac{7 + 5}{4} = \frac{12}{4} = 3 | com o sinal de mais
x_2 = \frac{7 - 5}{4} = \frac{2}{4} = \frac{1}{2} | com o de menos
```

```conta
A prova real
2 \cdot 3^2 - 7 \cdot 3 + 3 = 18 - 21 + 3 = 0 | ponha $x = 3$ na equação
2 \cdot \frac{1}{4} - 7 \cdot \frac{1}{2} + 3 = 0,5 - 3,5 + 3 = 0 | ponha $x = \frac{1}{2}$
```

> [!atencao] Os sinais derrubam mais gente que a fórmula
>
> O $b$ leva o sinal dele junto: em $-7x$, $b$ é $-7$, então $-b$ é $+7$. E $b^2$ nunca é negativo: $(-7)^2 = +49$.

## O que o delta conta antes da hora

| $\Delta$ | Raízes reais | No desenho |
| --- | --- | --- |
| $\Delta > 0$ | duas, diferentes | corta o eixo em dois pontos |
| $\Delta = 0$ | uma, repetida | encosta |
| $\Delta < 0$ | nenhuma | não toca |

Com $\Delta < 0$, haveria raiz de número negativo. Entre os reais, a resposta é “não existe”. Nos [complexos](/conceitos/numeros-complexos), ela aparece.

```figura
titulo: Mexa em a, b e c e veja as raízes surgirem e sumirem
plano: -6 6 -8 8
controle: a -2 2 1 0.5
controle: b -5 5 -1 1
controle: c -6 6 -2 1
leitura: Δ = {b^2-4*a*c}
curva verde: a*x^2+b*x+c
ponto ambar: (-b-raiz(b^2-4*a*c))/(2*a) 0
ponto ambar: (-b+raiz(b^2-4*a*c))/(2*a) 0
```

## Indo mais fundo: de onde vem a fórmula

Ela é a técnica de **completar o quadrado**, feita com letras. Comece com $ax^2 + bx + c = 0$.

### 1. Divida tudo por a

E mande o número solto para o outro lado: $x^2 + \frac{b}{a}x = -\frac{c}{a}$.

### 2. Complete o quadrado

Some, dos dois lados, a metade do coeficiente do meio ao quadrado:

$x^2 + \frac{b}{a}x + \lilas{\frac{b^2}{4a^2}} = \lilas{\frac{b^2}{4a^2}} - \frac{c}{a}$

### 3. Feche o quadrado

À esquerda há um quadrado perfeito. À direita, junte em uma fração só:

$\left(x + \frac{b}{2a}\right)^2 = \frac{b^2 - 4ac}{4a^2}$

### 4. Tire a raiz

$x + \frac{b}{2a} = \pm\frac{\sqrt{b^2 - 4ac}}{2a}$. Passe o $\frac{b}{2a}$, e está pronta.

Veja as duas contas lado a lado: primeiro com letras, depois com a equação do exemplo.

```conta
Com letras
x^2 + \frac{b}{a}x = -\frac{c}{a} | divida por $a$ e passe o número solto
x^2 + 2 \cdot \frac{b}{2a} \cdot x = -\frac{c}{a} | escreva o meio como o dobro de um produto
x^2 + \frac{b}{a}x + \lilas{\frac{b^2}{4a^2}} = \lilas{\frac{b^2}{4a^2}} - \frac{c}{a} | some $\left(\frac{b}{2a}\right)^2$ dos dois lados
\left(x + \frac{b}{2a}\right)^2 = \frac{b^2}{4a^2} - \frac{4ac}{4a^2} | feche o quadrado; $\frac{c}{a} = \frac{4ac}{4a^2}$
\left(x + \frac{b}{2a}\right)^2 = \frac{b^2 - 4ac}{4a^2} | uma fração só: apareceu o **delta**
x + \frac{b}{2a} = \pm\frac{\sqrt{b^2 - 4ac}}{2a} | tire a raiz, com os dois sinais; $\sqrt{4a^2}$ dá $2a$, a menos do sinal
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} | tire $\frac{b}{2a}$ dos dois lados
```

```conta
Com números: $2x^2 - 7x + 3 = 0$
x^2 - \frac{7}{2}x = -\frac{3}{2} | divida por 2 e passe o 3
x^2 - \frac{7}{2}x + \lilas{\frac{49}{16}} = \lilas{\frac{49}{16}} - \frac{24}{16} | a metade de $\frac{7}{2}$ é $\frac{7}{4}$, que ao quadrado dá $\frac{49}{16}$
\left(x - \frac{7}{4}\right)^2 = \frac{25}{16} | feche o quadrado: o 25 é o delta
x - \frac{7}{4} = \pm\frac{5}{4} | tire a raiz
x = \frac{7 \pm 5}{4} \Rightarrow 3 \text{ ou } \frac{1}{2} | as mesmas respostas da fórmula
```

E a soma? Some as duas raízes da fórmula: as partes com $\sqrt{\Delta}$ se cancelam e sobra $\frac{-2b}{2a} = -\frac{b}{a}$, como antes. O nome “Bhaskara”, aliás, é costume brasileiro. O matemático indiano viveu no século XII, e métodos para essas equações já existiam na Babilônia muito antes.

## Um problema de verdade

**Um terreno retangular tem 3 metros a mais de comprimento que de largura, e 40 m² de área. Quais são as medidas?**

Largura $x$, comprimento $x + 3$:

```conta
Da história à resposta
x(x + 3) = 40 | área é largura vezes comprimento
x^2 + 3x - 40 = 0 | abra e deixe o zero de um lado
\Delta = 3^2 - 4 \cdot 1 \cdot (-40) = 9 + 160 = 169 | menos com menos dá mais
x = \frac{-3 \pm \sqrt{169}}{2} = \frac{-3 \pm 13}{2} | $13^2 = 169$
x = \frac{10}{2} = 5 \text{ ou } x = \frac{-16}{2} = -8 | uma conta para cada sinal
```

Largura negativa não existe, então descarte o $-8$. O terreno tem **5 m por 8 m**.

## Treine

**1.** Resolva $x^2 - 9x + 20 = 0$ de cabeça.

> [!resposta] Ver a resposta
>
> Precisam somar $-\frac{-9}{1} = 9$ e multiplicar 20.
>
> Pares com produto 20: $1 \cdot 20$, $2 \cdot 10$, $4 \cdot 5$. Só $4 + 5 = 9$.
>
> **4 e 5**. Prova: $16 - 36 + 20 = 0$ e $25 - 45 + 20 = 0$.

**2.** Resolva $3x^2 + 2x - 1 = 0$.

> [!resposta] Ver a resposta
>
> $a = 3$, $b = 2$ e $c = -1$: $\Delta = 2^2 - 4 \cdot 3 \cdot (-1) = 4 + 12 = 16$.
>
> $$
> x = \frac{-2 \pm 4}{6} \;\Rightarrow\; x = \frac{2}{6} = \frac{1}{3} \ \text{ ou }\ x = \frac{-6}{6} = -1
> $$
>
> Prova com $-1$: $3 - 2 - 1 = 0$.

**3.** Para que valor de $k$ a equação $x^2 - 6x + k = 0$ tem uma raiz só?

> [!resposta] Ver a resposta
>
> Uma raiz só pede $\Delta = 0$.
>
> $(-6)^2 - 4 \cdot 1 \cdot k = 36 - 4k = 0$, então $4k = 36$ e **$k = 9$**.
>
> De fato, $x^2 - 6x + 9 = (x - 3)^2$, que só zera em 3.
