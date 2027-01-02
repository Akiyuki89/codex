> [!definicao]
>
> $f(n) = O(g(n))$ quando existem uma constante $c > 0$ e um ponto $n_0$ tais que $f(n) \le c \cdot g(n)$ para **todo** $n \ge n_0$. Trocando $\le$ por $\ge$, é $\Omega$ (**ômega**). Se valem as duas, é $\Theta$ (**teta**).

> [!analogia] Mandar presente ou ir a pé
>
> Entregar um arquivo de 1 kB pela internet: um piscar de olhos. De 1.000 terabytes? Talvez seja mais rápido mandar um caminhão com discos. O caminhão demora **o mesmo** para qualquer tamanho; a internet demora **mais** quanto maior. Não importa quão lento é o caminhão: a partir de algum tamanho, ele ganha. “A partir de algum tamanho” é o $n_0$.

```figura
titulo: A partir de n₀, a curva fica embaixo do teto
plano: -0.6 10.6 -8 130
altura: 280
eixos: xy
curva verde: x^2+2*x+8 0 9.9
curva ambar: 2*x^2 0 8
tracejado neutro: 4 0 4 32
texto verde: 8.8 52 | n² + 2n + 8
texto ambar: 8.9 122 | 2n²
texto neutro: 4.7 6 | n₀ = 4
```

Antes de 4, tanto faz. Depois, $2n^2$ é teto para sempre:

```conta
De onde saem o 2 e o 4
2n \le \frac{n^2}{2} | vale quando $4n \le n^2$, isto é, $n \ge 4$
8 \le \frac{n^2}{2} | vale quando $16 \le n^2$, isto é, $n \ge 4$
2n + 8 \le n^2 | some as duas: duas metades dão $n^2$
n^2 + 2n + 8 \le 2n^2 | some $n^2$ dos dois lados
c = 2, \quad n_0 = 4 | logo, $n^2 + 2n + 8 = O(n^2)$
```

Confira no ponto $n = 4$: $16 + 8 + 8 = 32$ e $2 \cdot 16 = 32$. Eles se tocam ali.

## As três, em português

| Notação | Lê-se | Parecido com |
| --- | --- | --- |
| $O$ | no máximo dessa ordem | $\le$ |
| $\Omega$ | no mínimo dessa ordem | $\ge$ |
| $\Theta$ | exatamente dessa ordem | $=$ |

## Provar uma

**$3n^2 + 10n = \Theta(n^2)$.**

- **Piso:** $3n^2 + 10n \ge 3n^2$. Serve $c = 3$.
- **Teto:** para $n \ge 10$, $10n \le n^2$. Então $3n^2 + 10n \le 4n^2$. Serve $c = 4$, $n_0 = 10$. $\blacksquare$

```conta
Com um número: $n = 20$
3 \cdot 20^2 = 1.200 | o piso
3 \cdot 20^2 + 10 \cdot 20 = 1.400 | a função
4 \cdot 20^2 = 1.600 | o teto
1.200 \le 1.400 \le 1.600 | ela vive **entre** os dois
```

## Por que jogar fora as constantes

Porque elas mudam com a máquina, o idioma, a unidade. Trocar horas por minutos multiplica por 60, e não muda **a forma** de crescer. O que interessa é: se eu **dobrar** $n$, o que acontece?

| Ordem | Dobrar $n$ faz… |
| --- | --- |
| $\log n$ | somar um tantinho |
| $n$ | dobrar |
| $n^2$ | multiplicar por 4 |
| $n^3$ | multiplicar por 8 |
| $2^n$ | **elevar ao quadrado** |

```conta
De onde vem cada linha
\log_2(2n) = 1 + \log_2 n | o log do produto é a soma dos logs: **somou 1**
(2n)^2 = 4n^2 | o quadrado pega o 2 também
(2n)^3 = 8n^3 | três vezes o fator 2
2^{2n} = (2^n)^2 | expoente que dobra é potência **ao quadrado**
```

## Regras de bolso

- Fique só com o termo que **mais cresce**: $5n^3 + 100n^2 \to n^3$.
- Tire o número da frente.
- Soma: vence a maior. Produto: multiplique.
- A base do logaritmo não importa: trocar a base é multiplicar por constante.

```conta
A primeira regra, provada em um caso
n^2 \le n^3 | para $n \ge 1$: multiplicar por $n$ não diminui
100n^2 \le 100n^3 | multiplique por 100
5n^3 + 100n^2 \le 105n^3 | some $5n^3$: o **teto**, com $c = 105$
5n^3 + 100n^2 \ge 5n^3 | o **piso**, com $c = 5$
5n^3 + 100n^2 = \Theta(n^3) | os dois valem
```

```conta
A base do logaritmo
\log_2 n = \frac{\log_{10} n}{\log_{10} 2} | mudança de base
\log_{10} 2 \approx 0{,}301 | um número fixo, sem $n$
\log_2 n \approx 3{,}32 \cdot \log_{10} n | dividir por 0,301 é multiplicar por 3,32
\Theta(\log_2 n) = \Theta(\log_{10} n) | só a constante mudou
```

> [!atencao] O grande é só teto
>
> $n = O(n^2)$ é **verdade**, do mesmo jeito que “tenho no máximo 200 anos” é verdade. Para dizer a ordem certa, use $\Theta$. Muita gente fala “O” querendo dizer “teta”.

> [!atencao] A constante existe
>
> $1.000.000\,n$ é $O(n)$ e $n^2$ não é, mas até $n = 1.000.000$ a segunda é **menor**. A notação fala do longo prazo, não do seu caso de hoje.

> [!nao] O igual de mentira
>
> Em $f = O(g)$, o “=” se lê “é”. Não vira do avesso: ninguém escreve $O(g) = f$. Alguns livros preferem $f \in O(g)$.

## Treine

**1.** Qual a ordem teta de $7n^3 + 2n\log n + 90$?

> [!resposta] Ver a resposta
>
> O termo que mais cresce é $7n^3$; tire o 7.
>
> Piso: $7n^3$. Teto: $2n\log n \le 2n^3$ e $90 \le 90n^3$, somando $99n^3$.
>
> **$\Theta(n^3)$**

**2.** $2^{n+1} = O(2^n)$?

> [!resposta] Ver a resposta
>
> $2^{n+1} = 2 \cdot 2^n$.
>
> **Sim**, com $c = 2$.

**3.** $2^{2n} = O(2^n)$?

> [!resposta] Ver a resposta
>
> $2^{2n} = 4^n$, e $\frac{4^n}{2^n} = 2^n$.
>
> Se houvesse um teto $c$, teríamos $2^n \le c$ para todo $n$ grande. Mas $2^n$ passa de qualquer número.
>
> **Não**.
