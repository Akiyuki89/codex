> [!definicao]
>
> Na **função exponencial**, $f(x) = a \cdot b^x$, o $x$ está no **expoente**. A cada passo, o valor é **multiplicado** pelo mesmo número $b$, em vez de somado.

> [!analogia] As ninfeias do lago
>
> Uma planta dobra de tamanho a cada dia e cobre o lago inteiro em 30 dias. Em que dia ela cobria **metade**? No 29. E no dia 25, cobria só 3%, e ninguém se preocupava. O crescimento exponencial parece inofensivo até quase o último minuto.

```conta
Volte no tempo, um dia por vez
\text{dia } 30: \; 1 | o lago inteiro
\text{dia } 29: \; \frac{1}{2} = 50\% | se dobrou para chegar ao 30, no 29 era a metade
\text{dia } 25: \; \left(\frac{1}{2}\right)^5 = \frac{1}{32} \approx 3\% | cinco dias antes: cinco metades
```

```figura
titulo: Somar 2 ou multiplicar por 2
plano: 0 6 0 34
altura: 270
passo: Somando 2 a cada passo, a linha é reta e previsível.
curva neutro: 1+2*x
ponto neutro: 0 1
ponto neutro: 1 3
ponto neutro: 2 5
ponto neutro: 3 7
ponto neutro: 4 9
ponto neutro: 5 11
passo: Dobrando, no começo ela fica até para trás: 1, 2, 4.
curva neutro: 1+2*x
curva verde: 2^x 0 2
ponto verde: 0 1
ponto verde: 1 2
ponto verde: 2 4
passo: Do terceiro passo em diante, ela foge: 8, 16, 32.
curva neutro: 1+2*x | soma 2 @ 5.3 9
curva verde: 2^x | dobra @ 4 23
ponto verde: 0 1
ponto verde: 1 2
ponto verde: 2 4
ponto verde: 3 8
ponto verde: 4 16
ponto verde: 5 32
```

## As duas peças

$$
f(x) = \ambar{a} \cdot \verde{b}^{\,x}
$$

- **$\ambar{a}$:** o valor inicial, porque $b^0 = 1$ e $f(0) = a$.
- **$\verde{b}$:** o **fator**, por quanto se multiplica a cada passo. Precisa ser positivo e diferente de 1.

| O fator $b$ | O que acontece | Exemplo |
| --- | --- | --- |
| $b > 1$ | cresce, cada vez mais rápido | dívida no cartão |
| $0 < b < 1$ | encolhe, cada vez mais devagar | remédio saindo do corpo |

```figura
titulo: Mexa no fator
plano: -4 4 -1 9
altura: 270
controle: b 0.2 3 2 0.1
leitura: y = {b} elevado a x
curva verde: b^x
ponto ambar: 0 1
ponto lilas: 1 b
```

A curva passa sempre por $(0, 1)$, nunca encosta no eixo $x$ e nunca fica negativa. O eixo é uma **assíntota**.

> [!nao] Não confunda com potência
>
> $x^2$ e $2^x$ são famílias diferentes. Na primeira, a **base** varia. Na segunda, o **expoente**. Com $x = 10$, dão 100 e 1.024. Com $x = 20$, 400 e mais de um milhão.

## Da porcentagem para o fator

Crescer 5% é ficar com 105%: multiplique por $1,05$. Cair 12% é ficar com 88%: multiplique por $0,88$.

$$
b = 1 + \text{taxa}
$$

**Juros compostos.** R\$ 1.000 a 1% ao mês, por 12 meses:

```conta
Mês a mês, e depois de uma vez
1000 \cdot 1,01 = 1010 | fim do mês 1
1010 \cdot 1,01 = 1020,10 | fim do mês 2: os 10 centavos são juros dos juros
1000 \cdot \underbrace{1,01 \cdot 1,01 \cdots 1,01}_{12} = 1000 \cdot 1,01^{12} | doze meses: doze fatores iguais
\approx 1000 \cdot 1,12683 = 1126,83 | o saldo no fim do ano
```

São 12,68% no ano, e não 12%. A diferença são os **juros dos juros**.

> [!atencao] A mesma conta contra você
>
> Uma dívida de R\$ 1.000 a 12% ao mês, sem pagar nada por um ano, vira $1000 \cdot 1,12^{12} \approx 3896$ reais. Quase quadruplicou.

## Encolher: a meia-vida

Muita coisa se perde **em proporção** ao que resta: remédio no sangue, café esfriando, material radioativo. **Meia-vida** é o tempo para cair à metade.

Um remédio de 80 mg com meia-vida de 6 horas, depois de $t$ horas:

$$
q(t) = 80 \cdot \left(\frac{1}{2}\right)^{\frac{t}{6}}
$$

```conta
Com números
t = 18: \; \frac{18}{6} = 3 | o expoente conta quantas meias-vidas passaram
q(18) = 80 \cdot \left(\frac{1}{2}\right)^3 = 80 \cdot \frac{1}{8} = 10 | é o caminho $80 \to 40 \to 20 \to 10$ mg
t = 3: \; q(3) = 80 \cdot \left(\frac{1}{2}\right)^{0,5} \approx 80 \cdot 0,707 \approx 56,6 | também vale no meio do caminho
```

## O número e

Um banco imaginário paga **100% ao ano**. Com R\$ 1, você termina com R\$ 2. E se ele pagar 50% a cada seis meses? Rende sobre o que já rendeu: $1,5^2 = 2,25$. Divida o ano cada vez mais:

| Pagamentos por ano | Conta | Resultado |
| --- | --- | --- |
| 1 | $(1 + 1)^1$ | $2$ |
| 2 | $(1 + \frac{1}{2})^2$ | $2,25$ |
| 12 | $(1 + \frac{1}{12})^{12}$ | $2,613$ |
| 365 | $(1 + \frac{1}{365})^{365}$ | $2,7146$ |
| um milhão | $(1 + \frac{1}{10^6})^{10^6}$ | $2,71828$ |

O crescimento não explode. Ele se aproxima de um número:

$$
e = 2,718281828\ldots
$$

O $e$ é irracional, como o $\pi$, e é a base preferida da matemática. O motivo aparece no Cálculo: $e^x$ é a única exponencial cuja **velocidade de crescimento é igual ao próprio valor**.

Qualquer exponencial pode ser escrita com ele, usando $\ln$, o [logaritmo](/conceitos/potencias-e-logaritmos) de base $e$:

$$
b^x = e^{x \cdot \ln b}
$$

```conta
De onde vem
b = e^{\ln b} | $\ln b$ é, por definição, o expoente que leva $e$ até $b$
b^x = \left(e^{\ln b}\right)^x = e^{x \cdot \ln b} | potência de potência: multiplique os expoentes
2^3 = e^{3 \cdot 0,6931} = e^{2,0794} \approx 8 | teste com $b = 2$ e $x = 3$
```

## Resolver equações

**Dá para igualar as bases?** Então iguale os expoentes:

```conta
Resolver $4^x = 32$
(2^2)^x = 2^5 | os dois são potências de 2
2^{2x} = 2^5 | potência de potência
2x = 5 \Rightarrow x = \frac{5}{2} | bases iguais: iguale os expoentes
4^{\frac{5}{2}} = (\sqrt{4})^5 = 2^5 = 32 | prova
```

**Não dá?** Use o logaritmo. Em $3^x = 20$:

```conta
Resolver $3^x = 20$
\log 3^x = \log 20 | aplique o logaritmo nos dois lados
x \cdot \log 3 = \log 20 | o expoente desce
x = \frac{\log 20}{\log 3} \approx \frac{1,3010}{0,4771} \approx 2,727 | divida
3^2 = 9 \quad 3^3 = 27 | faz sentido: o 20 está entre os dois
```

## Indo mais fundo: a frase que define tudo

Uma função é linear quando, em passos iguais, a **diferença** é constante. É exponencial quando, em passos iguais, a **razão** é constante:

$$
\frac{f(x + 1)}{f(x)} = \frac{a \cdot b^{x + 1}}{a \cdot b^x} = b
$$

Isso dá um teste prático. Uma tabela mostra $5, 15, 45, 135$, para $x = 0, 1, 2, 3$.

```conta
Linear ou exponencial?
15 - 5 = 10 \quad 45 - 15 = 30 \quad 135 - 45 = 90 | as diferenças mudam: não é linear
\frac{15}{5} = 3 \quad \frac{45}{15} = 3 \quad \frac{135}{45} = 3 | as razões são iguais: é exponencial, com $b = 3$
f(0) = 5 \Rightarrow a = 5 | o valor inicial
f(x) = 5 \cdot 3^x | confira: $5 \cdot 3^3 = 5 \cdot 27 = 135$
```

E um aviso sobre o mundo: nada cresce exponencialmente para sempre. O lago acaba, a comida acaba, as pessoas a contagiar acabam. Na prática, a curva se dobra e vira um “S”, a **logística**:

$$
f(x) = \frac{L}{1 + e^{-k(x - x_0)}}
$$

O $L$ é o teto. No começo, ela é quase igual a uma exponencial, e é por isso que prever o teto cedo é tão difícil.

## Treine

**1.** Uma cidade de 50 mil pessoas cresce 2% ao ano. Quantas terá em 10 anos?

> [!resposta] Ver a resposta
>
> O fator é $1 + 0,02 = 1,02$, aplicado 10 vezes.
>
> $1,02^{10} \approx 1,219$.
>
> $50000 \cdot 1,219 \approx$ **60.950 pessoas**. Mais que os 60.000 de somar 2% dez vezes.

**2.** Resolva $9^{x - 1} = 27$.

> [!resposta] Ver a resposta
>
> Tudo em base 3: $(3^2)^{x - 1} = 3^3$.
>
> $3^{2x - 2} = 3^3$, então $2x - 2 = 3$.
>
> $2x = 5$: **$x = \frac{5}{2}$**. Prova: $9^{\frac{3}{2}} = 3^3 = 27$.

**3.** Um carro perde 15% do valor por ano. Em quantos anos vale metade?

> [!resposta] Ver a resposta
>
> Sobram 85% a cada ano: $V \cdot 0,85^t = 0,5V$. O $V$ se cancela.
>
> $0,85^t = 0,5$, então $t \cdot \log 0,85 = \log 0,5$.
>
> $t = \frac{\log 0,5}{\log 0,85} \approx \frac{-0,3010}{-0,0706} \approx$ **4,3 anos**.
