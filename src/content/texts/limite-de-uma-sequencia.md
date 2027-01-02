> [!definicao]
>
> O **limite de uma sequência** é o número de que os termos $a_n$ se aproximam quando $n$ cresce sem parar. Se ele existe, a sequência **converge**. Se não, **diverge**.

$$
\lim_{n \to \infty} a_n = L
$$

> [!analogia] O café esfriando
>
> A cada minuto, você anota a temperatura do café: 80, 62, 50, 42, 37… Os números descem, cada vez **mais devagar**, em direção à temperatura da sala, 25. Nunca chegam exatamente lá, mas grudam nela. A lista converge para 25.

```figura
titulo: Três destinos para uma lista infinita
plano: 0 21 -2.6 3.6
altura: 270
marcas: 5 1
passo: Converge: os pontos grudam em um valor.
pontos verde: 2+1.4*(-0.75)^k 1 20
tracejado lilas: 0 2 21 2
passo: Cresce sem parar: diverge.
pontos ambar: -1.5+0.25*k 1 20
passo: Fica pulando entre dois valores: também diverge.
pontos erro: (-1)^k 1 20
```

## Como calcular

Igual a um [limite no infinito](/conceitos/limites-no-infinito): divida tudo pelo mais forte.

**$a_n = \frac{3n^2 + 5n}{2n^2 - 1}$.**

```conta
Dividir tudo pelo mais forte
\frac{3n^2 + 5n}{2n^2 - 1} | a maior potência, em cima e embaixo, é $n^2$
= \frac{\frac{3n^2}{n^2} + \frac{5n}{n^2}}{\frac{2n^2}{n^2} - \frac{1}{n^2}} | divida cada parcela por $n^2$: a fração não muda de valor
= \frac{3 + \frac{5}{n}}{2 - \frac{1}{n^2}} | $\frac{n^2}{n^2} = 1$ e $\frac{n}{n^2} = \frac{1}{n}$
\to \frac{3 + 0}{2 - 0} = \frac{3}{2} | com $n$ enorme, $\frac{5}{n}$ e $\frac{1}{n^2}$ somem
```

Com números, a lista chega lá:

| $n$ | $a_n$ |
| --- | --- |
| 10 | 1,759 |
| 100 | 1,525 |
| 1.000 | 1,5025 |

## Limites para saber de cor

| Sequência | Limite |
| --- | --- |
| $\frac{1}{n^p}$, com $p > 0$ | $0$ |
| $r^n$, com $\lvert r \rvert < 1$ | $0$ |
| $r^n$, com $r > 1$ | $\infty$ |
| $\sqrt[n]{n}$ | $1$ |
| $\sqrt[n]{c}$, com $c > 0$ | $1$ |
| $\left(1 + \frac{x}{n}\right)^n$ | $e^x$ |
| $\frac{x^n}{n!}$ | $0$ |

A última surpreende: o fatorial vence qualquer potência. $\frac{10^n}{n!}$ sobe até milhares e depois despenca para zero.

```conta
Por que $\frac{10^n}{n!}$ vai a zero
\frac{a_{n+1}}{a_n} = \frac{10^{n+1}}{(n + 1)!} \cdot \frac{n!}{10^n} = \frac{10}{n + 1} | divida cada termo pelo anterior: quase tudo cancela
n = 4: \; \frac{10}{5} = 2 | no começo, cada termo é o dobro do anterior: sobe
n = 19: \; \frac{10}{20} = \frac{1}{2} | depois, cada um é metade do anterior, ou menos
a_{10} = 2.756 \quad a_{20} = 41 \quad a_{30} = 0,004 | o resultado: sobe, vira e despenca
```

```conta
Por que $\sqrt[n]{n}$ vai a 1
\sqrt[n]{n} = n^{\frac{1}{n}} = e^{\frac{\ln n}{n}} | todo número positivo é $e$ elevado ao seu logaritmo
\frac{\ln n}{n} \to 0 | o logaritmo cresce muito mais devagar que $n$
e^{0} = 1 | o expoente some. Com $n = 100$: $\sqrt[100]{100} = 1,047$
```

## A corrida

Do mais lento ao mais rápido:

$$
\ln n \;\ll\; n^p \;\ll\; a^n \;\ll\; n! \;\ll\; n^n
$$

Em uma divisão, se o mais rápido está **embaixo**, o limite é 0. Se está **em cima**, é infinito.

## Sinais alternados

$a_n = \frac{(-1)^n}{n}$ pula de um lado para o outro, mas os pulos **encolhem**: vai a 0. Pelo [confronto](/conceitos/teorema-do-confronto), se $\lvert a_n \rvert \to 0$, então $a_n \to 0$.

```conta
O confronto em $a_n = \frac{(-1)^n}{n}$
-1 \le (-1)^n \le 1 | o sinal só vale $-1$ ou 1
-\frac{1}{n} \le \frac{(-1)^n}{n} \le \frac{1}{n} | divida por $n$, que é positivo
-\frac{1}{n} \to 0 \quad \text{e} \quad \frac{1}{n} \to 0 | os dois muros se fecham em zero
\frac{(-1)^n}{n} \to 0 | quem está no meio vai junto
```

$a_n = (-1)^n$ pula sempre do mesmo tamanho: diverge.

> [!nao] “Divergir é ir para o infinito”
>
> Divergir é **não ter limite**. $1, -1, 1, -1, \ldots$ não vai a lugar nenhum e diverge.

## Subir com teto

O **teorema da sequência monótona**: se a sequência **só sobe** e nunca passa de um **teto**, ela converge. O mesmo para quem só desce e tem um **piso**.

```figura
titulo: Só sobe, mas há um teto: tem de parar em algum lugar
plano: 0 21 -0.4 3.6
altura: 230
marcas: 5 1
pontos verde: 3-2.6*0.8^k 1 20
segmento erro: 0 3.2 21 3.2 | um teto @ 3 3.45
tracejado lilas: 0 3 21 3
```

Ele é valioso porque garante que o limite existe **sem dizer qual é**.

**$a_1 = 1$ e $a_{n+1} = \sqrt{2 + a_n}$.** Calcule os primeiros: $\sqrt{2 + 1} = 1,732$; $\sqrt{2 + 1,732} = 1,932$; $\sqrt{2 + 1,932} = 1,983$.

```conta
Há um teto, e ela só sobe
a_n < 2 \Rightarrow \sqrt{2 + a_n} < \sqrt{4} = 2 | se um termo está abaixo de 2, o próximo também está: **teto 2**
a_{n+1}^2 - a_n^2 = 2 + a_n - a_n^2 | compare os quadrados de dois vizinhos
= (2 - a_n)(1 + a_n) > 0 | fatore: os dois parênteses são positivos
a_{n+1} > a_n | o quadrado do próximo é maior: **sobe sempre**, logo converge
```

```conta
Agora, sim, achar o limite
L = \sqrt{2 + L} | no limite, um termo e o próximo são o mesmo número
L^2 = 2 + L | eleve ao quadrado
L^2 - L - 2 = 0 \Rightarrow (L - 2)(L + 1) = 0 | passe tudo para um lado e fatore
L = 2 | $-1$ não serve: os termos são positivos
```

> [!atencao] Primeiro prove que converge
>
> Sem isso, a conta engana. Em $a_{n+1} = 2a_n + 1$, começando em 1, a equação $L = 2L + 1$ daria $L = -1$. Mas a sequência é $1, 3, 7, 15, \ldots$, e vai para o infinito.

## Indo mais fundo: a definição, e o número que nasceu de um teto

Formalmente, $a_n \to L$ quando, para qualquer tolerância $\varepsilon > 0$, há um ponto da lista a partir do qual **todos** os termos ficam a menos de $\varepsilon$ de $L$. Escolha a faixa mais estreita que quiser em volta de $L$: só um número **finito** de termos fica de fora.

```conta
A definição com números: $a_n = \frac{n}{n + 1}$ vai a 1
\left\lvert \frac{n}{n + 1} - 1 \right\rvert = \frac{1}{n + 1} | a distância até o limite: $\frac{n - (n + 1)}{n + 1}$, sem o sinal
\frac{1}{n + 1} < 0,01 | escolha a tolerância $\varepsilon = 0,01$
n + 1 > 100 \Rightarrow n > 99 | inverta os dois lados: a desigualdade vira
n \ge 100 \Rightarrow \lvert a_n - 1 \rvert < 0,01 | do termo 100 em diante, **todos** estão na faixa
```

O número $e$ é filho do teorema do teto. A sequência $\left(1 + \frac{1}{n}\right)^n$ só sobe e nunca passa de 3. Os valores para $n = 1, 2, 4, 100$ e $10.000$: $2$; $2,25$; $2,441$; $2,705$; $2,7181$. Logo, converge para alguma coisa. Ninguém conhecia essa coisa. Não era fração, nem raiz de nada simples. Deram-lhe um nome. Muitos números importantes entraram na matemática assim: primeiro se provou que **existia** um limite, e só depois se foi descobrir quem ele era.

## Treine

**1.** Limite de $\frac{4n - 1}{n + 7}$.

> [!resposta] Ver a resposta
>
> O mais forte é $n$. Divida tudo por ele:
>
> $$
> \frac{4 - \frac{1}{n}}{1 + \frac{7}{n}} \to \frac{4 - 0}{1 + 0} = 4
> $$
>
> Com $n = 1.000$: $\frac{3.999}{1.007} = 3,97$.

**2.** Limite de $\frac{n^2}{2^n}$.

> [!resposta] Ver a resposta
>
> A exponencial vence a potência, e está embaixo: **0**.
>
> Veja com números: $n = 10$ dá $\frac{100}{1.024} \approx 0,1$; $n = 20$ dá $\frac{400}{1.048.576} \approx 0,0004$.

**3.** $a_n = \cos(n\pi)$ converge?

> [!resposta] Ver a resposta
>
> $\cos\pi = -1$, $\cos 2\pi = 1$, $\cos 3\pi = -1$: a lista é $-1, 1, -1, 1, \ldots$
>
> Ela nunca se aproxima de um número só. **Não converge.**
