> [!definicao]
>
> O **logaritmo** responde a uma pergunta só: **a que expoente preciso elevar a base para chegar neste número?** Ele é o caminho de volta da potência.

> [!analogia] A fofoca
>
> Uma pessoa conta um segredo. A cada hora, quem sabe conta para mais uma, e o número **dobra**: 1, 2, 4, 8, 16… A **potência** responde “depois de 10 horas, quantos sabem?”: 1.024. O **logaritmo** responde ao contrário: “quantas horas até 1.024 pessoas saberem?”: 10.

```figura
titulo: Subir a escada e contar os degraus
plano: -0.6 4.8 -1.5 18
eixos: nenhum
passo: A potência sobe a escada: comece no 1 e dobre a cada degrau.
curva neutro: 2^x 0 4.1
ponto verde: 0 1 | 1 @ -0.3 2
ponto verde: 1 2 | 2 @ 0.8 3.4
ponto verde: 2 4 | 4 @ 1.8 5.6
ponto verde: 3 8 | 8 @ 2.8 9.6
ponto verde: 4 16 | 16 @ 3.6 16.6
passo: 2⁴ = 16: quatro degraus levam ao 16.
curva neutro: 2^x 0 4.1
seta verde: 0 0 4 0 | 4 degraus @ 2 -0.8
seta verde: 4 0 4 15.4
ponto verde: 0 1
ponto verde: 1 2
ponto verde: 2 4
ponto verde: 3 8
ponto verde: 4 16 | 16 @ 3.6 16.6
passo: O logaritmo olha do alto e conta os degraus: log₂ 16 = 4.
curva neutro: 2^x 0 4.1
seta lilas: 4 16 4 0.4
seta lilas: 4 0 0 0 | quantos degraus? 4 @ 2 -0.8
ponto lilas: 0 1
ponto lilas: 1 2
ponto lilas: 2 4
ponto lilas: 3 8
ponto lilas: 4 16 | 16 @ 3.6 16.6
```

## A mesma frase, dita de dois jeitos

$$
\log_{\verde{b}} \ambar{a} = \lilas{x} \quad\Leftrightarrow\quad \verde{b}^{\lilas{x}} = \ambar{a}
$$

- **$\verde{b}$:** a **base**, o número que se multiplica.
- **$\ambar{a}$:** o **logaritmando**, aonde queremos chegar.
- **$\lilas{x}$:** o **logaritmo**, que é o expoente.

Toda vez que um logaritmo travar você, reescreva como potência:

| Logaritmo | Pergunta | Resposta |
| --- | --- | --- |
| $\log_2 8$ | 2 elevado a quanto dá 8? | $3$ |
| $\log_{10} 1000$ | 10 elevado a quanto dá 1000? | $3$ |
| $\log_5 1$ | 5 elevado a quanto dá 1? | $0$ |
| $\log_2 \frac{1}{4}$ | 2 elevado a quanto dá $\frac{1}{4}$? | $-2$ |
| $\log_9 3$ | 9 elevado a quanto dá 3? | $\frac{1}{2}$ |

```conta
As duas últimas, com calma
\log_2 \frac{1}{4} = x \Leftrightarrow 2^x = \frac{1}{4} | reescreva como potência
2^x = \frac{1}{2^2} = 2^{-2} \Rightarrow x = -2 | expoente negativo joga para baixo
\log_9 3 = x \Leftrightarrow 9^x = 3 | a outra
3^{2x} = 3^1 \Rightarrow x = \frac{1}{2} | tudo em base 3: é a raiz quadrada de 9
```

Quando a base não aparece, $\log a$ quer dizer base 10. E $\ln a$ quer dizer base $e \approx 2,718$, um número especial que aparece na [função exponencial](/conceitos/funcao-exponencial).

> [!atencao] Nem todo número tem logaritmo
>
> Potência de base positiva nunca dá zero nem negativo. Logo, **não existe** $\log_2 0$ nem $\log_2(-8)$. A base também tem regra: positiva e diferente de 1, porque 1 elevado a qualquer coisa continua 1.

## As três propriedades principais

Todas vêm das regras de [potência](/conceitos/potencias-e-raizes). Se multiplicar **soma** expoentes, e o logaritmo **é** um expoente, então:

| O que acontece | Fórmula |
| --- | --- |
| multiplicação vira soma | $\log_b (m \cdot n) = \log_b m + \log_b n$ |
| divisão vira subtração | $\log_b \frac{m}{n} = \log_b m - \log_b n$ |
| expoente desce multiplicando | $\log_b (m^k) = k \cdot \log_b m$ |

```conta
De onde vem cada uma
m = b^x \qquad n = b^y | dê nome: $x = \log_b m$ e $y = \log_b n$
m \cdot n = b^{x + y} \Rightarrow \log_b(mn) = x + y | os expoentes se somam: o log do produto é a **soma**
\frac{m}{n} = b^{x - y} \Rightarrow \log_b\frac{m}{n} = x - y | dividir subtrai
m^k = (b^x)^k = b^{kx} \Rightarrow \log_b(m^k) = kx | potência de potência multiplica
\log_2(4 \cdot 8) = 2 + 3 = 5 | teste: $4 \cdot 8 = 32 = 2^5$
```

**Exemplo.** Sabendo que $\log 2 \approx 0,301$ e $\log 3 \approx 0,477$, quanto é $\log 72$?

```conta
Montar o 72 com 2 e 3
72 = 8 \cdot 9 = 2^3 \cdot 3^2 | fatore
\log 72 = \log 2^3 + \log 3^2 | produto vira soma
= 3\log 2 + 2\log 3 | os expoentes descem
\approx 3 \cdot 0,301 + 2 \cdot 0,477 | troque pelos valores
= 0,903 + 0,954 = 1,857 | confira: 72 está entre $10^1$ e $10^2$
```

A lista completa, com as provas e os erros comuns, está em [Propriedades dos logaritmos](/conceitos/propriedades-dos-logaritmos).

Antes das calculadoras, era assim que se faziam contas enormes: uma tabela de logaritmos trocava cada multiplicação por uma **soma**.

> [!nao] O logaritmo da soma não se separa
>
> $\log(a + b)$ **não é** $\log a + \log b$. Teste: $\log_2(4 + 4) = \log_2 8 = 3$, mas $\log_2 4 + \log_2 4 = 4$. Quem vira soma é o **produto**.

## Trocar de base

A calculadora costuma ter só as bases 10 e $e$. Para qualquer outra, divida:

$$
\log_b a = \frac{\log_c a}{\log_c b}
$$

$$
\log_2 50 = \frac{\log 50}{\log 2} \approx \frac{1,699}{0,301} \approx 5,64
$$

Faz sentido: $2^5 = 32$ e $2^6 = 64$, e o 50 está entre os dois.

## Resolver equações com o x no expoente

**Um dinheiro rende 8% ao ano. Em quanto tempo ele dobra?**

A cada ano, multiplica por 1,08. Queremos $1,08^x = 2$. O $x$ está preso no expoente, e o logaritmo é a chave que o solta:

```conta
Soltar o $x$
1,08^x = 2 | o dobro do que se tinha
\log 1,08^x = \log 2 | logaritmo nos dois lados
x \cdot \log 1,08 = \log 2 | o expoente desce
x = \frac{\log 2}{\log 1,08} \approx \frac{0,3010}{0,0334} \approx 9 | divida: cerca de **9 anos**
1,08^9 \approx 1,999 | prova: quase exatamente o dobro
```

> [!sim] A regra dos 72
>
> De cabeça, divida 72 pela taxa: $72 \div 8 = 9$ anos para dobrar. É uma aproximação do logaritmo, boa para taxas entre 4% e 12%.

## Onde ele aparece

**Cortar pela metade.** Procurar um nome em uma lista em ordem de 1.024 nomes, abrindo sempre no meio, leva no máximo uns 10 cortes, porque $\log_2 1024 = 10$. Com um milhão, são só 20. A [busca binária](/conceitos/busca-binaria) vive disso.

**Medir coisas de tamanhos absurdos.** Em escalas como a dos terremotos, a dos decibéis e a do pH, cada ponto a mais é uma **multiplicação**. Um pH 4 é dez vezes mais ácido que um pH 5.

**Contar algarismos.** O número de algarismos de um inteiro positivo $n$ é $\lfloor \log n \rfloor + 1$, em que $\lfloor\ \rfloor$ é [arredondar para baixo](/conceitos/piso-teto-e-resto). Para $n = 2024$, $\log n \approx 3,3$, então são 4.

## Indo mais fundo: a prova da troca de base

Chame $\log_b a$ de $x$. Pela definição, $b^x = a$. Aplique o logaritmo de base $c$ dos dois lados e deixe o expoente descer:

```conta
A troca de base
b^x = a | a definição de $x = \log_b a$
\log_c(b^x) = \log_c a | aplique $\log_c$ nos dois lados
x \cdot \log_c b = \log_c a | o expoente desce
x = \frac{\log_c a}{\log_c b} | divida: é a fórmula
```

Um caso bonito: com $c = a$, sai $\log_b a = \frac{1}{\log_a b}$. Trocar a base com o número **inverte** o logaritmo. Confira com $\log_2 8 = 3$ e $\log_8 2 = \frac{1}{3}$.

## Treine

**1.** Calcule $\log_3 81$ e $\log_2 \sqrt{2}$.

> [!resposta] Ver a resposta
>
> “3 elevado a quanto dá 81?” $3 \cdot 3 \cdot 3 \cdot 3 = 81$, então $\log_3 81$ = **4**.
>
> “2 elevado a quanto dá $\sqrt{2}$?” A raiz é expoente $\frac{1}{2}$: $\sqrt{2} = 2^{\frac{1}{2}}$.
>
> $\log_2\sqrt{2}$ = **$\frac{1}{2}$**.

**2.** Resolva $\log_2 (x - 1) = 5$.

> [!resposta] Ver a resposta
>
> Reescreva como potência: $x - 1 = 2^5$.
>
> $x - 1 = 32$, então **$x = 33$**.
>
> Prova: $x - 1 = 32$ é positivo, e $\log_2 32 = 5$.

**3.** Uma população de bactérias dobra a cada 20 minutos. Em quanto tempo 1 vira 1 milhão?

> [!resposta] Ver a resposta
>
> Cada 20 minutos multiplica por 2: $2^n = 1.000.000$.
>
> $n = \log_2 1.000.000 = \frac{\log 10^6}{\log 2} \approx \frac{6}{0,30103} \approx 19,93$ duplicações.
>
> $19,93 \cdot 20 \approx$ **399 minutos**, ou 6 horas e 39 minutos.
