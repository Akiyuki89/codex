> [!definicao]
>
> Na **progressão aritmética** (PA), cada termo é o anterior **mais** um número fixo. Na **progressão geométrica** (PG), é o anterior **vezes** um número fixo. Esse número é a **razão**.

> [!analogia] Escada e fermento
>
> A **PA** é uma escada: todo degrau tem a mesma altura. A **PG** é uma massa com fermento: a cada hora, ela cresce na proporção do que já é. Depois de alguns passos, a massa passa da escada, por mais altos que sejam os degraus.

```figura
titulo: PA de razão 3 e PG de razão 2
plano: 0 7 0 34
altura: 270
marcas: 1 5
passo: PA: 2, 5, 8, 11, 14, 17. Cada barra tem 3 a mais.
retangulo verde: 0.7 0 0.6 2
retangulo verde: 1.7 0 0.6 5
retangulo verde: 2.7 0 0.6 8
retangulo verde: 3.7 0 0.6 11
retangulo verde: 4.7 0 0.6 14
retangulo verde: 5.7 0 0.6 17
passo: PG: 1, 2, 4, 8, 16, 32. Cada barra tem o dobro.
retangulo lilas: 0.7 0 0.6 1
retangulo lilas: 1.7 0 0.6 2
retangulo lilas: 2.7 0 0.6 4
retangulo lilas: 3.7 0 0.6 8
retangulo lilas: 4.7 0 0.6 16
retangulo lilas: 5.7 0 0.6 32
```

## Chegar direto em qualquer termo

$$
\text{PA:}\quad a_n = a_1 + (n - 1) \cdot \verde{r} \qquad\qquad \text{PG:}\quad a_n = a_1 \cdot \lilas{q}^{\,n - 1}
$$

**Por que $n - 1$?** Do 1º ao 5º termo há **quatro** passos, e não cinco. São os espaços entre os dedos da mão.

```conta
Contar os passos até o 5.º termo
a_2 = a_1 + r | um passo
a_3 = a_2 + r = a_1 + 2r | dois passos
a_5 = a_1 + 4r | quatro passos, sempre um a menos que a posição
a_n = a_1 + (n - 1)r | para qualquer posição
a_5 = a_1 \cdot q \cdot q \cdot q \cdot q = a_1q^4 | na PG, os mesmos passos, multiplicando
```

**Exemplos.**

```conta
O 20.º termo de $4, 7, 10, \ldots$ e o 8.º de $5, 10, 20, \ldots$
r = 7 - 4 = 3 | PA: a razão sai da subtração
a_{20} = 4 + (20 - 1) \cdot 3 = 4 + 57 = 61 | 19 passos de 3
q = 10 \div 5 = 2 | PG: a razão sai da divisão
a_8 = 5 \cdot 2^{8 - 1} = 5 \cdot 128 = 640 | 7 passos, dobrando
```

Para achar a razão, compare dois vizinhos: **subtraia** na PA, **divida** na PG, sempre o de depois com o de antes.

| | PA | PG |
| --- | --- | --- |
| passo | $+r$ | $\times q$ |
| do meio, entre vizinhos | média: $\frac{a + c}{2}$ | $b^2 = a \cdot c$ |
| parente | [função linear](/conceitos/funcao-linear) | [função exponencial](/conceitos/funcao-exponencial) |

## Somar uma PA

Conta-se que o professor mandou a turma somar de 1 a 100, e o menino Gauss respondeu em segundos. Ele juntou as pontas:

$$
1 + 100 = 101 \qquad 2 + 99 = 101 \qquad 3 + 98 = 101 \qquad \ldots
$$

São 50 pares que valem 101: $50 \cdot 101 = 5.050$.

```figura
titulo: Duas escadas iguais formam um retângulo
plano: -1 9 -1 6.3
altura: 250
eixos: nenhum
passo: Uma escada com 1 + 2 + 3 + 4 + 5 quadrados.
retangulo verde: 1 0 1 1
retangulo verde: 2 0 1 2
retangulo verde: 3 0 1 3
retangulo verde: 4 0 1 4
retangulo verde: 5 0 1 5
passo: Uma cópia de cabeça para baixo completa o retângulo: 5 de largura por 6 de altura.
retangulo verde: 1 0 1 1
retangulo verde: 2 0 1 2
retangulo verde: 3 0 1 3
retangulo verde: 4 0 1 4
retangulo verde: 5 0 1 5
retangulo lilas: 1 1 1 5
retangulo lilas: 2 2 1 4
retangulo lilas: 3 3 1 3
retangulo lilas: 4 4 1 2
retangulo lilas: 5 5 1 1
texto neutro: 7.4 3 | 5 · 6 = 30
texto neutro: 7.4 2 | metade: 15
```

```conta
O truque de Gauss, com letras
S = a_1 + a_2 + \cdots + a_n | a soma, na ordem
S = a_n + a_{n-1} + \cdots + a_1 | a mesma, ao contrário
2S = (a_1 + a_n) + (a_1 + a_n) + \cdots | some em colunas: um sobe $r$, o outro desce $r$
2S = n(a_1 + a_n) | são $n$ colunas iguais
S_n = \frac{(a_1 + a_n) \cdot n}{2} | divida por 2
```

**Exemplo:** os 20 primeiros termos de $4, 7, 10, \ldots, 61$ somam $\frac{(4 + 61) \cdot 20}{2} = \frac{1300}{2} = 650$.

Em palavras: a **média** entre o primeiro e o último, vezes **quantos** são.

## Somar uma PG

Aqui o truque é outro. Escreva a soma e, embaixo, ela multiplicada por $q$:

$$
\begin{aligned} S &= a_1 + a_1q + a_1q^2 + \cdots + a_1q^{n-1} \\ qS &= \phantom{a_1 + {}} a_1q + a_1q^2 + \cdots + a_1q^{n} \end{aligned}
$$

Subtraia. Quase tudo se cancela, e sobram as pontas:

```conta
Isolar a soma
qS - S = a_1q^n - a_1 | só o último de baixo e o primeiro de cima não têm par
S(q - 1) = a_1(q^n - 1) | ponha $S$ e $a_1$ em evidência
S_n = a_1 \cdot \frac{q^n - 1}{q - 1} | divida por $q - 1$, que não pode ser zero
```

```conta
Somar $1 + 2 + 4 + \cdots + 512$
512 = 2^9 \Rightarrow n = 10 | o expoente é a posição menos 1
S = 1 \cdot \frac{2^{10} - 1}{2 - 1} | $a_1 = 1$ e $q = 2$
S = \frac{1024 - 1}{1} = 1023 | falta 1 para a próxima potência de 2
```

## Infinitos termos, soma finita

Coma metade de um bolo. Depois, metade do que sobrou. Depois, metade do resto. Nunca acaba, e você nunca come mais que **um** bolo:

$$
\frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \frac{1}{16} + \cdots = 1
$$

```figura
titulo: Metade, metade da metade, e assim por diante
plano: -0.5 4.5 -0.3 4.3
altura: igual
eixos: nenhum
passo: A primeira metade.
retangulo neutro: 0 0 4 4
retangulo verde: 0 0 2 4 | 1/2 @ 1 2
passo: Mais um quarto.
retangulo neutro: 0 0 4 4
retangulo verde: 0 0 2 4 | 1/2 @ 1 2
retangulo lilas: 2 0 2 2 | 1/4 @ 3 1
passo: Mais um oitavo, mais um dezesseis avos… O quadrado nunca transborda.
retangulo neutro: 0 0 4 4
retangulo verde: 0 0 2 4 | 1/2 @ 1 2
retangulo lilas: 2 0 2 2 | 1/4 @ 3 1
retangulo ambar: 2 2 1 2 | 1/8 @ 2.5 3
retangulo verde: 3 2 1 1 | 1/16 @ 3.5 2.5
retangulo lilas: 3 3 0.5 1
retangulo ambar: 3.5 3 0.5 0.5
```

Quando $\lvert q \rvert < 1$, o $q^n$ da fórmula vai para zero e some:

$$
S_\infty = \frac{a_1}{1 - q} \qquad (\lvert q \rvert < 1)
$$

```conta
De uma fórmula para a outra
S_n = a_1 \cdot \frac{q^n - 1}{q - 1} = a_1 \cdot \frac{1 - q^n}{1 - q} | troque os sinais em cima e embaixo
\left(\frac{1}{2}\right)^{10} \approx 0,001 \quad \left(\frac{1}{2}\right)^{20} \approx 0,000001 | com $\lvert q \rvert < 1$, a potência some
S_\infty = a_1 \cdot \frac{1 - 0}{1 - q} = \frac{a_1}{1 - q} | no limite
\frac{\frac{1}{2}}{1 - \frac{1}{2}} = \frac{1}{2} \div \frac{1}{2} = 1 | o bolo: $a_1 = \frac{1}{2}$ e $q = \frac{1}{2}$
```

> [!atencao] Só com a razão entre −1 e 1
>
> Em $1 + 2 + 4 + \cdots$, a fórmula daria $\frac{1}{1 - 2} = -1$, um absurdo. A soma cresce sem parar, e a fórmula não vale.

## Onde isso aparece

**Guardar todo mês** o mesmo valor, sem juros: PA. **Juros compostos**: PG de razão $1 + i$.

**Dízimas.** $0,777\ldots = \frac{7}{10} + \frac{7}{100} + \cdots$ é uma PG infinita com $q = \frac{1}{10}$:

$$
\frac{\frac{7}{10}}{1 - \frac{1}{10}} = \frac{7}{10} \div \frac{9}{10} = \frac{7}{10} \cdot \frac{10}{9} = \frac{7}{9}
$$

**Prestações.** Um empréstimo de $V$ em $n$ parcelas fixas, com juro $i$ por mês, é uma soma de PG. A parcela é:

$$
P = V \cdot \frac{i}{1 - (1 + i)^{-n}}
$$

**R\$ 1.000 em 12 vezes a 3% ao mês:**

```conta
Da fórmula ao boleto
1,03^{-12} = \frac{1}{1,03^{12}} \approx \frac{1}{1,42576} \approx 0,70138 | comece pela potência
1 - 0,70138 = 0,29862 | o denominador
P \approx 1000 \cdot \frac{0,03}{0,29862} \approx 1000 \cdot 0,10046 | $V = 1000$ e $i = 0,03$
P \approx 100,46 | cada parcela, em reais
12 \cdot 100,46 = 1205,52 | o total pago: cerca de 205 reais de juros
```

Com a parcela sem arredondar, o total dá R\$ 1.205,55.

## Indo mais fundo: de onde vem a fórmula da parcela

Dinheiro daqui a um mês vale menos que hoje: divida por $1 + i$. Daqui a dois meses, por $(1 + i)^2$. O valor emprestado precisa ser igual à soma de todas as parcelas trazidas para hoje:

$$
V = \frac{P}{1 + i} + \frac{P}{(1 + i)^2} + \cdots + \frac{P}{(1 + i)^n}
$$

É uma PG com primeiro termo $\frac{P}{1 + i}$ e razão $\frac{1}{1 + i}$:

```conta
Somar e simplificar
V = \frac{P}{1 + i} \cdot \frac{1 - (1 + i)^{-n}}{1 - \frac{1}{1 + i}} | soma da PG, com a razão menor que 1
1 - \frac{1}{1 + i} = \frac{1 + i - 1}{1 + i} = \frac{i}{1 + i} | arrume o de baixo
V = \frac{P}{1 + i} \cdot \frac{1 + i}{i} \cdot \big(1 - (1 + i)^{-n}\big) | dividir é multiplicar pela invertida
V = P \cdot \frac{1 - (1 + i)^{-n}}{i} | o $1 + i$ se cancela
```

Isole o $P$ e aparece a fórmula de cima. Todo carnê de parcela fixa sai daqui.

## Treine

**1.** Some os múltiplos de 3 de 3 a 300.

> [!resposta] Ver a resposta
>
> Quantos são: $300 = 3 + (n - 1) \cdot 3$, então $n = 100$.
>
> $S = \frac{(3 + 300) \cdot 100}{2} = \frac{30.300}{2}$.
>
> **15.150**.

**2.** Em uma PG, $a_1 = 3$ e $a_4 = 81$. Qual é a razão?

> [!resposta] Ver a resposta
>
> Do 1º ao 4º são três passos: $81 = 3 \cdot q^3$.
>
> $q^3 = 27$, e $3 \cdot 3 \cdot 3 = 27$.
>
> **$q = 3$**. Prova: $3, 9, 27, 81$.

**3.** Uma bola cai de 10 m e, a cada quique, sobe 60% da altura anterior. Quanto ela percorre no total?

> [!resposta] Ver a resposta
>
> Desce 10. Depois sobe e desce a mesma altura: $6$, $3,6$, $2,16$…
>
> As alturas são uma PG infinita, $a_1 = 6$ e $q = 0,6$: $\frac{6}{1 - 0,6} = \frac{6}{0,4} = 15$.
>
> Ida e volta: $2 \cdot 15 = 30$. Com a primeira queda, $10 + 30$ = **40 m**.
