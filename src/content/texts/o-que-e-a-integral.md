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

## Indo mais fundo: Arquimedes chegou lá antes

Por volta de 250 a.C., **Arquimedes** achou a área entre uma parábola e uma reta. Encaixou um triângulo. Nos dois vãos que sobraram, outros dois, menores. Depois quatro. Cada leva somava **um quarto** da área da anterior:

$$
1 + \frac{1}{4} + \frac{1}{16} + \frac{1}{64} + \ldots = \frac{4}{3}
$$

A área é $\frac{4}{3}$ do primeiro triângulo. Ele fez uma integral, com uma soma infinita dentro, quase dois mil anos antes de alguém inventar o símbolo $\int$. O que lhe faltava era um método **geral**: cada curva nova exigia uma ideia nova. O Cálculo trocou a genialidade por uma receita que qualquer pessoa pode seguir.

## Treine

**1.** Uma torneira solta 3 litros por minuto durante 8 minutos. Qual é a integral da vazão?

> [!resposta] Ver a resposta
>
> $3 \cdot 8 = 24$ litros.

**2.** Quanto vale $\int_0^4 x\, dx$? Use geometria.

> [!resposta] Ver a resposta
>
> Triângulo de base 4 e altura 4: **8**.

**3.** Se $f(x)$ está em reais por dia e $x$ em dias, em que unidade está $\int f\, dx$?

> [!resposta] Ver a resposta
>
> Em **reais**.
