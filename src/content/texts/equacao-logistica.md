> [!definicao]
>
> A **equação logística** é o crescimento exponencial com um **freio**. $M$ é o máximo que o ambiente sustenta:

$$
P' = kP\left(1 - \frac{P}{M}\right)
$$

> [!analogia] A fofoca na escola
>
> No primeiro dia, poucos sabem, então espalha devagar. Depois, muita gente conta para muita gente: explode. No fim, quase todo mundo já sabe, e quem quer contar não acha **quem não saiba**. A fofoca para por falta de ouvintes. Devagar, rápido, devagar: é a curva em **S**.

```figura
titulo: Mude o limite e a partida
plano: -0.5 10 -0.8 7
altura: 310
controle: m 2 6 4 0.5
controle: p 0.1 6.5 0.2 0.2
leitura: limite {m}   mais rápido em P = {m/2}
tracejado ambar: 0 m 10 m
curva verde: m/(1+(m-p)/p*exp(-x)) 0 10
ponto lilas: 0 p
```

## Ler o freio

| Se $P$ é | $1 - \frac{P}{M}$ | Então |
| --- | --- | --- |
| pequeno | quase 1 | exponencial |
| $\frac{M}{2}$ | $\frac{1}{2}$ | o mais rápido |
| quase $M$ | quase 0 | quase para |
| maior que $M$ | negativo | diminui |

$P = 0$ e $P = M$ são os [equilíbrios](/conceitos/campo-de-direcoes). $M$ é estável, e 0, instável.

## A solução

$$
P(t) = \frac{M}{1 + Ae^{-kt}} \qquad\qquad A = \frac{M - P_0}{P_0}
$$

De onde vem: é [separável](/conceitos/equacoes-separaveis), e a integral pede [frações parciais](/conceitos/fracoes-parciais):

$$
\frac{M}{P(M - P)} = \frac{1}{P} + \frac{1}{M - P}
$$

Integrando: $\ln\frac{P}{M - P} = kt + C$. Isole $P$, e pronto.

## Usar

**Uma escola tem 1.000 alunos. Dez sabem da fofoca, e $k = 1$ por dia. Quando metade saberá?**

### 1. A constante

$A = \frac{1000 - 10}{10} = 99$

### 2. A solução

$P = \frac{1000}{1 + 99e^{-t}}$

### 3. Iguale a 500

$1 + 99e^{-t} = 2$

### 4. Isole t

$t = \ln 99 \approx 4,6$ dias

No sexto dia, já são cerca de 803. No décimo, 996.

## O ponto da virada

```figura
titulo: A curva em S e a velocidade dela
plano: -0.5 10 -0.15 1.2
altura: 290
marcas: 2 0.5
curva verde: 1/(1+99*exp(-x)) 0 10
passo: Até a metade, acelera.
segmento ambar: 4.595 0 4.595 0.5
ponto ambar: 4.595 0.5 | metade @ 3.6 0.6
passo: A velocidade é um sino, com pico bem na metade.
curva lilas: 1/(1+99*exp(-x))*(1-1/(1+99*exp(-x))) 0 10
ponto ambar: 4.595 0.25
```

O crescimento é máximo em $P = \frac{M}{2}$, com valor $\frac{kM}{4}$. É o [ponto de inflexão](/conceitos/concavidade-e-ponto-de-inflexao).

**Na pesca:** a população de peixes repõe mais rápido quando está na metade da capacidade. Dali se tira a maior pesca que o cardume aguenta para sempre. Pescar um pouco acima disso leva ao colapso.

> [!nao] Concluir pelo começo
>
> Nos primeiros dias, logística e exponencial são indistinguíveis. Muita previsão desastrosa nasceu de esticar o começo de um S. E, com poucos dados, o limite $M$ é justamente o que **não** dá para estimar.

> [!nao] Trocar A de cabeça para baixo
>
> $A = \frac{M - P_0}{P_0}$. Confira em $t = 0$: $\frac{M}{1 + A} = P_0$.

## Onde aparece

| Área | $M$ é |
| --- | --- |
| ecologia | o que o ambiente sustenta |
| tecnologia | todos os que vão comprar |
| epidemia simples | os que podem pegar |
| redes neurais | 1, na função sigmoide |

## Indo mais fundo: quando o relógio anda aos saltos

Troque o tempo contínuo por **gerações**: insetos que nascem, põem ovos e morrem, uma vez por ano. A regra vira $x_{n+1} = r\, x_n(1 - x_n)$. Parece a mesma coisa. Não é.

- $r = 2,8$: estabiliza em um valor.
- $r = 3,2$: um ano muito, um ano pouco, para sempre.
- $r = 3,5$: um ciclo de quatro anos.
- $r = 3,9$: **caos**. Nunca se repete, e mudar o começo na sexta casa decimal muda tudo em poucas dezenas de anos.

Em 1976, o biólogo Robert May publicou esse resultado com um apelo: que se ensinasse essa equação nas escolas, para as pessoas perderem a ilusão de que regras simples dão resultados simples. Ecologistas viam populações subindo e descendo sem padrão e procuravam culpados: clima, doença, predador. Às vezes não há culpado. É só uma multiplicação e uma subtração.

## Treine

**1.** $P' = 0,5P\left(1 - \frac{P}{200}\right)$. Qual é a capacidade?

> [!resposta] Ver a resposta
>
> 200.

**2.** Na mesma equação, qual é o maior crescimento?

> [!resposta] Ver a resposta
>
> Em $P = 100$: $0,5 \cdot 100 \cdot 0,5 = 25$.

**3.** Se $P_0 = 300$, o que acontece?

> [!resposta] Ver a resposta
>
> O freio é negativo: desce até 200.
