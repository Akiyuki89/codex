> [!definicao]
>
> O **teste da divergência** é o primeiro a fazer, sempre: se os termos **não** vão a zero, a série **diverge**.

$$
\lim_{n \to \infty} a_n \neq 0 \quad\Rightarrow\quad \sum a_n \text{ diverge}
$$

> [!analogia] O porteiro da festa
>
> O porteiro olha uma coisa só: a lista. Não está na lista, **não entra**. Está na lista? Então pode seguir para a próxima verificação, e ainda pode ser barrado lá dentro. O teste da divergência é esse porteiro. Ele só sabe dizer “não”. Nunca diz “sim”.

```figura
titulo: Termos que param em 1/2 continuam somando 1/2 para sempre
plano: 0 16 -0.4 6.6
altura: 250
marcas: 5 1
pontos ambar: k/(2*k+1) 1 15
tracejado neutro: 0 0.5 16 0.5
pontos verde: k/2-0.5*(ln(2*k+1)+1/(4*k+2)+0.5772-0.5*(ln(k)+0.5772+1/(2*k))-1) 1 13
texto ambar: 13.6 0.95 | termos
texto verde: 8 4.6 | somas
```

## Usar

**$\sum \frac{n}{2n + 1}$.**

```conta
O termo vai para onde?
\frac{n}{2n + 1} = \frac{1}{2 + \frac{1}{n}} | divida em cima e embaixo por $n$
\to \frac{1}{2 + 0} = \frac{1}{2} | $\frac{1}{n}$ some
\frac{1}{2} \neq 0 \Rightarrow \text{diverge} | os termos não vão a zero: acabou, não precisa de outro teste
```

Com números: $0,333$; $0,4$; $0,429$; $0,444$… Cada termo soma quase meio. Depois de mil termos, o total já passou de 490.

> [!nao] “O limite deu zero, então converge”
>
> O erro mais comum de todo o assunto. $\sum \frac{1}{n}$ tem termos indo a zero e **diverge**. Limite zero quer dizer: *este teste não decide; use outro.*

## Propriedades das séries convergentes

Se $\sum a_n = A$ e $\sum b_n = B$, com $A$ e $B$ números:

| Propriedade | Fórmula |
| --- | --- |
| soma | $\sum (a_n + b_n) = A + B$ |
| diferença | $\sum (a_n - b_n) = A - B$ |
| múltiplo | $\sum k\, a_n = kA$ |
| começo | tirar termos do início não muda a convergência |
| agrupar | pôr parênteses não muda a soma |

São as [propriedades dos limites](/conceitos/propriedades-dos-limites), aplicadas às somas parciais.

```conta
Por que a soma se separa
(a_1 + b_1) + \ldots + (a_n + b_n) | $n$ termos: é uma soma comum, finita
= (a_1 + \ldots + a_n) + (b_1 + \ldots + b_n) | em soma finita, pode trocar a ordem
\to A + B | cada parêntese vai para o seu limite
```

```conta
Aplicar em $\sum_{n=1}^{\infty} \frac{2^n + 3^n}{6^n}$
\frac{2^n}{6^n} + \frac{3^n}{6^n} = \left(\frac{1}{3}\right)^n + \left(\frac{1}{2}\right)^n | separe a fração; $\frac{2}{6} = \frac{1}{3}$ e $\frac{3}{6} = \frac{1}{2}$
\sum_{n=1}^{\infty} \left(\frac{1}{3}\right)^n = \frac{\frac{1}{3}}{1 - \frac{1}{3}} = \frac{1}{2} | geométrica: $\frac{1}{3} \div \frac{2}{3}$
\sum_{n=1}^{\infty} \left(\frac{1}{2}\right)^n = \frac{\frac{1}{2}}{1 - \frac{1}{2}} = 1 | geométrica: $\frac{1}{2} \div \frac{1}{2}$
\frac{1}{2} + 1 = \frac{3}{2} | as duas convergem: pode somar
```

## Misturar convergente e divergente

| Soma de | Resultado |
| --- | --- |
| convergente + convergente | converge |
| convergente + divergente | **diverge** |
| divergente + divergente | depende |

A última: $\sum \frac{1}{n}$ e $\sum \left(-\frac{1}{n}\right)$ divergem, e a soma delas é zero.

```conta
Por que convergente mais divergente diverge
\sum (a_n + b_n) = C \quad \text{e} \quad \sum a_n = A | suponha que a soma convergisse, com $\sum a_n$ convergente
\sum b_n = \sum \big[(a_n + b_n) - a_n\big] = C - A | $b_n$ é a diferença, e diferença de convergentes converge
\text{contradição: } \sum b_n \text{ divergia} | a suposição estava errada: a soma **diverge**
```

E um múltiplo não nulo nunca muda a convergência: $\sum \frac{1000}{n^2}$ converge, e $\sum \frac{0,001}{n}$ diverge.

## O que NÃO é propriedade

> [!nao] Produto não se separa
>
> $\sum a_n b_n \neq \sum a_n \cdot \sum b_n$. Com $a_n = b_n = \left(\frac{1}{2}\right)^n$, a partir de 1:
>
> $$
> \sum a_n b_n = \sum \left(\frac{1}{4}\right)^n = \frac{\frac{1}{4}}{\frac{3}{4}} = \frac{1}{3}
> $$
>
> $$
> \sum a_n \cdot \sum b_n = 1 \cdot 1 = 1
> $$

> [!nao] Tirar parênteses pode estragar
>
> $(1 - 1) + (1 - 1) + \ldots = 0$. Sem os parênteses, $1 - 1 + 1 - 1 + \ldots$ diverge. **Pôr** em série convergente pode. **Tirar**, só se ela já convergir sem eles.

> [!nao] Mudar a ordem pode mudar a soma
>
> Parece impossível, e é verdade. Só é seguro nas séries [absolutamente convergentes](/conceitos/convergencia-absoluta).

## O que sobra depois de n termos

O **resto** é o que falta somar: $R_n = S - S_n$. Se a série converge, $R_n \to 0$. É ele que diz quantos termos bastam para a precisão que você quer. Cada teste traz a sua estimativa do resto.

```conta
Quantos termos de $\sum \frac{1}{2^n}$ para errar menos de 0,001?
S_n = 1 - \frac{1}{2^n} \qquad S = 1 | a soma parcial e a soma total, a partir de $n = 1$
R_n = S - S_n = \frac{1}{2^n} | o que falta
\frac{1}{2^n} < 0,001 \Rightarrow 2^n > 1.000 | inverta os dois lados
n = 10 | $2^9 = 512$ não chega; $2^{10} = 1.024$ passa
```

## Indo mais fundo: somar em outra ordem

Por que a ordem poderia importar? Em uma soma **finita**, nunca importa: há um último termo, e todos são usados. Na infinita, você nunca termina. “Usar todos” é uma promessa para o futuro, e o valor é o lugar para onde as somas vão **no caminho**. Outro caminho pode ir para outro lugar.

É como esvaziar uma caixa com infinitas bolas brancas e pretas. Tirando uma de cada, a pilha fica meio a meio. Tirando duas brancas para cada preta, fica com dois terços de brancas. Nas duas formas, **toda bola sai um dia**. As mesmas bolas, a mesma caixa, proporções diferentes. O infinito obriga a dizer não só *o que* se soma, mas *como*.

## Treine

**1.** $\sum \cos\frac{1}{n}$ converge?

> [!resposta] Ver a resposta
>
> Quando $n$ cresce, $\frac{1}{n} \to 0$, e $\cos 0 = 1$.
>
> Os termos vão a **1**, e não a zero. Pelo teste da divergência, **não converge**.

**2.** $\sum_{n=0}^{\infty} \left(\frac{3}{4^n} - \frac{1}{2^n}\right)$

> [!resposta] Ver a resposta
>
> Separe: são duas geométricas que começam em $n = 0$.
>
> $$
> 3 \cdot \frac{1}{1 - \frac{1}{4}} = 3 \cdot \frac{4}{3} = 4 \qquad \frac{1}{1 - \frac{1}{2}} = 2
> $$
>
> $4 - 2$ = **2**.

**3.** $\sum \left(\frac{1}{n^2} + \frac{1}{n}\right)$ converge?

> [!resposta] Ver a resposta
>
> $\sum \frac{1}{n^2}$ converge ($p = 2$), e $\sum \frac{1}{n}$ diverge ($p = 1$).
>
> Convergente mais divergente: **diverge**.
