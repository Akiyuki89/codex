> [!definicao]
>
> O **teste da razão** compara cada termo com o anterior:

$$
L = \lim_{n \to \infty} \left\lvert \frac{a_{n+1}}{a_n} \right\rvert
$$

Se $L < 1$, a série converge **absolutamente**. Se $L > 1$, diverge. Se $L = 1$, o teste **não decide**.

> [!analogia] A herança que se divide
>
> Cada geração recebe uma fração da fortuna da anterior. Se, no longo prazo, cada uma recebe **menos** que a anterior por um fator fixo, tipo a metade, o total distribuído é finito. É uma [geométrica](/conceitos/serie-geometrica) disfarçada. O teste da razão procura essa geométrica escondida.

```figura
titulo: A razão se estabiliza, e ela é que decide
plano: 0 16 -0.15 1.7
altura: 250
marcas: 5 0.5
segmento erro: 0 1 16 1
texto erro: 13.4 1.1 | fronteira 1
passo: n²/2ⁿ: a razão desce para 1/2. Converge.
pontos verde: ((k+1)/k)^2/2 2 15
tracejado verde: 0 0.5 16 0.5
passo: 1/n: a razão vai para 1, justo em cima do muro. Não decide.
pontos ambar: k/(k+1) 1 15
```

## Usar

**$\sum \frac{n^2}{2^n}$.**

```conta
O próximo dividido pelo atual
\frac{a_{n+1}}{a_n} = \frac{(n + 1)^2}{2^{n+1}} \cdot \frac{2^n}{n^2} | troque $n$ por $n + 1$ em cima; dividir é multiplicar pela invertida
= \frac{2^n}{2 \cdot 2^n} \cdot \frac{(n + 1)^2}{n^2} | $2^{n+1} = 2 \cdot 2^n$
= \frac{1}{2}\left(\frac{n + 1}{n}\right)^2 | o $2^n$ cancela
= \frac{1}{2}\left(1 + \frac{1}{n}\right)^2 \to \frac{1}{2} | $\frac{1}{n}$ some
L = \frac{1}{2} < 1 \Rightarrow \text{converge} | cada termo acaba sendo metade do anterior
```

Veja nos números: os termos são $0,5$; $1$; $1,125$; $1$; $0,781$; $0,5625$. As razões, $2$; $1,125$; $0,889$; $0,781$; $0,72$… descendo para $0,5$.

A soma, aliás, é exatamente 6.

## Fatorial: a especialidade

O segredo: $(n + 1)! = (n + 1) \cdot n!$. Quase tudo cancela.

**$\sum \frac{3^n}{n!}$.**

```conta
Três elevado a $n$, sobre fatorial
\frac{3^{n+1}}{(n + 1)!} \cdot \frac{n!}{3^n} | o próximo, vezes o atual invertido
= \frac{3 \cdot 3^n \cdot n!}{(n + 1) \cdot n! \cdot 3^n} | abra $3^{n+1}$ e $(n + 1)!$
= \frac{3}{n + 1} \to 0 | $3^n$ e $n!$ cancelam
L = 0 < 1 \Rightarrow \text{converge} | e muito rápido: a soma, a partir de $n = 0$, é $e^3$
```

O mesmo vale para $\sum \frac{x^n}{n!}$, com **qualquer** $x$: a razão é $\frac{\lvert x \rvert}{n + 1}$, que também vai a zero.

**$\sum \frac{n^n}{n!}$.**

```conta
$n$ elevado a $n$, sobre fatorial
\frac{(n + 1)^{n+1}}{(n + 1)!} \cdot \frac{n!}{n^n} | o próximo, vezes o atual invertido
\frac{(n + 1)^{n+1}}{(n + 1) \cdot n!} = \frac{(n + 1)^n}{n!} | um fator $(n + 1)$ de cima cancela o de baixo
= \frac{(n + 1)^n}{n^n} = \left(\frac{n + 1}{n}\right)^n | o $n!$ cancela; junte no mesmo expoente
= \left(1 + \frac{1}{n}\right)^n \to e | é o limite que define o número $e$
L = e \approx 2,718 > 1 \Rightarrow \text{diverge} | os termos crescem: 1; 2; 4,5; 10,7…
```

> [!nao] (2n)! não é 2·n!
>
> $(2(n + 1))! = (2n + 2)(2n + 1)(2n)!$. São **dois** fatores novos, e não um. Em $\sum \frac{(n!)^2}{(2n)!}$, por exemplo:
>
> $$
> \frac{(n + 1)^2}{(2n + 2)(2n + 1)} = \frac{n + 1}{2(2n + 1)} \to \frac{1}{4}
> $$
>
> Converge.

## Teste da raiz

Quando **tudo** está elevado a $n$:

$$
L = \lim_{n \to \infty} \sqrt[n]{\lvert a_n \rvert}
$$

Os veredictos são os mesmos.

```conta
Tudo elevado a $n$: $\sum \left(\frac{2n + 1}{3n + 4}\right)^n$
\sqrt[n]{\left(\frac{2n + 1}{3n + 4}\right)^n} = \frac{2n + 1}{3n + 4} | a raiz arranca o expoente
= \frac{2 + \frac{1}{n}}{3 + \frac{4}{n}} \to \frac{2}{3} | divida tudo por $n$
L = \frac{2}{3} < 1 \Rightarrow \text{converge} | lá longe, é quase a geométrica de razão $\frac{2}{3}$
```

Lembre-se: $\sqrt[n]{n} \to 1$ e $\sqrt[n]{c} \to 1$.

## Quando dá 1

O teste fica mudo para **todas** as séries p. Veja as duas mais conhecidas:

```conta
A mesma resposta para destinos opostos
\frac{1}{n + 1} \cdot \frac{n}{1} = \frac{n}{n + 1} \to 1 | para $\sum \frac{1}{n}$, que **diverge**
\frac{1}{(n + 1)^2} \cdot \frac{n^2}{1} = \left(\frac{n}{n + 1}\right)^2 \to 1 | para $\sum \frac{1}{n^2}$, que **converge**
L = 1 \text{ não decide} | o teste não enxerga a diferença
```

> [!atencao] Só polinômios? Nem comece
>
> Se o termo é fração de polinômios ou raízes, a razão **sempre** dá 1. Vá direto à [comparação](/conceitos/teste-da-comparacao).

| Aparece | Use |
| --- | --- |
| $n!$ | razão |
| $c^n$ com outras coisas | razão |
| $(\ldots)^n$ inteiro | raiz |
| só potências de $n$ | comparação |

> [!nao] Esquecer o módulo
>
> Com sinais ou com $x$ dentro, ponha as barras. Sem elas, $L$ poderia dar $-3$, e “$-3 < 1$” levaria a uma conclusão falsa.

## Por que funciona

```conta
Com $L = 0,5$
\frac{a_{n+1}}{a_n} \to 0,5 \Rightarrow a_{n+1} < 0,6\,a_n | de um ponto $N$ em diante, a razão fica abaixo de, digamos, 0,6
a_{N+1} < 0,6\,a_N \qquad a_{N+2} < 0,6^2\,a_N | repita: cada passo multiplica por 0,6 de novo
a_N + a_{N+1} + \ldots < a_N\left(1 + 0,6 + 0,6^2 + \ldots\right) | a cauda está presa embaixo de uma geométrica
= \frac{a_N}{1 - 0,6} = 2,5\,a_N | que tem soma finita: **converge**
```

Se $L > 1$, acontece o contrário: os termos **crescem** e nem vão a zero.

## Indo mais fundo: 14 casas por termo

Em 1914, o indiano **Srinivasa Ramanujan** publicou fórmulas para $\frac{1}{\pi}$ que pareciam vir de outro planeta. Os irmãos Chudnovsky criaram uma parente delas, em 1988, e é ela que se usa até hoje para bater recordes de $\pi$.

O que a torna especial é a **razão**. Na série de Leibniz, $\frac{a_{n+1}}{a_n} \to 1$: cada termo é quase do tamanho do anterior, e a soma se arrasta. Na dos Chudnovsky, a razão é cerca de $\frac{1}{151\,931\,373\,056\,000}$. Cada termo é 150 **trilhões** de vezes menor que o anterior, e traz mais **14 casas** certas.

O teste da razão, então, diz mais do que sim ou não. $L$ é a **velocidade**: quanto mais perto de 0, menos termos. Quem projeta algoritmos olha para $L$ antes de olhar para qualquer outra coisa.

## Treine

**1.** $\sum \frac{n}{5^n}$

> [!resposta] Ver a resposta
>
> $$
> \frac{n + 1}{5^{n+1}} \cdot \frac{5^n}{n} = \frac{1}{5} \cdot \frac{n + 1}{n} \to \frac{1}{5}
> $$
>
> $\frac{1}{5} < 1$: **converge**.

**2.** $\sum \frac{n!}{100^n}$

> [!resposta] Ver a resposta
>
> $$
> \frac{(n + 1)!}{100^{n+1}} \cdot \frac{100^n}{n!} = \frac{n + 1}{100} \to \infty
> $$
>
> Maior que 1: **diverge**. No começo os termos encolhem, mas, depois de $n = 99$, só crescem.

**3.** $\sum \left(1 - \frac{1}{n}\right)^{n^2}$

> [!resposta] Ver a resposta
>
> O expoente é $n^2 = n \cdot n$. A raiz $n$-ésima tira um dos $n$:
>
> $$
> \sqrt[n]{\left(1 - \frac{1}{n}\right)^{n^2}} = \left(1 - \frac{1}{n}\right)^n \to e^{-1} = \frac{1}{e}
> $$
>
> $\frac{1}{e} \approx 0,37 < 1$: **converge**.
