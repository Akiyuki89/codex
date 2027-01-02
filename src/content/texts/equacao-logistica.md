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

De onde vem: é [separável](/conceitos/equacoes-separaveis), e a integral pede [frações parciais](/conceitos/fracoes-parciais).

```conta
Separar e quebrar a fração
\frac{dP}{dt} = kP \cdot \frac{M - P}{M} | escreva o freio com um denominador só
\frac{M\, dP}{P(M - P)} = k\, dt | tudo que tem $P$ para a esquerda
\frac{1}{P} + \frac{1}{M - P} = \frac{(M - P) + P}{P(M - P)} | some duas frações simples, para testar
= \frac{M}{P(M - P)} | deu a nossa: pode trocar
\left(\frac{1}{P} + \frac{1}{M - P}\right) dP = k\, dt | agora cada pedaço se integra sozinho
```

```conta
Integrar e isolar o $P$
\ln P - \ln(M - P) = kt + C | no segundo, a derivada de $M - P$ é $-1$: aparece um menos
\ln\frac{M - P}{P} = -kt - C | troque o sinal de tudo: a fração se inverte
\frac{M - P}{P} = A e^{-kt} | exponencial dos dois lados, com $A = e^{-C}$
A = \frac{M - P_0}{P_0} | a mesma linha em $t = 0$, quando $P = P_0$ e $e^0 = 1$
\frac{M}{P} - 1 = A e^{-kt} | separe a fração: $\frac{P}{P} = 1$
\frac{M}{P} = 1 + A e^{-kt} | passe o 1
P = \frac{M}{1 + A e^{-kt}} | inverta e multiplique por $M$
```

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

```conta
Achar o dia em que metade sabe
500 = \frac{1000}{1 + 99e^{-t}} | metade dos 1.000 alunos
1 + 99e^{-t} = \frac{1000}{500} = 2 | troque de lugar: multiplique e divida
99e^{-t} = 1 \Rightarrow e^{-t} = \frac{1}{99} | passe o 1 e divida por 99
e^{t} = 99 | inverta os dois lados
t = \ln 99 \approx 4,6 | logaritmo dos dois lados
```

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

```conta
Por que é na metade
v(P) = kP\left(1 - \frac{P}{M}\right) = kP - \frac{kP^2}{M} | a velocidade, como função de $P$: uma parábola virada para baixo
v'(P) = k - \frac{2kP}{M} = 0 | o topo é onde a derivada zera
\frac{2P}{M} = 1 \Rightarrow P = \frac{M}{2} | divida por $k$ e isole
v\left(\frac{M}{2}\right) = k \cdot \frac{M}{2} \cdot \frac{1}{2} = \frac{kM}{4} | o freio na metade vale $1 - \frac{1}{2}$
\frac{1 \cdot 1000}{4} = 250 | na escola: no auge, 250 alunos novos por dia
```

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

```conta
Os primeiros anos, com $r = 3,2$ e $x_0 = 0,5$
x_1 = 3,2 \cdot 0,5 \cdot 0,5 = 0,8 | vezes a população e vezes o espaço que falta
x_2 = 3,2 \cdot 0,8 \cdot 0,2 = 0,512 | um ano cheio, um ano vazio
x_3 = 3,2 \cdot 0,512 \cdot 0,488 \approx 0,800 | voltou para o alto
x_4 = 3,2 \cdot 0,800 \cdot 0,200 \approx 0,513 | e para baixo: fica alternando
```

Em 1976, o biólogo Robert May publicou esse resultado com um apelo: que se ensinasse essa equação nas escolas, para as pessoas perderem a ilusão de que regras simples dão resultados simples. Ecologistas viam populações subindo e descendo sem padrão e procuravam culpados: clima, doença, predador. Às vezes não há culpado. É só uma multiplicação e uma subtração.

## Treine

**1.** $P' = 0,5P\left(1 - \frac{P}{200}\right)$. Qual é a capacidade?

> [!resposta] Ver a resposta
>
> Compare com $kP\left(1 - \frac{P}{M}\right)$: o que divide o $P$ é o $M$.
>
> **200**. Confira: em $P = 200$, o freio é $1 - 1 = 0$, e a população para.

**2.** Na mesma equação, qual é o maior crescimento?

> [!resposta] Ver a resposta
>
> O máximo é na metade: $P = \frac{200}{2} = 100$.
>
> $0,5 \cdot 100 \cdot \left(1 - \frac{100}{200}\right) = 50 \cdot 0,5$ = **25** por unidade de tempo.

**3.** Se $P_0 = 300$, o que acontece?

> [!resposta] Ver a resposta
>
> $1 - \frac{300}{200} = -0,5$.
>
> $P' = 0,5 \cdot 300 \cdot (-0,5) = -75$: a população cai.
>
> Ela **desce até 200** e estaciona ali.
