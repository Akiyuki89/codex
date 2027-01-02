> [!definicao]
>
> $X$ tem distribuição **uniforme** no intervalo $[a, b]$ se

$$
f(x) = \frac{1}{b - a} \;\text{ para } a \le x \le b
$$

$$
E(X) = \frac{a + b}{2} \qquad \text{Var}(X) = \frac{(b-a)^2}{12}
$$

> [!analogia] O metrô das 8
>
> Os trens passam de 10 em 10 minutos, certinhos. Você chega sem olhar o relógio. Sua espera pode ser qualquer coisa entre 0 e 10 minutos, e nenhum valor é preferido. Esperar entre 2 e 5 minutos tem chance de $\frac{3}{10}$: o **tamanho do pedaço** sobre o tamanho todo.

```figura
titulo: O retângulo tem sempre área 1
plano: -0.7 10.7 -0.06 0.62
altura: 250
eixos: x
marcas: 1 0
controle: b 2 10 10 1
controle: c 0 2 2 0.25
leitura: de 0 a {b}: altura {1/b}, e até {c} a chance é {100*c/b}%
retangulo neutro: 0 0 b 1/b
retangulo verde: 0 0 c 1/b
segmento ambar: b/2 0 b/2 1/b
```

## De onde vêm a densidade e a média

```conta
A altura do retângulo
\text{base} = b - a | o tamanho do intervalo
(b - a) \cdot h = 1 | a área de toda densidade é 1, e a altura $h$ é constante
h = \frac{1}{b - a} | divida pela base
P(c \le X \le d) = (d - c) \cdot \frac{1}{b - a} | um pedaço é um retângulo com a mesma altura
= \frac{d - c}{b - a} | tamanho do pedaço sobre o tamanho todo
```

```conta
A média é o meio
E(X) = \int_a^b x \cdot \frac{1}{b-a}\,dx | valor vezes densidade
= \frac{1}{b-a}\left[\frac{x^2}{2}\right]_a^b = \frac{b^2 - a^2}{2(b-a)} | a constante sai; integre $x$
= \frac{(b - a)(b + a)}{2(b - a)} | diferença de quadrados em cima
= \frac{a + b}{2} | $b - a$ cancela
```

## Passo a passo

**Espera uniforme entre 0 e 10 minutos.**

### 1. Menos de 3 minutos

$\frac{3}{10} = 30\%$

### 2. Mais de 6

$\frac{4}{10} = 40\%$

### 3. Média e desvio

$5$ min e $\frac{10}{\sqrt{12}} \approx 2{,}89$ min

### 4. Já esperei 6. Chance de esperar mais de 8?

sobraram 4 minutos, 2 deles servem: $\frac{2}{4} = 50\%$

```conta
Os números da espera
\frac{3 - 0}{10} = 0,3 \qquad \frac{10 - 6}{10} = 0,4 | pedaço sobre total
E(X) = \frac{0 + 10}{2} = 5 | o meio
\text{Var}(X) = \frac{(10 - 0)^2}{12} = \frac{100}{12} \approx 8,33 | largura ao quadrado sobre 12
\sigma = \sqrt{8,33} \approx 2,89 | a raiz
P(X > 8 \mid X > 6) = \frac{2/10}{4/10} = \frac{1}{2} | a condicional do passo 4
```

No passo 4, a espera **tem memória**: quem já esperou sabe que o trem está mais perto. Compare com a [exponencial](/conceitos/distribuicao-exponencial), que não tem.

## De onde vem o 12

Comece com a largura 1, de 0 a 1, e depois estique.

```conta
O caso de largura 1
E(U^2) = \int_0^1 u^2\,du = \left[\frac{u^3}{3}\right]_0^1 = \frac{1}{3} | a média dos quadrados, com densidade 1
E(U)^2 = \left(\frac{1}{2}\right)^2 = \frac{1}{4} | o quadrado da média
\text{Var}(U) = \frac{1}{3} - \frac{1}{4} = \frac{4 - 3}{12} = \frac{1}{12} | mesmo denominador: aí nasce o 12
```

```conta
Qualquer largura
X = a + (b - a)U | estique por $b - a$ e desloque por $a$
\text{Var}(X) = (b-a)^2 \cdot \text{Var}(U) | o deslocamento não conta; o fator sai ao quadrado
= \frac{(b-a)^2}{12} | a fórmula do começo
```

## Onde aparece

- **Arredondamento:** ao arredondar para o inteiro, o erro é uniforme entre $-0{,}5$ e $0{,}5$, com desvio $0{,}29$.
- **Sorteios:** o computador gera uniformes de 0 a 1, e delas saem [todas as outras](/conceitos/transformar-uma-variavel-aleatoria).
- **Falta de informação:** quando só se sabem os limites.

> [!atencao] A altura pode passar de 1
>
> De 0 a $0{,}2$, a densidade é 5. Tudo certo: a área é $5 \cdot 0{,}2 = 1$.

> [!nao] Uniforme em uma coisa, torta em outra
>
> Se o lado de um quadrado é uniforme entre 0 e 1, a área **não é**. “Ao acaso” sempre depende de **qual** medida foi sorteada.

## Treine

**1.** $X$ uniforme entre 5 e 25. $P(X > 20)$?

> [!resposta] Ver a resposta
>
> Pedaço: de 20 a 25, tamanho 5. Total: de 5 a 25, tamanho 20.
>
> $$
> \frac{5}{20} = 0{,}25 = 25\%
> $$

**2.** Média e variância dessa variável?

> [!resposta] Ver a resposta
>
> Média: $\frac{5 + 25}{2} = 15$.
>
> $$
> \text{Var}(X) = \frac{(25 - 5)^2}{12} = \frac{400}{12} \approx 33{,}3
> $$

**3.** Quebre um palito de 10 cm em um ponto ao acaso. Chance de o maior pedaço ter mais de 7 cm?

> [!resposta] Ver a resposta
>
> Se o corte cai antes de 3, o pedaço da direita passa de 7. Se cai depois de 7, é o da esquerda.
>
> $$
> \frac{3}{10} + \frac{3}{10} = \frac{6}{10} = 60\%
> $$
