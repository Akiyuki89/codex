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

Seis linhas resolvem quase todos os exercícios.

**Linear:** soma vai com soma, constante sai. $\mathcal{L}\{5 - 2t + 3e^{4t}\} = \frac{5}{s} - \frac{2}{s^2} + \frac{3}{s - 4}$.

> [!nao] Transformar produto em produto
>
> $\mathcal{L}\{f \cdot g\}$ **não é** $F \cdot G$. $t \cdot t = t^2$ dá $\frac{2}{s^3}$, e não $\frac{1}{s^4}$.

## Voltar: a transformada inversa

Leia a tabela da direita para a esquerda, ajustando constantes.

**$F(s) = \frac{6}{s^2 + 9}$:** parece o seno com $b = 3$, que pede 3 em cima. $6 = 2 \cdot 3$: $f = 2\operatorname{sen} 3t$.

**$F(s) = \frac{5s + 1}{(s - 1)(s + 2)}$:** não está na tabela. Quebre com [frações parciais](/conceitos/fracoes-parciais):

$$
\frac{2}{s - 1} + \frac{3}{s + 2} \qquad\Rightarrow\qquad f = 2e^t + 3e^{-2t}
$$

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
> $\frac{2}{s^3}$.

**2.** $\mathcal{L}\{4\cos 5t\}$

> [!resposta] Ver a resposta
>
> $\frac{4s}{s^2 + 25}$.

**3.** Inversa de $\frac{3}{s} + \frac{1}{s + 7}$.

> [!resposta] Ver a resposta
>
> $3 + e^{-7t}$.
