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

### 1. O mais forte

$n^2$

### 2. Divida tudo

$\frac{3 + \frac{5}{n}}{2 - \frac{1}{n^2}}$

### 3. O resto some

$\frac{5}{n} \to 0$ e $\frac{1}{n^2} \to 0$

### 4. Limite

$\frac{3}{2}$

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

## A corrida

Do mais lento ao mais rápido:

$$
\ln n \;\ll\; n^p \;\ll\; a^n \;\ll\; n! \;\ll\; n^n
$$

Em uma divisão, se o mais rápido está **embaixo**, o limite é 0. Se está **em cima**, é infinito.

## Sinais alternados

$a_n = \frac{(-1)^n}{n}$ pula de um lado para o outro, mas os pulos **encolhem**: vai a 0. Pelo [confronto](/conceitos/teorema-do-confronto), se $\lvert a_n \rvert \to 0$, então $a_n \to 0$.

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

**$a_1 = 1$ e $a_{n+1} = \sqrt{2 + a_n}$.** Os termos: $1$; $1,732$; $1,932$; $1,983$… Sobem e nunca passam de 2. Então há um limite $L$, e ele satisfaz a própria regra: $L = \sqrt{2 + L}$. Resolvendo, $L^2 - L - 2 = 0$, e $L = 2$.

> [!atencao] Primeiro prove que converge
>
> Sem isso, a conta engana. Em $a_{n+1} = 2a_n + 1$, começando em 1, a equação $L = 2L + 1$ daria $L = -1$. Mas a sequência é $1, 3, 7, 15, \ldots$, e vai para o infinito.

## Indo mais fundo: a definição, e o número que nasceu de um teto

Formalmente, $a_n \to L$ quando, para qualquer tolerância $\varepsilon > 0$, há um ponto da lista a partir do qual **todos** os termos ficam a menos de $\varepsilon$ de $L$. Escolha a faixa mais estreita que quiser em volta de $L$: só um número **finito** de termos fica de fora.

O número $e$ é filho do teorema do teto. A sequência $\left(1 + \frac{1}{n}\right)^n$ só sobe e nunca passa de 3. Logo, converge para alguma coisa. Ninguém conhecia essa coisa. Não era fração, nem raiz de nada simples. Deram-lhe um nome. Muitos números importantes entraram na matemática assim: primeiro se provou que **existia** um limite, e só depois se foi descobrir quem ele era.

## Treine

**1.** Limite de $\frac{4n - 1}{n + 7}$.

> [!resposta] Ver a resposta
>
> $4$.

**2.** Limite de $\frac{n^2}{2^n}$.

> [!resposta] Ver a resposta
>
> $0$: a exponencial vence.

**3.** $a_n = \cos(n\pi)$ converge?

> [!resposta] Ver a resposta
>
> Não: é $-1, 1, -1, 1, \ldots$
