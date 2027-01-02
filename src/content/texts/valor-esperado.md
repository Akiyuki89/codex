> [!definicao]
>
> O **valor esperado** (ou esperança) de $X$ é a média dos valores, com peso igual à chance de cada um:

$$
E(X) = \sum_x x \cdot p(x) \qquad E(X) = \int_{-\infty}^{\infty} x\,f(x)\,dx
$$

> [!analogia] A gangorra
>
> Ponha pesos em uma tábua: em cada valor, um peso do tamanho da chance. Onde apoiar o dedo para a tábua ficar **equilibrada**? Esse ponto é o valor esperado. Um peso pequeno, mas muito longe, puxa o dedo para o lado dele.

```figura
titulo: Mexa em um peso e a gangorra acompanha
plano: -0.7 10.7 -0.16 0.72
altura: 250
eixos: x
marcas: 1 0
controle: v 4 10 10 1
leitura: valores 1, 2, 3 e {v}, com 25% cada: E(X) = {(6+v)/4}
retangulos verde: 0.25 0.8 1.2 1 0.5
retangulos verde: 0.25 1.8 2.2 1 0.5
retangulos verde: 0.25 2.8 3.2 1 0.5
retangulos lilas: 0.25 v-0.2 v+0.2 1 0.5
segmento ambar: (6+v)/4 -0.13 (6+v)/4 0.5
texto ambar: (6+v)/4 0.58 | equilíbrio
```

## Passo a passo: o dado

### 1. Cada valor vezes a chance

$1 \cdot \frac{1}{6} + 2 \cdot \frac{1}{6} + \cdots + 6 \cdot \frac{1}{6}$

### 2. Some

$\frac{21}{6} = 3{,}5$

```conta
A média do dado, aberta
E(X) = 1 \cdot \frac{1}{6} + 2 \cdot \frac{1}{6} + \cdots + 6 \cdot \frac{1}{6} | cada valor vezes a sua chance
= \frac{1}{6}(1 + 2 + 3 + 4 + 5 + 6) | todas têm $\frac{1}{6}$: ponha em evidência
= \frac{21}{6} = 3,5 | a soma é 21
```

De onde vem essa conta? Ela é a média comum de muitos lançamentos:

```conta
Da média de sempre à fórmula
\frac{1 \cdot n_1 + 2 \cdot n_2 + \cdots + 6 \cdot n_6}{n} | em $n$ lançamentos, o 1 saiu $n_1$ vezes, o 2 saiu $n_2$...
= 1 \cdot \frac{n_1}{n} + 2 \cdot \frac{n_2}{n} + \cdots + 6 \cdot \frac{n_6}{n} | separe a fração em parcelas
\frac{n_1}{n} \to p(1), \quad \frac{n_2}{n} \to p(2), \ \ldots | com muitos lançamentos, a frequência vira a chance
E(X) = \sum_x x \cdot p(x) | por isso cada valor pesa a sua chance
```

Nenhum dado mostra 3,5. O valor esperado é a **média de muitos** lançamentos, e não uma previsão do próximo.

## A rifa vale a pena?

**Bilhete de R\$ 5, prêmio de R\$ 1000, 400 bilhetes.** Seu ganho:

| Resultado | Ganho | Chance |
| --- | --- | --- |
| ganha | $+995$ | $\frac{1}{400}$ |
| perde | $-5$ | $\frac{399}{400}$ |

```conta
O ganho médio de um bilhete
E = 995 \cdot \frac{1}{400} + (-5) \cdot \frac{399}{400} | cada ganho vezes a sua chance
= \frac{995 - 1\,995}{400} | mesmo denominador; $5 \cdot 399 = 1\,995$
= \frac{-1\,000}{400} = -2,50 | em média, cada bilhete perde R\$ 2,50
400 \cdot 5 - 1\,000 = 1\,000 | prova: a rifa arrecada 2 000, paga 1 000 e fica com 1 000
```

Cada bilhete perde, **em média**, R\$ 2,50. Ninguém perde exatamente isso. Mas quem compra 100 bilhetes por ano perde perto de R\$ 250.

Um jogo é **justo** quando $E = 0$.

## O seguro também tem valor esperado negativo

O carro vale R\$ 50 mil, a chance de roubo é 1%, e o seguro custa R\$ 900. Na média, você perderia $50\,000 \cdot 0{,}01 = 500$ reais sem seguro. Pagar 900 “perde” $900 - 500 = 400$. E pode valer a pena: 900 cabem no bolso, 50 mil não. A média não conta **o tamanho do susto**. Para isso existe a [variância](/conceitos/variancia-de-uma-variavel-aleatoria).

## Na contínua

**$f(x) = \frac{x}{2}$, de 0 a 2.**

```conta
A média por integral
E(X) = \int_0^2 x \cdot \frac{x}{2}\,dx | o valor vezes a densidade; a soma vira integral
= \int_0^2 \frac{x^2}{2}\,dx | $x$ vezes $x$ é $x^2$
= \left[\frac{x^3}{6}\right]_0^2 | a integral de $x^2$ é $\frac{x^3}{3}$; dividida por 2, dá $\frac{x^3}{6}$
= \frac{8}{6} - 0 = \frac{4}{3} \approx 1,33 | mais perto de 2 do que de 0: a curva sobe
```

> [!atencao] Esperado não é o mais provável
>
> Em uma loteria, o resultado mais provável é perder tudo. O valor esperado é um número no meio, que **nunca** acontece. Não leia “esperado” como “o que eu espero ver”.

> [!nao] Às vezes não existe
>
> Um jogo paga R\$ 2 se a primeira cara sair no 1º lançamento, 4 no 2º, 8 no 3º, sempre dobrando. $E = 2 \cdot \frac{1}{2} + 4 \cdot \frac{1}{4} + 8 \cdot \frac{1}{8} + \cdots = 1 + 1 + 1 + \cdots$: infinito. Mesmo assim, ninguém pagaria R\$ 1000 para jogar. É o paradoxo de São Petersburgo.

## Treine

**1.** $X$ vale 0, 10 ou 50, com chances 0,6, 0,3 e 0,1. Quanto é $E(X)$?

> [!resposta] Ver a resposta
>
> Cada valor vezes a chance:
>
> $$
> 0 \cdot 0{,}6 + 10 \cdot 0{,}3 + 50 \cdot 0{,}1
> $$
>
> $$
> 0 + 3 + 5 = 8
> $$

**2.** Você ganha R\$ 12 se sair 6 no dado e perde R\$ 2 se não. Jogaria?

> [!resposta] Ver a resposta
>
> Ganha 12 com chance $\frac{1}{6}$ e perde 2 com chance $\frac{5}{6}$:
>
> $$
> 12 \cdot \frac{1}{6} - 2 \cdot \frac{5}{6} = \frac{12}{6} - \frac{10}{6}
> $$
>
> $$
> \frac{2}{6} \approx +0{,}33
> $$
>
> **Sim**, a longo prazo: 33 centavos por rodada.

**3.** Três moedas: quantas caras, em média?

> [!resposta] Ver a resposta
>
> Use a tabela das três moedas:
>
> $$
> 0 \cdot \frac{1}{8} + 1 \cdot \frac{3}{8} + 2 \cdot \frac{3}{8} + 3 \cdot \frac{1}{8}
> $$
>
> $$
> \frac{0 + 3 + 6 + 3}{8} = \frac{12}{8} = 1{,}5
> $$
