> [!definicao]
>
> A **transformada de Laplace** leva uma função do tempo, $f(t)$, a uma função de outra variável, $F(s)$:

$$
F(s) = \mathcal{L}\{f\} = \int_0^{\infty} e^{-st} f(t)\, dt
$$

> [!analogia] Trocar de idioma para fazer a conta
>
> Multiplicar MCMXCIV por XLVII em algarismos romanos é um tormento. Traduza para 1994 e 47, multiplique com a conta da escola e traduza de volta. O problema não mudou: mudou o **idioma**, e no novo a conta é fácil. A transformada de Laplace leva para um idioma em que **derivar vira multiplicar**.

```figura
titulo: F(s) é a área embaixo da curva abafada
plano: -0.4 6 -0.3 1.5
altura: 290
marcas: 1 0.5
controle: s 0.3 3 0.6 0.1
leitura: com f = 1: a área até o infinito é 1/s = {1/s}
tracejado neutro: 0 1 6 1 | f(t) = 1 @ 5 1.15
area verde: exp(-s*x) 0 6
curva verde: exp(-s*x) 0 6
```

$e^{-st}$ é um **abafador**. Quanto maior o $s$, mais cedo ele apaga a função. $F(s)$ guarda a área que sobrou para cada abafador, e essas áreas, juntas, identificam a função.

## Calcular a primeira

**$f(t) = e^{3t}$.**

### 1. Monte

$\int_0^{\infty} e^{-st} e^{3t}\, dt$

### 2. Junte

$\int_0^{\infty} e^{-(s - 3)t}\, dt$

### 3. Integre

$\left[-\frac{e^{-(s-3)t}}{s - 3}\right]_0^{\infty}$

### 4. Resultado

$\frac{1}{s - 3}$, para $s > 3$

```conta
A conta inteira
e^{-st} \cdot e^{3t} = e^{-st + 3t} = e^{-(s - 3)t} | mesma base: some os expoentes
\int_0^{b} e^{-(s-3)t}\, dt = \left[-\frac{e^{-(s-3)t}}{s-3}\right]_0^{b} | integre até um $b$ finito: a exponencial se divide por $-(s-3)$
= -\frac{e^{-(s-3)b}}{s-3} + \frac{1}{s-3} | em cima menos embaixo; em $t = 0$, $e^0 = 1$
b \to \infty: \; e^{-(s-3)b} \to 0 | só vai a zero se $s - 3 > 0$
\mathcal{L}\{e^{3t}\} = \frac{1}{s - 3} | e o 3 podia ser qualquer $a$: $\frac{1}{s - a}$
```

Em número: com $s = 5$, a área embaixo de $e^{-5t}e^{3t} = e^{-2t}$ é $\frac{1}{5 - 3} = 0,5$.

É uma [integral imprópria](/conceitos/integrais-improprias): só existe se o abafador ganhar da função.

## A tabela

| $f(t)$ | $F(s)$ |
| --- | --- |
| $1$ | $\frac{1}{s}$ |
| $t$ | $\frac{1}{s^2}$ |
| $t^n$ | $\frac{n!}{s^{n+1}}$ |
| $e^{at}$ | $\frac{1}{s - a}$ |
| $\operatorname{sen} bt$ | $\frac{b}{s^2 + b^2}$ |
| $\cos bt$ | $\frac{s}{s^2 + b^2}$ |

Seis linhas resolvem quase todos os exercícios. A quarta você já viu, e a primeira é a quarta com $a = 0$. As outras saem por [partes](/conceitos/integracao-por-partes).

```conta
De onde vem a linha do $t$ e a do $t^n$
\int_0^{\infty} t\,e^{-st}\, dt | partes: $u = t$ e $dv = e^{-st}dt$, com $v = -\frac{e^{-st}}{s}$
= \left[-\frac{t\,e^{-st}}{s}\right]_0^{\infty} + \frac{1}{s}\int_0^{\infty} e^{-st}\, dt | $uv - \int v\, du$
= 0 + \frac{1}{s} \cdot \frac{1}{s} = \frac{1}{s^2} | o colchete é zero nas duas pontas
\mathcal{L}\{t^n\} = \frac{n}{s}\,\mathcal{L}\{t^{n-1}\} | a mesma conta com $u = t^n$: cada vez desce um grau
\mathcal{L}\{t^3\} = \frac{3}{s} \cdot \frac{2}{s} \cdot \frac{1}{s} \cdot \frac{1}{s} = \frac{6}{s^4} | desça até o 1: aparece o $3!$
```

Para o seno e o cosseno, chame as duas integrais de $S$ e $C$. Cada parte leva de uma à outra.

```conta
Seno e cosseno de uma vez
S = \left[-\frac{e^{-st}\operatorname{sen} bt}{s}\right]_0^{\infty} + \frac{b}{s}\,C = \frac{b}{s}\,C | partes, com $u = \operatorname{sen} bt$; o colchete é zero
C = \left[-\frac{e^{-st}\cos bt}{s}\right]_0^{\infty} - \frac{b}{s}\,S = \frac{1}{s} - \frac{b}{s}\,S | partes, com $u = \cos bt$; em $t = 0$ sobra $\frac{1}{s}$
S = \frac{b}{s}\left(\frac{1}{s} - \frac{b}{s}S\right) = \frac{b}{s^2} - \frac{b^2}{s^2}S | ponha a segunda na primeira
(s^2 + b^2)S = b | multiplique por $s^2$ e junte os $S$
S = \frac{b}{s^2 + b^2} | a transformada do seno
C = \frac{s}{b}\,S = \frac{s}{s^2 + b^2} | da primeira linha: a do cosseno
```

**Linear:** soma vai com soma, constante sai.

```conta
Transformar $5 - 2t + 3e^{4t}$
5\,\mathcal{L}\{1\} - 2\,\mathcal{L}\{t\} + 3\,\mathcal{L}\{e^{4t}\} | integral de soma é soma de integrais
5 \cdot \frac{1}{s} - 2 \cdot \frac{1}{s^2} + 3 \cdot \frac{1}{s - 4} | leia as três na tabela
\frac{5}{s} - \frac{2}{s^2} + \frac{3}{s - 4} | pronto, para $s > 4$
```

> [!nao] Transformar produto em produto
>
> $\mathcal{L}\{f \cdot g\}$ **não é** $F \cdot G$. $t \cdot t = t^2$ dá $\frac{2}{s^3}$, e não $\frac{1}{s^4}$.

## Voltar: a transformada inversa

Leia a tabela da direita para a esquerda, ajustando constantes.

**$F(s) = \frac{6}{s^2 + 9}$:** parece o seno com $b = 3$, que pede 3 em cima. $6 = 2 \cdot 3$: $f = 2\operatorname{sen} 3t$.

**$F(s) = \frac{5s + 1}{(s - 1)(s + 2)}$:** não está na tabela. Quebre com [frações parciais](/conceitos/fracoes-parciais):

```conta
Quebrar e voltar
\frac{5s + 1}{(s - 1)(s + 2)} = \frac{A}{s - 1} + \frac{B}{s + 2} | uma fração para cada fator
5s + 1 = A(s + 2) + B(s - 1) | multiplique tudo pelo denominador
s = 1: \; 6 = 3A \Rightarrow A = 2 | este $s$ zera o parêntese do $B$
s = -2: \; -9 = -3B \Rightarrow B = 3 | este zera o do $A$
F(s) = \frac{2}{s - 1} + \frac{3}{s - (-2)} | agora cada pedaço é $\frac{1}{s - a}$
f = 2e^t + 3e^{-2t} | $a = 1$ e $a = -2$
```

> [!sim] Denominador que não fatora
>
> Complete o quadrado: $s^2 + 2s + 5 = (s + 1)^2 + 4$. Depois, use o [deslocamento](/conceitos/propriedades-da-transformada-de-laplace).

> [!atencao] Qualquer função tem transformada?
>
> Precisa não crescer mais que uma exponencial. $e^{t^2}$ não tem: nenhum abafador $e^{-st}$ segura.

> [!atencao] Duas funções com a mesma transformada?
>
> Para funções contínuas, não. Por isso dá para voltar com segurança.

## Indo mais fundo: uma série de potências que virou contínua

Em uma [série de potências](/conceitos/series-de-potencias), você tem uma lista de números $a_0, a_1, a_2, \ldots$ e monta $\sum a_n x^n$. A lista inteira cabe dentro de **uma função**. Agora faça a lista ficar contínua: em vez de $a_n$ para cada inteiro $n$, um valor $f(t)$ para cada instante $t$. A soma vira integral: $\int f(t)\, x^t\, dt$.

Só falta escrever $x^t$ de um jeito confortável. Para a integral funcionar, $0 < x < 1$, e então $x = e^{-s}$, com $s > 0$. Pronto: $\int_0^{\infty} f(t)\, e^{-st}\, dt$. O $e^{-st}$, que parecia caído do céu, é só o $x^n$ das séries, de roupa nova. Por isso as duas têm as mesmas manias: raio de convergência de um lado, “vale para $s > a$” do outro.

## Treine

**1.** $\mathcal{L}\{t^2\}$

> [!resposta] Ver a resposta
>
> Linha $t^n$, com $n = 2$: $\frac{n!}{s^{n+1}} = \frac{2!}{s^3}$.
>
> $2! = 2 \cdot 1 = 2$: **$\frac{2}{s^3}$**.

**2.** $\mathcal{L}\{4\cos 5t\}$

> [!resposta] Ver a resposta
>
> O 4 sai: $4\,\mathcal{L}\{\cos 5t\}$.
>
> Na tabela, com $b = 5$: $\frac{s}{s^2 + 25}$.
>
> Multiplique: **$\frac{4s}{s^2 + 25}$**.

**3.** Inversa de $\frac{3}{s} + \frac{1}{s + 7}$.

> [!resposta] Ver a resposta
>
> $\frac{3}{s} = 3 \cdot \frac{1}{s}$, que volta como 3.
>
> $\frac{1}{s + 7} = \frac{1}{s - (-7)}$: $a = -7$, que volta como $e^{-7t}$.
>
> Some: **$3 + e^{-7t}$**.
