> [!definicao]
>
> A **função logarítmica**, $f(x) = \log_b x$, devolve o **expoente** que leva a base $b$ até $x$. Ela desfaz a [exponencial](/conceitos/funcao-exponencial).

> [!analogia] O jogo que fica mais difícil
>
> Para ir do nível 1 ao 2, você precisa de 10 pontos. Do 2 ao 3, de 100. Do 3 ao 4, de 1.000. O seu **nível** sempre pode subir, sem limite, mas cada degrau custa dez vezes mais que o anterior. O nível é o logaritmo dos pontos.

```figura
titulo: Uma é o espelho da outra
plano: -3 6 -3 6
altura: igual
tracejado neutro: -3 -3 6 6
passo: A exponencial 2ˣ leva o 2 ao 4: ponto (2, 4).
curva verde: 2^x
ponto verde: 2 4 | (2, 4) @ 1 4.4
passo: O logaritmo leva o 4 de volta ao 2: ponto (4, 2).
curva verde: 2^x
curva lilas: log2(x) 0.05 6
ponto verde: 2 4 | (2, 4) @ 1 4.4
ponto lilas: 4 2 | (4, 2) @ 4.4 1.3
segmento ambar: 2 4 4 2
passo: A parede também vira espelho: a exponencial não cruza o chão, e o log não cruza a parede x = 0.
curva neutro: 2^x
curva lilas: log2(x) 0.05 6
tracejado ambar: 0 -3 0 6
ponto lilas: 1 0 | (1, 0) @ 1.7 -0.6
```

## O retrato da função

| | $b^x$ | $\log_b x$ |
| --- | --- | --- |
| entra | qualquer real | só $x > 0$ |
| sai | só positivos | qualquer real |
| ponto certo | $(0, 1)$ | $(1, 0)$ |
| assíntota | $y = 0$ | $x = 0$ |

O domínio e a imagem trocaram de lugar, como em toda [função inversa](/conceitos/funcao-inversa).

Com $b > 1$, a curva sobe. Com $0 < b < 1$, desce. E os sinais seguem uma lógica simples para $b > 1$: números maiores que 1 têm logaritmo **positivo**, e entre 0 e 1, **negativo**.

$$
\log_2 8 = 3 \qquad \log_2 1 = 0 \qquad \log_2 \frac{1}{8} = -3
$$

```conta
As três, pela definição
\log_2 8 = 3 | porque $2^3 = 8$
\log_2 1 = 0 | porque $2^0 = 1$
\log_2 \frac{1}{8} = -3 | porque $2^{-3} = \frac{1}{2^3} = \frac{1}{8}$
\log_2 6 \approx 2,585 | entre 2 e 3, porque 6 está entre $2^2 = 4$ e $2^3 = 8$
```

```figura
titulo: Mexa na base
plano: -1 9 -4 4
altura: 260
controle: b 1.5 10 2 0.5
leitura: log na base {b}: passa por ({b}, 1)
curva verde: ln(x)/ln(b) 0.02 9
ponto ambar: 1 0
ponto lilas: b 1
```

## Devagar, mas sem teto

O logaritmo de 1 trilhão, na base 10, é só **12**. Cresce tão devagar que parece parar. Mas **não há teto**: peça a altura 1.000, e ele chega lá, em $x = 10^{1000}$.

Olhe quanto o $x$ precisa andar para a curva subir 1:

$$
\log_2: \quad 1 \to 2 \to 4 \to 8 \to 16 \to 32
$$

O primeiro degrau custou 1 passo. O quinto custou 16.

> [!atencao] Lento não é limitado
>
> $\log x$ e $\frac{x}{x + 1}$ parecem achatar igual. A segunda tem teto, 1, e nunca passa dele. O logaritmo passa de qualquer número.

## O domínio primeiro

O que está dentro do log precisa ser **positivo**. Em $f(x) = \log(6 - 2x)$:

$$
6 - 2x > 0 \quad\Rightarrow\quad 6 > 2x \quad\Rightarrow\quad x < 3
$$

Com $x = 2$, $\log 2$ existe. Com $x = 3$, seria $\log 0$. Com $x = 4$, $\log(-2)$. Os dois últimos não existem.

## Equações com logaritmo

**$\log_2 x + \log_2 (x - 2) = 3$**

### 1. Junte em um log só

$\log_2 [x(x - 2)] = 3$

### 2. Vire potência

$x(x - 2) = 2^3 = 8$

### 3. Resolva

$x^2 - 2x - 8 = 0$ dá $x = 4$ ou $x = -2$.

### 4. Confira o domínio

$x = -2$ exigiria $\log_2(-2)$, que não existe. Só vale $x = 4$. De fato, $\log_2 4 + \log_2 2 = 2 + 1 = 3$.

```conta
Os passos, abertos
\log_2 x + \log_2(x - 2) = \log_2[x(x - 2)] | soma de logs é log do produto
\log_2[x(x - 2)] = 3 \Leftrightarrow x(x - 2) = 2^3 | a definição de logaritmo
x^2 - 2x - 8 = 0 | abra e passe o 8
\Delta = 4 + 32 = 36 \Rightarrow x = \frac{2 \pm 6}{2} | Bhaskara
x = 4 \text{ ou } \erro{x = -2} | só o 4 deixa $x$ e $x - 2$ positivos
```

> [!nao] Pular a conferência
>
> Juntar os logaritmos **alarga** o domínio: o produto $x(x - 2)$ é positivo também quando os dois fatores são negativos. Surgem respostas falsas. Conferir faz parte da solução.

Em desigualdades, veja a base. Com base maior que 1, a ordem se mantém. Com base entre 0 e 1, a função desce, e o sinal **vira**.

## A escala que espreme o mundo

Em um gráfico comum, uma formiga e uma baleia não cabem juntas. Na **escala logarítmica**, cada passo multiplica por 10, e as duas cabem.

- **Decibéis:** $10 \cdot \log \frac{I}{I_0}$. Mais 10 dB são **dez vezes** mais energia. Mais 3 dB, cerca do dobro.
- **pH:** $-\log [\text{H}^+]$. O sinal de menos faz o ácido, com mais íons, ter pH **menor**.
- **Terremotos:** um ponto a mais na magnitude é uma onda dez vezes maior, com cerca de 32 vezes mais energia.

```conta
Os números da lista
90 - 80 = 10 = 10\log\frac{I_2}{I_1} | dois sons com 10 dB de diferença
\log\frac{I_2}{I_1} = 1 \Rightarrow \frac{I_2}{I_1} = 10^1 = 10 | dez vezes mais energia
10\log 2 \approx 10 \cdot 0,301 = 3,01 | dobrar a energia soma cerca de 3 dB
-\log 10^{-4} = 4 \qquad -\log 10^{-5} = 5 | pH: dez vezes mais íons dá um ponto **a menos**
```

Nessa escala, uma exponencial vira uma **reta**. Aplique o log em $y = a \cdot b^x$:

```conta
A curva que vira reta
\log y = \log(a \cdot b^x) | log dos dois lados
= \log a + \log b^x | produto vira soma
\log y = \log a + x \cdot \log b | o expoente desce: é a forma $B + Ax$
5, 50, 500: \; 0,7 \quad 1,7 \quad 2,7 | os logs de $5 \cdot 10^x$ sobem 1 por passo: uma reta
```

É a equação de uma reta com inclinação $\log b$. Assim se descobre se um crescimento é mesmo exponencial: em papel logarítmico, os pontos se alinham.

## Indo mais fundo: o ln e a área

O logaritmo de base $e$, o $\ln$, tem uma definição que não fala em expoente: é a **área** sob a curva $\frac{1}{t}$, de 1 até $x$.

```figura
titulo: ln 3 é esta área: cerca de 1,099
plano: 0 5 0 2.5
altura: 240
area lilas: 1/x 1 3 | ln 3 @ 1.8 0.25
curva verde: 1/x 0.38 5 | 1/t @ 0.95 1.8
```

Isso explica a regra do produto. A área de 1 a $ab$ é a de 1 a $a$ mais a de $a$ a $ab$. E a segunda é igual à de 1 a $b$: ela é $a$ vezes mais larga e $a$ vezes mais baixa. Portanto, $\ln(ab) = \ln a + \ln b$. Com números: $\ln 6 \approx 1,792$, e $\ln 2 + \ln 3 \approx 0,693 + 1,099 = 1,792$. No Cálculo, essa área é a primeira integral famosa.

## Treine

**1.** Ache o domínio de $f(x) = \log(x^2 - 9)$.

> [!resposta] Ver a resposta
>
> O de dentro é positivo: $x^2 - 9 > 0$.
>
> Fatore: $(x + 3)(x - 3) > 0$, com raízes $-3$ e 3.
>
> A curva sorri, então é positiva **fora** delas: **$x < -3$ ou $x > 3$**.

**2.** Resolva $\ln(2x - 1) = 0$.

> [!resposta] Ver a resposta
>
> O $\ln$ tem base $e$: $2x - 1 = e^0$.
>
> $e^0 = 1$, então $2x = 2$.
>
> **$x = 1$**. Prova: $\ln(2 - 1) = \ln 1 = 0$.

**3.** Um som tem 60 dB. Quantas vezes mais energia tem um de 90 dB?

> [!resposta] Ver a resposta
>
> São $90 - 60 = 30$ dB a mais.
>
> $10\log\frac{I_2}{I_1} = 30$, então $\log\frac{I_2}{I_1} = 3$.
>
> $\frac{I_2}{I_1} = 10^3$ = **1000 vezes**.
