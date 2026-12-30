> [!definicao]
>
> A **série harmônica** é $1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4} + \ldots$, e ela **diverge**. Ela faz parte da família das **séries p**:

$$
\sum_{n=1}^{\infty} \frac{1}{n^{\lilas{p}}} \quad\text{converge se } \lilas{p} > 1 \text{ e diverge se } \lilas{p} \le 1
$$

> [!analogia] O pão-duro eterno
>
> No primeiro dia ele lhe dá 1 real. No segundo, 50 centavos. No terceiro, 33. No milésimo, um décimo de centavo. Parece que você nunca vai ficar rico. Mas, com paciência **infinita**, vai: a soma passa de qualquer valor. Só que chegar a 20 reais leva mais de **700 mil anos**.

```figura
titulo: Uma sobe para sempre, a outra tem teto
plano: 0 31 -0.3 4.6
altura: 270
marcas: 5 1
pontos lilas: ln(k)+0.5772+1/(2*k) 1 30
tracejado verde: 0 1.6449 31 1.6449
pontos verde: 1.6449-1/k+1/(2*k^2)-1/(6*k^3) 1 30
texto lilas: 20 4.15 | soma de 1/n
texto verde: 20 1.15 | soma de 1/n²
```

## Por que a harmônica diverge

Agrupe os termos em blocos que **dobram** de tamanho:

$$
1 + \frac{1}{2} + \underbrace{\left(\frac{1}{3} + \frac{1}{4}\right)}_{> \frac{1}{2}} + \underbrace{\left(\frac{1}{5} + \ldots + \frac{1}{8}\right)}_{> \frac{1}{2}} + \ldots
$$

No bloco de $\frac{1}{5}$ a $\frac{1}{8}$ há 4 termos, todos de pelo menos $\frac{1}{8}$: somam mais que $\frac{4}{8} = \frac{1}{2}$. No próximo bloco, 8 termos de pelo menos $\frac{1}{16}$: outro meio. Há **infinitos** blocos, cada um com mais de meio. A soma não tem teto.

O argumento é de **Nicole Oresme**, por volta de 1350, e nunca precisou ser melhorado.

## Quão devagar?

$$
1 + \frac{1}{2} + \ldots + \frac{1}{n} \approx \ln n + 0,577
$$

| Termos | Soma |
| --- | --- |
| 10 | $2,93$ |
| 1.000 | $7,49$ |
| 1 milhão | $14,39$ |
| 1 bilhão | $21,30$ |

> [!nao] “Somei até um milhão e parou de crescer”
>
> Não parou. Um computador que soma com casas limitadas chega a um ponto em que o próximo termo é pequeno demais para mudar o número guardado. Ele **parece** convergir. A máquina está errada, e a demonstração, certa.

## A família p

| Série | $p$ | |
| --- | --- | --- |
| $\sum \frac{1}{\sqrt{n}}$ | $\frac{1}{2}$ | diverge |
| $\sum \frac{1}{n}$ | $1$ | diverge |
| $\sum \frac{1}{n^{1,01}}$ | $1,01$ | **converge** |
| $\sum \frac{1}{n^2}$ | $2$ | converge |
| $\sum \frac{1}{n^3}$ | $3$ | converge |

É a mesma fronteira das [integrais impróprias](/conceitos/integrais-improprias), e por um bom motivo: o [teste da integral](/conceitos/teste-da-integral) liga as duas.

> [!nao] Confundir com geométrica
>
> Em $\frac{1}{n^2}$, o $n$ está na **base**: série p. Em $\frac{1}{2^n}$, o $n$ está no **expoente**: geométrica. São famílias diferentes, com testes diferentes.

## Usar como régua

**$\sum \frac{1}{n\sqrt{n}}$ converge?**

### 1. Junte os expoentes

$n \cdot n^{\frac{1}{2}} = n^{\frac{3}{2}}$

### 2. Identifique p

$p = \frac{3}{2}$

### 3. Compare com 1

$\frac{3}{2} > 1$

### 4. Conclua

Converge

## A torre que avança no ar

Empilhe tábuas iguais na beira de uma mesa, cada uma um pouco para fora. Quanto a de cima pode avançar? Com o melhor encaixe, os avanços são $\frac{1}{2}, \frac{1}{4}, \frac{1}{6}, \frac{1}{8}, \ldots$ do comprimento da tábua. É **metade da harmônica**: diverge. Dá para avançar quanto você quiser.

```figura
titulo: Com 4 tábuas, a de cima já está toda fora da mesa
plano: -1.4 2.4 -0.7 1.6
altura: igual
eixos: nenhum
poligono neutro: -1.4 -0.6 0 -0.6 0 0 -1.4 0
retangulo verde: 0.125-1 0 1 0.2
retangulo lilas: 0.2917-1 0.2 1 0.2
retangulo ambar: 0.5417-1 0.4 1 0.2
retangulo verde: 1.0417-1 0.6 1 0.2
tracejado erro: 0 -0.6 0 1.4
```

$\frac{1}{2}\left(1 + \frac{1}{2} + \frac{1}{3} + \frac{1}{4}\right) = 1,04$: com **quatro**, a última já saiu inteira. Para avançar 5 comprimentos, são necessárias 12.367 tábuas.

## Indo mais fundo: o problema de Basileia

$\sum \frac{1}{n^2}$ converge. Para quanto? Os melhores matemáticos da Europa tentaram, por quase um século. As somas iam para perto de $1,645$, um número que não se parecia com nada. Em 1734, **Leonhard Euler**, aos 27 anos, respondeu:

$$
1 + \frac{1}{4} + \frac{1}{9} + \frac{1}{16} + \ldots = \frac{\pi^2}{6}
$$

O que **pi** faz em uma soma de quadrados? Não há círculo à vista. Euler tratou o seno como se fosse um polinômio com infinitas raízes, $\pi, 2\pi, 3\pi, \ldots$, e comparou dois jeitos de escrevê-lo. Foi ousado, e só depois justificaram cada passo.

Ele achou também para $p = 4$, $6$, $8$, sempre com potências de $\pi$. Para $p = 3$, não conseguiu. **Ninguém** conseguiu até hoje. Só em 1978 Roger Apéry provou que $\sum \frac{1}{n^3} \approx 1,202$ não é uma fração. Quanto é, em termos de números conhecidos, continua em aberto.

## Treine

**1.** $\sum \frac{5}{n^4}$ converge?

> [!resposta] Ver a resposta
>
> Sim: $p = 4$. O 5 não muda nada.

**2.** $\sum \frac{1}{\sqrt[3]{n^2}}$?

> [!resposta] Ver a resposta
>
> $p = \frac{2}{3}$: diverge.

**3.** E $\sum \frac{1}{n + 1000}$?

> [!resposta] Ver a resposta
>
> Diverge: é a harmônica sem os mil primeiros termos.
