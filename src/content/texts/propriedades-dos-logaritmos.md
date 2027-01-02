> [!definicao]
>
> As **propriedades dos logaritmos** trocam contas difíceis por fáceis: multiplicação vira soma, divisão vira subtração, e potência vira multiplicação. São as [propriedades das potências](/conceitos/propriedades-das-potencias) lidas ao contrário.

> [!analogia] Duas réguas que somam
>
> Imagine uma régua em que a distância do 1 até um número é o **logaritmo** dele. Encoste o pedaço “até 2” com o pedaço “até 4”, e a ponta cai no **8**. Você só juntou comprimentos, e saiu uma **multiplicação**. Engenheiros usaram essa régua, a de cálculo, até os anos 1970.

```figura
titulo: Somar distâncias multiplica os números
plano: -0.4 4.5 -1.7 2.2
altura: 220
eixos: nenhum
segmento neutro: 0 0 4 0
ponto neutro: 0 0 | 1 @ 0 -0.55
ponto neutro: 1 0 | 2 @ 1 -0.55
ponto neutro: 2 0 | 4 @ 2 -0.55
ponto neutro: 3 0 | 8 @ 3 -0.55
ponto neutro: 4 0 | 16 @ 4 -0.55
passo: Nesta régua, cada passo igual dobra o número.
texto neutro: 2 -1.35 | a distância até n é log₂ n
passo: Até o 2 há 1 passo: log₂ 2 = 1.
seta verde: 0 0.6 1 0.6 | log₂ 2 = 1 @ 0.5 1.1
passo: Emende a distância até o 4, que é 2.
seta verde: 0 0.6 1 0.6 | log₂ 2 = 1 @ 0.5 1.1
seta lilas: 1 0.6 3 0.6 | log₂ 4 = 2 @ 2.1 1.1
passo: A soma, 3, cai no 8, que é 2 · 4.
seta verde: 0 0.6 1 0.6 | log₂ 2 = 1 @ 0.5 1.1
seta lilas: 1 0.6 3 0.6 | log₂ 4 = 2 @ 2.1 1.1
ponto ambar: 3 0
texto ambar: 2 -1.35 | log₂ 8 = 1 + 2 = 3
```

## Todas de uma vez

| Propriedade | Fórmula |
| --- | --- |
| 1. Log de um | $\log_b 1 = 0$ |
| 2. Log da base | $\log_b b = 1$ |
| 3. Log e potência se desfazem | $\log_b (b^x) = x$ e $b^{\log_b x} = x$ |
| 4. Produto | $\log_b (m \cdot n) = \log_b m + \log_b n$ |
| 5. Divisão | $\log_b \dfrac{m}{n} = \log_b m - \log_b n$ |
| 6. Potência | $\log_b (m^k) = k \cdot \log_b m$ |
| 7. Raiz | $\log_b \sqrt[k]{m} = \dfrac{\log_b m}{k}$ |
| 8. Mudança de base | $\log_b m = \dfrac{\log_c m}{\log_c b}$ |
| 9. Troca de lugar | $\log_b m = \dfrac{1}{\log_m b}$ |
| 10. Expoente na base | $\log_{b^k} m = \dfrac{1}{k} \log_b m$ |

> [!atencao] As condições
>
> O número dentro do log é **positivo**, e a base é **positiva e diferente de 1**. Na regra 9, o $m$ vira base, então também não pode ser 1.

Agora, uma por uma.

## 1, 2 e 3. As que saem da definição

O logaritmo é o expoente que falta: $\log_b a = x$ quer dizer $b^x = a$. Então:

- **$\log_b 1 = 0$**, porque $b^0 = 1$.
- **$\log_b b = 1$**, porque $b^1 = b$.
- **$\log_b (b^x) = x$**: “a que expoente elevo $b$ para chegar em $b^x$?” A $x$, claro.
- **$b^{\log_b x} = x$**: elevar ao expoente certo chega aonde se queria.

$$
\log_7 1 = 0 \qquad \log_7 7 = 1 \qquad \log_2 2^{50} = 50 \qquad 3^{\log_3 11} = 11
$$

## 4. Produto vira soma

$$
\log_b(\verde{m} \cdot \lilas{n}) = \log_b \verde{m} + \log_b \lilas{n}
$$

```conta
Por quê
x = \log_b \verde{m} \qquad y = \log_b \lilas{n} | dê nome aos dois logaritmos
\verde{m} = b^x \qquad \lilas{n} = b^y | pela definição: o log é o expoente
\verde{m} \cdot \lilas{n} = b^x \cdot b^y = b^{x + y} | mesma base: os expoentes se somam
\log_b(\verde{m} \cdot \lilas{n}) = x + y | a que expoente elevo $b$? A $x + y$
= \log_b \verde{m} + \log_b \lilas{n} | troque os nomes de volta
```

```conta
Exemplo
\log_6 4 + \log_6 9 | mesma base, somando: junte
= \log_6(4 \cdot 9) = \log_6 36 | vira o log do produto
= 2 | porque $6^2 = 36$
\log_6 4 \approx 0,774 \quad \log_6 9 \approx 1,226 | confira: a soma é mesmo 2
```

Sozinhos, $\log_6 4$ e $\log_6 9$ são números feios. Juntos, dão 2.

> [!nao] Soma dentro não é soma fora
>
> $\log_b(m + n)$ **não se separa**. Teste: $\log_2(8 + 8) = \log_2 16 = 4$, mas $\log_2 8 + \log_2 8 = 6$.

## 5. Divisão vira subtração

$$
\log_b \frac{\verde{m}}{\lilas{n}} = \log_b \verde{m} - \log_b \lilas{n}
$$

```conta
Por quê, e um exemplo
\frac{\verde{m}}{\lilas{n}} = \frac{b^x}{b^y} = b^{x - y} | os mesmos nomes de antes: dividir subtrai os expoentes
\log_b\frac{\verde{m}}{\lilas{n}} = x - y = \log_b \verde{m} - \log_b \lilas{n} | o expoente é a diferença
\log_2 40 - \log_2 5 = \log_2\frac{40}{5} | com números: junte em uma divisão
= \log_2 8 = 3 | $2^3 = 8$
```

Um caso particular útil: $\log_b \frac{1}{n} = -\log_b n$, porque $\log_b 1 = 0$. Em livros antigos, ele se chama **cologaritmo**.

> [!nao] Log da divisão não é divisão de logs
>
> $\frac{\log_2 8}{\log_2 2} = \frac{3}{1} = 3$, e $\log_2 \frac{8}{2} = 2$. A divisão de dois logs é outra coisa: a mudança de base.

## 6. O expoente desce

$$
\log_b(m^{\ambar{k}}) = \ambar{k} \cdot \log_b m
$$

**Por quê:** $m^3$ é $m \cdot m \cdot m$, e o produto vira soma: $\log m + \log m + \log m = 3\log m$. Para qualquer $k$, inteiro ou não:

```conta
Por quê, e um exemplo
m = b^x | com $x = \log_b m$
m^{\ambar{k}} = (b^x)^{\ambar{k}} = b^{\ambar{k}x} | potência de potência: multiplique
\log_b(m^{\ambar{k}}) = \ambar{k}x = \ambar{k}\log_b m | leia o expoente
\log_2 8^{\ambar{5}} = \ambar{5} \cdot \log_2 8 = 5 \cdot 3 = 15 | com números
8^5 = (2^3)^5 = 2^{15} | prova
```

É a propriedade mais importante: ela **solta um $x$ preso no expoente**.

> [!nao] Só desce o expoente do número
>
> Em $\log_b(m^k)$, o $k$ desce. Em $(\log_b m)^k$, o log **inteiro** está elevado, e nada desce. $\log_2(8^2) = 6$, e $(\log_2 8)^2 = 9$.

## 7. Raiz vira divisão

Raiz é expoente $\frac{1}{k}$, e ele desce:

$$
\log_b \sqrt[\ambar{k}]{m} = \log_b m^{\frac{1}{\ambar{k}}} = \frac{\log_b m}{\ambar{k}}
$$

$$
\log_{10} \sqrt[3]{100} = \frac{\log_{10} 100}{3} = \frac{2}{3}
$$

Confira pela potência: $\sqrt[3]{100} = \sqrt[3]{10^2} = 10^{\frac{2}{3}}$, e o expoente é mesmo $\frac{2}{3}$.

## 8. Mudança de base

$$
\log_{\lilas{b}} \verde{m} = \frac{\log_c \verde{m}}{\log_c \lilas{b}}
$$

A base nova, $c$, é **você** quem escolhe. O número fica em cima, e a base antiga vai para baixo.

```conta
Por quê
\lilas{b}^x = \verde{m} | é o que quer dizer $x = \log_b m$
\log_c(\lilas{b}^x) = \log_c \verde{m} | o mesmo log, de base $c$, nos dois lados
x \cdot \log_c \lilas{b} = \log_c \verde{m} | regra 6: o $x$ desce
x = \frac{\log_c \verde{m}}{\log_c \lilas{b}} | divida por $\log_c b$
```

```conta
Exemplo
\log_8 32 = \frac{\log_2 32}{\log_2 8} | escolha a base 2
= \frac{5}{3} | $2^5 = 32$ e $2^3 = 8$
8^{\frac{5}{3}} = (\sqrt[3]{8})^5 = 2^5 = 32 | prova
```

Escolher a base 2 foi o truque: tanto 32 quanto 8 são potências de 2.

## 9 e 10. Os dois filhotes

São a mudança de base, com escolhas espertas.

**Trocar de lugar** inverte: $\log_{25} 5 = \frac{1}{\log_5 25} = \frac{1}{2}$.

**Expoente na base** desce dividindo: $\log_{2^3} 32 = \frac{1}{3} \log_2 32 = \frac{5}{3}$. É o exemplo anterior, em uma linha.

E um encadeamento elegante, em que o meio se cancela:

$$
\log_a b \cdot \log_b c = \log_a c
$$

```conta
Os três saem da mudança de base
\log_b m = \frac{\log_m m}{\log_m b} = \frac{1}{\log_m b} | trocar de lugar: escolha $c = m$
\log_{b^k} m = \frac{\log_b m}{\log_b b^k} = \frac{\log_b m}{k} | expoente na base: escolha $c = b$
\log_a b \cdot \log_b c = \log_a b \cdot \frac{\log_a c}{\log_a b} = \log_a c | encadear: ponha o segundo na base $a$ e cancele
\log_2 8 \cdot \log_8 64 = 3 \cdot 2 = 6 = \log_2 64 | teste com números
```

## O que NÃO é propriedade

| Parece certo | Teste com números |
| --- | --- |
| $\erro{\log(m + n) = \log m + \log n}$ | $\log_2 16 = 4$, e $3 + 3 = 6$ |
| $\erro{\log(m - n) = \log m - \log n}$ | $\log_2(8 - 4) = 2$, e $3 - 2 = 1$ |
| $\erro{\log m \cdot \log n = \log(mn)}$ | $\log_2 4 \cdot \log_2 8 = 6$, e $\log_2 32 = 5$ |
| $\erro{\frac{\log m}{\log n} = \log \frac{m}{n}}$ | $\frac{3}{1} = 3$, e $\log_2 4 = 2$ |

## Usar nos dois sentidos

**Abrir** um logaritmo, para ver as peças:

```conta
Abrir
\log\frac{x^2\sqrt{y}}{z} = \log(x^2\sqrt{y}) - \log z | a divisão primeiro: vira subtração
= \log x^2 + \log y^{\frac{1}{2}} - \log z | o produto vira soma; a raiz é expoente $\frac{1}{2}$
= 2\log x + \frac{1}{2}\log y - \log z | os expoentes descem
```

**Juntar** vários em um, para resolver equações:

```conta
Juntar
2\log_3 x + \log_3 5 - \log_3 4 | três logs, todos na base 3
= \log_3 x^2 + \log_3 5 - \log_3 4 | suba o 2
= \log_3(5x^2) - \log_3 4 | soma vira produto
= \log_3\frac{5x^2}{4} | subtração vira divisão
```

> [!sim] A ordem para juntar
>
> Primeiro **suba** os números da frente como expoentes. Depois junte: os que somam vão para cima, e os que subtraem, para baixo.

## Resolver uma equação passo a passo

**$\log_3 (x + 6) - \log_3 x = 2$**

### 1. Junte

Regra 5: $\log_3 \frac{x + 6}{x} = 2$

### 2. Volte para potência

$\frac{x + 6}{x} = 3^2 = 9$

### 3. Resolva

$x + 6 = 9x$, então $6 = 8x$ e $x = \frac{6}{8} = \frac{3}{4}$

### 4. Confira

$x$ e $x + 6$ são positivos. Vale. E $\frac{6,75}{0,75} = 9$.

## Indo mais fundo: um detalhe que derruba

A regra 6 com expoente **par** esconde uma armadilha. Compare:

- $\log(x^2)$ existe para todo $x \neq 0$, inclusive $x = -5$.
- $2\log x$ só existe para $x > 0$.

As duas não têm o mesmo domínio. O certo, para todo $x \neq 0$, é:

$$
\log(x^2) = 2\log \lvert x \rvert
$$

Veja o estrago em $\log(x^2) = 4$. Descendo o 2 sem cuidado, $\log x = 2$, e só aparece $x = 100$. Mas $x^2 = 10^4$ tem **duas** soluções: $100$ e $-100$. Com o módulo: $2\log\lvert x \rvert = 4$, então $\log\lvert x \rvert = 2$ e $\lvert x \rvert = 100$, que traz as duas.

## Treine

**1.** Calcule $\log_2 24 - \log_2 3$.

> [!resposta] Ver a resposta
>
> Subtração de logs de mesma base é log da divisão: $\log_2 \frac{24}{3}$.
>
> $\frac{24}{3} = 8$, e $2^3 = 8$.
>
> **3**.

**2.** Se $\log 2 \approx 0,301$, quanto é $\log 5$?

> [!resposta] Ver a resposta
>
> Escreva o 5 com 10 e 2: $5 = \frac{10}{2}$.
>
> $\log 5 = \log 10 - \log 2 = 1 - 0,301$.
>
> **0,699**.

**3.** Calcule $\log_{27} 9$.

> [!resposta] Ver a resposta
>
> 9 e 27 são potências de 3: mude para a base 3.
>
> $\log_{27} 9 = \frac{\log_3 9}{\log_3 27}$ = **$\frac{2}{3}$**.
>
> Prova: $27^{\frac{2}{3}} = (\sqrt[3]{27})^2 = 3^2 = 9$.

**4.** Escreva como um logaritmo só: $3\log a - \frac{1}{2}\log b$.

> [!resposta] Ver a resposta
>
> Suba os números: $3\log a = \log a^3$ e $\frac{1}{2}\log b = \log b^{\frac{1}{2}} = \log\sqrt{b}$.
>
> Subtração vira divisão: $\log a^3 - \log \sqrt{b}$ = **$\log \frac{a^3}{\sqrt{b}}$**.

**5.** Resolva $5^x = 200$, com uma casa decimal.

> [!resposta] Ver a resposta
>
> Aplique o log: $\log 5^x = \log 200$, e o $x$ desce: $x \cdot \log 5 = \log 200$.
>
> $\log 200 = \log 2 + \log 100 \approx 0,301 + 2 = 2,301$.
>
> $x \approx \frac{2,301}{0,699} \approx$ **3,3**. Faz sentido: $5^3 = 125$ e $5^4 = 625$.
