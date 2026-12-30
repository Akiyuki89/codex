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

### 1. Monte a razão

$\frac{(n + 1)^2}{2^{n+1}} \cdot \frac{2^n}{n^2}$

### 2. Simplifique

$\frac{1}{2}\left(\frac{n + 1}{n}\right)^2$

### 3. Limite

$L = \frac{1}{2}$

### 4. Conclua

$\frac{1}{2} < 1$: **converge**

A soma, aliás, é exatamente 6.

## Fatorial: a especialidade

O segredo: $(n + 1)! = (n + 1) \cdot n!$. Quase tudo cancela.

**$\sum \frac{3^n}{n!}$.**

$$
\frac{3^{n+1}}{(n + 1)!} \cdot \frac{n!}{3^n} = \frac{3}{n + 1} \to 0
$$

$L = 0$: converge, e muito rápido. O mesmo vale para $\sum \frac{x^n}{n!}$, com **qualquer** $x$.

**$\sum \frac{n^n}{n!}$.**

$$
\frac{(n + 1)^{n+1}}{(n + 1)!} \cdot \frac{n!}{n^n} = \left(\frac{n + 1}{n}\right)^n \to e
$$

$e > 1$: diverge.

> [!nao] (2n)! não é 2·n!
>
> $(2(n + 1))! = (2n + 2)(2n + 1)(2n)!$. São **dois** fatores novos, e não um.

## Teste da raiz

Quando **tudo** está elevado a $n$:

$$
L = \lim_{n \to \infty} \sqrt[n]{\lvert a_n \rvert}
$$

Os veredictos são os mesmos.

**$\sum \left(\frac{2n + 1}{3n + 4}\right)^n$.** A raiz arranca o expoente: $\frac{2n + 1}{3n + 4} \to \frac{2}{3}$. Converge.

Lembre-se: $\sqrt[n]{n} \to 1$ e $\sqrt[n]{c} \to 1$.

## Quando dá 1

O teste fica mudo para **todas** as séries p. $\frac{1}{n}$ e $\frac{1}{n^2}$ dão $L = 1$, uma diverge e a outra converge.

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

Se $L = 0,5$, então, a partir de um ponto, cada termo é menor que, digamos, **0,6** vezes o anterior. A cauda fica presa embaixo de uma geométrica de razão 0,6, que converge. Se $L > 1$, os termos **crescem**: nem vão a zero.

## Indo mais fundo: 14 casas por termo

Em 1914, o indiano **Srinivasa Ramanujan** publicou fórmulas para $\frac{1}{\pi}$ que pareciam vir de outro planeta. Os irmãos Chudnovsky criaram uma parente delas, em 1988, e é ela que se usa até hoje para bater recordes de $\pi$.

O que a torna especial é a **razão**. Na série de Leibniz, $\frac{a_{n+1}}{a_n} \to 1$: cada termo é quase do tamanho do anterior, e a soma se arrasta. Na dos Chudnovsky, a razão é cerca de $\frac{1}{151\,931\,373\,056\,000}$. Cada termo é 150 **trilhões** de vezes menor que o anterior, e traz mais **14 casas** certas.

O teste da razão, então, diz mais do que sim ou não. $L$ é a **velocidade**: quanto mais perto de 0, menos termos. Quem projeta algoritmos olha para $L$ antes de olhar para qualquer outra coisa.

## Treine

**1.** $\sum \frac{n}{5^n}$

> [!resposta] Ver a resposta
>
> $L = \frac{1}{5}$: converge.

**2.** $\sum \frac{n!}{100^n}$

> [!resposta] Ver a resposta
>
> $\frac{n + 1}{100} \to \infty$: diverge.

**3.** $\sum \left(1 - \frac{1}{n}\right)^{n^2}$

> [!resposta] Ver a resposta
>
> Raiz: $\left(1 - \frac{1}{n}\right)^n \to \frac{1}{e} < 1$: converge.
