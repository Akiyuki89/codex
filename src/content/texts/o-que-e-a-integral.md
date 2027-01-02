> [!definicao]
>
> A **integral** soma infinitos pedacinhos de algo que **muda** o tempo todo. No gráfico, o resultado é a **área** entre a curva e o eixo.

$$
\int_{\lilas{a}}^{\lilas{b}} \verde{f(x)}\, \ambar{dx}
$$

> [!analogia] Medir a piscina de forma torta
>
> Uma piscina tem a borda curva. Que área ela tem? Estenda **ripas** de madeira, lado a lado, de uma ponta à outra. Cada ripa é quase um retângulo: fácil de medir. Some todas. Sobraram uns cantinhos? Use ripas **mais finas**. Com ripas finíssimas, o erro some. A integral é isso, levado até o fim.

```figura
titulo: Mais ripas, menos sobra
plano: -0.4 6 -0.4 4.6
altura: 270
controle: n 2 40 4 1
leitura: {n} ripas: área {soma((3+sen((k-0.5)*5/n+0.5))*5/n,1,n)}
marcas: 1 1
retangulos lilas: 3+sen(x) 0.5 5.5 n 0.5
curva verde: 3+sen(x) 0.5 5.5
```

## Ler o símbolo

| Pedaço | O que é |
| --- | --- |
| $\int$ | um **S** esticado, de *soma* |
| $a$ e $b$ | onde começa e onde termina |
| $f(x)$ | a **altura** da ripa em $x$ |
| $dx$ | a **largura** da ripa, minúscula |

Juntos: “some, de $a$ até $b$, altura vezes largurinha”.

> [!sim] Leia o dx como uma medida
>
> $f(x)\, dx$ é uma **multiplicação**: a área de uma ripa. O $\int$ na frente manda somar todas. O $dx$ não é enfeite: ele diz em que direção as ripas estão enfileiradas.

## Área é acúmulo

Um carro anda a 60 km/h por 2 horas. Distância: $60 \cdot 2 = 120$ km. No gráfico da velocidade, é um retângulo de altura 60 e largura 2. **A área é a distância.**

Se a velocidade varia, a figura deixa de ser um retângulo, mas a ideia continua: a área embaixo é a distância.

**Com números.** Um carro arranca devagar, e a velocidade cresce: $v(t) = 20t$, em km/h, por 3 horas. Corte o tempo em 3 fatias de 1 hora. Em cada uma, use a velocidade do **meio** da hora.

```conta
Somar as fatias
20 \cdot 0,5 = 10 \Rightarrow 10 \cdot 1 = 10\ \text{km} | 1ª hora: a velocidade no meio dela, vezes 1 hora
20 \cdot 1,5 = 30 \Rightarrow 30 \cdot 1 = 30\ \text{km} | 2ª hora: ele já anda mais rápido
20 \cdot 2,5 = 50 \Rightarrow 50 \cdot 1 = 50\ \text{km} | 3ª hora
10 + 30 + 50 = 90\ \text{km} | some as fatias: é isso que o $\int$ manda fazer
```

```conta
Conferir pelo desenho
v(3) = 20 \cdot 3 = 60 | a velocidade no fim: é a altura do gráfico
\frac{3 \cdot 60}{2} = 90\ \text{km} | $20t$ é uma reta que sai do zero: a área é um triângulo
\int_0^3 20t\, dt = 90 | a soma das fatias e a área deram o mesmo número
```

```figura
titulo: A área embaixo da velocidade é a distância
plano: -0.3 5.4 -8 80
altura: 260
marcas: 1 20
passo: Velocidade constante: um retângulo. 60 · 2 = 120 km.
curva verde: 60 0 2
area verde: 60 0 2
texto verde: 1 30 | 120 km
passo: Velocidade que varia: a área ainda é a distância.
curva verde: 60*sen(pi*x/5) 0 5
area verde: 60*sen(pi*x/5) 0 5
texto verde: 2.5 25 | distância
```

A unidade confirma: altura em km/h, vezes largura em h, dá **km**.

| A altura é | A largura é | A área é |
| --- | --- | --- |
| velocidade | tempo | distância |
| vazão (L/min) | tempo | litros |
| potência (kW) | tempo | energia |
| força | distância | trabalho |

A conta de luz é uma integral.

## Dois tipos, dois resultados

- **Integral definida**, $\int_a^b f(x)\, dx$: tem começo e fim. O resultado é um **número**.
- **Integral indefinida**, $\int f(x)\, dx$: não tem limites. O resultado é uma **função**, a [antiderivada](/conceitos/antiderivadas).

Parecem coisas sem relação: uma é área, a outra é desfazer derivada. O [teorema fundamental](/conceitos/teorema-fundamental-do-calculo) mostra que uma calcula a outra.

> [!nao] “Integral é área, e área é positiva”
>
> Onde a curva está **abaixo** do eixo, a altura é negativa, e a contribuição também. A integral é uma área **com sinal**: o que está em cima soma, e o que está embaixo desconta.

## Como se calcula

1. **Pela geometria**, se a figura for conhecida. $\int_0^3 2x\, dx$ é um triângulo de base 3 e altura 6: área 9.
2. **Pela definição**, com [somas de Riemann](/conceitos/somas-de-riemann). Trabalhoso, serve para entender.
3. **Pela antiderivada**. É o jeito do dia a dia: uma linha.
4. **Numericamente**, quando não há fórmula. O computador soma ripas.

Os quatro caminhos dão o mesmo número. Veja $\int_0^3 2x\, dx$ por três deles.

```conta
Pela geometria
f(3) = 2 \cdot 3 = 6 | a altura no fim; no começo, $f(0) = 0$
\frac{3 \cdot 6}{2} = 9 | triângulo: base vezes altura, dividido por 2
```

```conta
Pela antiderivada
(x^2)' = 2x | procure quem tem derivada $2x$: é $x^2$
3^2 - 0^2 = 9 | o valor no fim menos o valor no começo
```

```conta
Por ripas, medindo a altura na direita de cada uma
2 \cdot 1 + 4 \cdot 1 + 6 \cdot 1 = 12 | 3 ripas de largura 1: sobra bastante
0,1 \cdot (0,2 + 0,4 + \cdots + 6) = 9,3 | 30 ripas de largura 0,1: sobra pouco
0,01 \cdot (0,02 + 0,04 + \cdots + 6) = 9,03 | 300 ripas: está chegando a 9
```

## Indo mais fundo: Arquimedes chegou lá antes

Por volta de 250 a.C., **Arquimedes** achou a área entre uma parábola e uma reta. Encaixou um triângulo. Nos dois vãos que sobraram, outros dois, menores. Depois quatro. Cada leva somava **um quarto** da área da anterior:

$$
1 + \frac{1}{4} + \frac{1}{16} + \frac{1}{64} + \ldots = \frac{4}{3}
$$

```conta
De onde vem o $\frac{4}{3}$
S = 1 + \verde{\frac{1}{4} + \frac{1}{16} + \ldots} | chame a soma inteira de $S$
4S = 4 + \verde{1 + \frac{1}{4} + \frac{1}{16} + \ldots} | multiplique cada parcela por 4
4S = 4 + S | depois do 4, apareceu a soma $S$ de novo
3S = 4 | tire um $S$ de cada lado
S = \frac{4}{3} | divida por 3
```

Somando com paciência: $1$; depois $1,25$; $1,3125$; $1,3281$; $1,3320$. Está chegando a $1,3333$.

A área é $\frac{4}{3}$ do primeiro triângulo. Ele fez uma integral, com uma soma infinita dentro, quase dois mil anos antes de alguém inventar o símbolo $\int$. O que lhe faltava era um método **geral**: cada curva nova exigia uma ideia nova. O Cálculo trocou a genialidade por uma receita que qualquer pessoa pode seguir.

## Treine

**1.** Uma torneira solta 3 litros por minuto durante 8 minutos. Qual é a integral da vazão?

> [!resposta] Ver a resposta
>
> A vazão é sempre 3: o gráfico é um retângulo de altura 3 e largura 8.
>
> $$
> \int_0^8 3\, dt = 3 \cdot 8 = 24
> $$
>
> São **24 litros**. A unidade confirma: litros por minuto, vezes minutos, dá litros.

**2.** Quanto vale $\int_0^4 x\, dx$? Use geometria.

> [!resposta] Ver a resposta
>
> A altura é $x$: começa em $0$ e termina em $4$. O desenho é um triângulo de base 4 e altura 4.
>
> $$
> \frac{4 \cdot 4}{2} = 8
> $$
>
> Conferindo com a antiderivada $\frac{x^2}{2}$: $\frac{16}{2} - 0$ = **8**.

**3.** Se $f(x)$ está em reais por dia e $x$ em dias, em que unidade está $\int f\, dx$?

> [!resposta] Ver a resposta
>
> Altura vezes largura: $\frac{\text{reais}}{\text{dia}} \cdot \text{dia}$. Os dias se cancelam, e sobra **reais**.
