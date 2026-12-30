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

**Por quê:** chame $\log_b m = x$ e $\log_b n = y$. Então $m = b^x$ e $n = b^y$. Multiplicando, os expoentes se somam:

$$
m \cdot n = b^x \cdot b^y = b^{x + y} \quad\Rightarrow\quad \log_b(m \cdot n) = x + y
$$

**Exemplo:**

$$
\log_6 4 + \log_6 9 = \log_6 (4 \cdot 9) = \log_6 36 = 2
$$

Sozinhos, $\log_6 4$ e $\log_6 9$ são números feios. Juntos, dão 2.

> [!nao] Soma dentro não é soma fora
>
> $\log_b(m + n)$ **não se separa**. Teste: $\log_2(8 + 8) = \log_2 16 = 4$, mas $\log_2 8 + \log_2 8 = 6$.

## 5. Divisão vira subtração

$$
\log_b \frac{\verde{m}}{\lilas{n}} = \log_b \verde{m} - \log_b \lilas{n}
$$

**Por quê:** $\frac{b^x}{b^y} = b^{x - y}$.

$$
\log_2 40 - \log_2 5 = \log_2 \frac{40}{5} = \log_2 8 = 3
$$

Um caso particular útil: $\log_b \frac{1}{n} = -\log_b n$, porque $\log_b 1 = 0$. Em livros antigos, ele se chama **cologaritmo**.

> [!nao] Log da divisão não é divisão de logs
>
> $\frac{\log_2 8}{\log_2 2} = \frac{3}{1} = 3$, e $\log_2 \frac{8}{2} = 2$. A divisão de dois logs é outra coisa: a mudança de base.

## 6. O expoente desce

$$
\log_b(m^{\ambar{k}}) = \ambar{k} \cdot \log_b m
$$

**Por quê:** $m^3$ é $m \cdot m \cdot m$, e o produto vira soma: $\log m + \log m + \log m = 3\log m$. Para qualquer $k$: se $m = b^x$, então $m^k = b^{kx}$.

$$
\log_2 8^{\ambar{5}} = \ambar{5} \cdot \log_2 8 = 5 \cdot 3 = 15
$$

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

## 8. Mudança de base

$$
\log_{\lilas{b}} \verde{m} = \frac{\log_c \verde{m}}{\log_c \lilas{b}}
$$

A base nova, $c$, é **você** quem escolhe. O número fica em cima, e a base antiga vai para baixo.

**Por quê:** se $b^x = m$, aplique $\log_c$ dos dois lados. O $x$ desce: $x \cdot \log_c b = \log_c m$. Isole o $x$.

$$
\log_8 32 = \frac{\log_2 32}{\log_2 8} = \frac{5}{3}
$$

Escolher a base 2 foi o truque: tanto 32 quanto 8 são potências de 2.

## 9 e 10. Os dois filhotes

São a mudança de base, com escolhas espertas.

**Trocar de lugar** inverte: $\log_{25} 5 = \frac{1}{\log_5 25} = \frac{1}{2}$.

**Expoente na base** desce dividindo: $\log_{2^3} 32 = \frac{1}{3} \log_2 32 = \frac{5}{3}$. É o exemplo anterior, em uma linha.

E um encadeamento elegante, em que o meio se cancela:

$$
\log_a b \cdot \log_b c = \log_a c
$$

## O que NÃO é propriedade

| Parece certo | Teste com números |
| --- | --- |
| $\erro{\log(m + n) = \log m + \log n}$ | $\log_2 16 = 4$, e $3 + 3 = 6$ |
| $\erro{\log(m - n) = \log m - \log n}$ | $\log_2(8 - 4) = 2$, e $3 - 2 = 1$ |
| $\erro{\log m \cdot \log n = \log(mn)}$ | $\log_2 4 \cdot \log_2 8 = 6$, e $\log_2 32 = 5$ |
| $\erro{\frac{\log m}{\log n} = \log \frac{m}{n}}$ | $\frac{3}{1} = 3$, e $\log_2 4 = 2$ |

## Usar nos dois sentidos

**Abrir** um logaritmo, para ver as peças:

$$
\log \frac{x^2 \sqrt{y}}{z} = 2\log x + \frac{1}{2}\log y - \log z
$$

**Juntar** vários em um, para resolver equações:

$$
2\log_3 x + \log_3 5 - \log_3 4 = \log_3 \frac{5x^2}{4}
$$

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

$x + 6 = 9x$, então $x = \frac{3}{4}$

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

Veja o estrago em $\log(x^2) = 4$. Descendo o 2 sem cuidado, $\log x = 2$, e só aparece $x = 100$. Mas $x^2 = 10^4$ tem **duas** soluções: $100$ e $-100$.

## Treine

**1.** Calcule $\log_2 24 - \log_2 3$.

> [!resposta] Ver a resposta
>
> $\log_2 \frac{24}{3} = \log_2 8 = 3$.

**2.** Se $\log 2 \approx 0,301$, quanto é $\log 5$?

> [!resposta] Ver a resposta
>
> $5 = \frac{10}{2}$, então $\log 5 = 1 - 0,301 = 0,699$.

**3.** Calcule $\log_{27} 9$.

> [!resposta] Ver a resposta
>
> Na base 3: $\frac{\log_3 9}{\log_3 27} = \frac{2}{3}$.

**4.** Escreva como um logaritmo só: $3\log a - \frac{1}{2}\log b$.

> [!resposta] Ver a resposta
>
> $\log a^3 - \log \sqrt{b} = \log \frac{a^3}{\sqrt{b}}$.

**5.** Resolva $5^x = 200$, com uma casa decimal.

> [!resposta] Ver a resposta
>
> O $x$ desce: $x = \frac{\log 200}{\log 5} \approx \frac{2,301}{0,699} \approx 3,3$.
