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

Nenhum dado mostra 3,5. O valor esperado é a **média de muitos** lançamentos, e não uma previsão do próximo.

## A rifa vale a pena?

**Bilhete de R\$ 5, prêmio de R\$ 1000, 400 bilhetes.** Seu ganho:

| Resultado | Ganho | Chance |
| --- | --- | --- |
| ganha | $+995$ | $\frac{1}{400}$ |
| perde | $-5$ | $\frac{399}{400}$ |

$$
E = \frac{995 - 5 \cdot 399}{400} = \frac{-1000}{400} = -2{,}50
$$

Cada bilhete perde, **em média**, R\$ 2,50. Ninguém perde exatamente isso. Mas quem compra 100 bilhetes por ano perde perto de R\$ 250.

Um jogo é **justo** quando $E = 0$.

## O seguro também tem valor esperado negativo

O carro vale R\$ 50 mil, a chance de roubo é 1%, e o seguro custa R\$ 900. Na média, você perderia R\$ 500 sem seguro. Pagar 900 “perde” 400. E pode valer a pena: 900 cabem no bolso, 50 mil não. A média não conta **o tamanho do susto**. Para isso existe a [variância](/conceitos/variancia-de-uma-variavel-aleatoria).

## Na contínua

**$f(x) = \frac{x}{2}$, de 0 a 2.**

$$
E(X) = \int_0^2 x \cdot \frac{x}{2}\,dx = \left[\frac{x^3}{6}\right]_0^2 = \frac{4}{3}
$$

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
> $0 + 3 + 5 = 8$.

**2.** Você ganha R\$ 12 se sair 6 no dado e perde R\$ 2 se não. Jogaria?

> [!resposta] Ver a resposta
>
> $\frac{12}{6} - \frac{10}{6} \approx +0{,}33$: sim, a longo prazo.

**3.** Três moedas: quantas caras, em média?

> [!resposta] Ver a resposta
>
> $0 \cdot \frac{1}{8} + 1 \cdot \frac{3}{8} + 2 \cdot \frac{3}{8} + 3 \cdot \frac{1}{8} = 1{,}5$.
