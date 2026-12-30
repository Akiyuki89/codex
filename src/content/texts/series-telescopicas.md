> [!definicao]
>
> Uma série é **telescópica** quando cada termo é uma **diferença**, $b_n - b_{n+1}$. Na soma, o meio todo se cancela:

$$
\sum_{n=1}^{\infty} (b_n - b_{n+1}) = \verde{b_1} - \lim_{n \to \infty} \lilas{b_n}
$$

> [!analogia] A luneta de pirata
>
> Uma luneta aberta é comprida, feita de vários tubos. Empurre uma ponta: cada tubo entra **dentro** do seguinte, e ela fica do tamanho de um só. A soma telescópica parece longa. Quando você a fecha, sobram só as duas pontas.

```figura
titulo: O meio se cancela
plano: 0 10 0 6
altura: 240
eixos: nenhum
passo: Cada termo é uma diferença.
texto verde: 2.6 5.2 | 1 − 1/2
texto verde: 5 4.2 | + 1/2 − 1/3
texto verde: 6.6 3.2 | + 1/3 − 1/4
texto verde: 8 2.2 | + 1/4 − 1/5
passo: O −1/2 mata o +1/2. O −1/3 mata o +1/3.
texto verde: 2.2 5.2 | 1
texto erro: 3.2 5.2 | − 1/2
texto erro: 4.4 4.2 | + 1/2
texto erro: 5.7 4.2 | − 1/3
texto erro: 6 3.2 | + 1/3
texto erro: 7.3 3.2 | − 1/4
texto erro: 7.4 2.2 | + 1/4
texto lilas: 8.7 2.2 | − 1/5
passo: Sobram o primeiro e o último.
texto verde: 2.2 5.2 | 1
texto lilas: 8.7 2.2 | − 1/5
texto ambar: 5 0.8 | soma = 1 − 1/5
```

## Usar

**$\sum_{n=1}^{\infty} \frac{1}{n(n + 1)}$.**

### 1. Vire uma diferença

$\frac{1}{n(n + 1)} = \frac{1}{n} - \frac{1}{n + 1}$

### 2. Some até n

$S_n = 1 - \frac{1}{n + 1}$

### 3. Faça o limite

$\frac{1}{n + 1} \to 0$

### 4. Resultado

**1**

A diferença do primeiro passo vem das [frações parciais](/conceitos/fracoes-parciais).

## Quando o vizinho está mais longe

**$\sum_{n=1}^{\infty} \frac{2}{n(n + 2)}$.** Frações parciais: $\frac{1}{n} - \frac{1}{n + 2}$. Agora cada termo cancela com o **segundo** seguinte. Sobram **dois** no começo:

$$
\left(1 - \frac{1}{3}\right) + \left(\frac{1}{2} - \frac{1}{4}\right) + \left(\frac{1}{3} - \frac{1}{5}\right) + \ldots = 1 + \frac{1}{2} = \frac{3}{2}
$$

> [!sim] Escreva sempre os quatro primeiros termos
>
> Só assim dá para **ver** quem sobra. Não tente adivinhar.

## Com logaritmo e com raiz

$$
\sum_{n=1}^{\infty} \ln\frac{n + 1}{n} = \sum \big(\ln(n + 1) - \ln n\big)
$$

$S_n = \ln(n + 1) \to \infty$: **diverge**, embora os termos vão a zero.

$\sum \left(\sqrt{n + 1} - \sqrt{n}\right)$: $S_n = \sqrt{n + 1} - 1 \to \infty$. Diverge também.

> [!nao] Telescópica não quer dizer convergente
>
> O cancelamento dá a soma parcial em uma fórmula curta. Depois disso, ainda é preciso fazer o **limite**.

> [!nao] Esquecer o último termo
>
> A soma é $b_1$ **menos o limite** de $b_n$. Se $b_n \to 5$, a soma é $b_1 - 5$. O final só some quando vai a zero.

## Reconhecer

| Pista | Tente |
| --- | --- |
| fração com fatores vizinhos embaixo | frações parciais |
| $\ln$ de fração | separar em diferença |
| $\sqrt{n + 1}$ e $\sqrt{n}$ | conjugado |
| $\frac{n}{(n + 1)!}$ | $\frac{1}{n!} - \frac{1}{(n + 1)!}$ |

A última: $\sum_{n=1}^{\infty} \frac{n}{(n + 1)!} = 1$.

## Indo mais fundo: é o teorema fundamental, sem curva

Compare as duas frases:

$$
\int_a^b F'(x)\, dx = F(b) - F(a) \qquad\qquad \sum_{k=1}^{n} (b_{k+1} - b_k) = b_{n+1} - b_1
$$

São a **mesma ideia**. Somar todas as pequenas mudanças dá a mudança total: só as pontas importam. O [teorema fundamental do cálculo](/conceitos/teorema-fundamental-do-calculo) é uma soma telescópica com degraus infinitamente finos.

Foi por aqui que **Leibniz** chegou ao Cálculo. Em 1672, em Paris, Christiaan Huygens lhe deu um desafio: somar os inversos dos números triangulares, $1 + \frac{1}{3} + \frac{1}{6} + \frac{1}{10} + \ldots$. Leibniz escreveu cada um como o dobro de uma diferença, viu tudo se cancelar e respondeu: **2**. A experiência de que somas e diferenças se desfazem o acompanhou até o símbolo $\int$.

## Treine

**1.** $\sum_{n=2}^{\infty} \left(\frac{1}{n} - \frac{1}{n + 1}\right)$

> [!resposta] Ver a resposta
>
> Começa em 2: $\frac{1}{2}$.

**2.** $\sum_{n=1}^{\infty} \frac{1}{(2n - 1)(2n + 1)}$

> [!resposta] Ver a resposta
>
> $\frac{1}{2}\left(\frac{1}{2n - 1} - \frac{1}{2n + 1}\right)$: soma $\frac{1}{2}$.

**3.** $\sum_{n=1}^{\infty} \left(\frac{n + 1}{n} - \frac{n + 2}{n + 1}\right)$

> [!resposta] Ver a resposta
>
> $b_1 = 2$ e $b_n \to 1$: soma $1$.
