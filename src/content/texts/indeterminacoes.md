> [!definicao]
>
> Uma **indeterminação** é o resultado de uma substituição que **não basta** para dizer o limite. Aparecem coisas como $\frac{0}{0}$ ou $\infty - \infty$. O limite pode ser qualquer número, infinito ou nem existir. É preciso continuar a conta.

> [!analogia] O cabo de guerra
>
> Dois times puxam a corda. Você só sabe que os dois são **fortes**. Quem ganha? Não dá para dizer. É preciso ver a força de cada um. Em $\frac{0}{0}$, o zero de cima puxa o resultado para 0, e o de baixo puxa para o infinito. O placar depende de **qual zero chega mais depressa**.

```figura
titulo: Três 0/0, três resultados
plano: -0.4 3 -0.5 4
altura: 270
marcas: 1 1
passo: 2x / x: empatados na proporção 2 para 1. Vai para 2.
curva verde: 2
aberto ambar: 0 2 | 2 @ 0.35 2.4
passo: x² / x: o de cima zera mais rápido e ganha. Vai para 0.
curva verde: x
aberto ambar: 0 0
passo: x / x²: o de baixo zera mais rápido. Vai para o infinito.
curva erro: 1/x 0.22 3
```

```conta
As três contas da figura, com $x = 0,01$
\frac{2 \cdot 0,01}{0,01} = \frac{0,02}{0,01} = 2 | $\frac{2x}{x}$: empate na proporção
\frac{0,01^2}{0,01} = \frac{0,0001}{0,01} = 0,01 | $\frac{x^2}{x}$: o de cima é muito menor, vai para 0
\frac{0,01}{0,01^2} = \frac{0,01}{0,0001} = 100 | $\frac{x}{x^2}$: o de baixo é muito menor, dispara
```

Todas são $\frac{0}{0}$, e cada uma deu uma coisa.

## As sete formas

| Forma | Quem briga |
| --- | --- |
| $\frac{0}{0}$ | o de cima quer 0, o de baixo quer $\infty$ |
| $\frac{\infty}{\infty}$ | o de cima quer $\infty$, o de baixo quer 0 |
| $0 \cdot \infty$ | um encolhe, o outro estica |
| $\infty - \infty$ | dois gigantes, um contra o outro |
| $1^\infty$ | base quase 1, repetida sem fim |
| $0^0$ | base quer 0, expoente quer 1 |
| $\infty^0$ | base quer $\infty$, expoente quer 1 |

## As que parecem e não são

Nestas, os dois lados puxam para o **mesmo** lugar. A resposta é direta:

| Forma | Resultado |
| --- | --- |
| $\frac{1}{\infty}$ | $0$ |
| $\frac{0}{\infty}$ | $0$ |
| $\infty + \infty$ | $\infty$ |
| $\infty \cdot \infty$ | $\infty$ |
| $\frac{\infty}{0^+}$ | $\infty$ |
| $0^\infty$ | $0$ |

$\frac{5}{0}$ também não é indeterminação. O tamanho explode com certeza. Falta só o [sinal](/conceitos/limites-infinitos).

## A saída de cada uma

**$\frac{0}{0}$: ache o fator comum.** [Fatore, racionalize](/conceitos/calcular-limites) ou use limites fundamentais.

**$\frac{\infty}{\infty}$: divida pelo mais forte.**

```conta
Calcular $\lim_{x \to \infty} \frac{4x^2 + x}{2x^2 - 3}$
\frac{\frac{4x^2}{x^2} + \frac{x}{x^2}}{\frac{2x^2}{x^2} - \frac{3}{x^2}} | o mais forte é $x^2$: divida as quatro parcelas
= \frac{4 + \frac{1}{x}}{2 - \frac{3}{x^2}} | corte o que dá
\to \frac{4 + 0}{2 - 0} = 2 | número dividido por gigante some
```

**$0 \cdot \infty$: vire fração.** Escreva um dos fatores no denominador, invertido:

```conta
Calcular $\lim_{x \to \infty} x \cdot \frac{3}{x + 1}$
x \cdot \frac{3}{x + 1} = \frac{3x}{x + 1} | um fator cresce e o outro some: junte em uma fração
= \frac{3}{1 + \frac{1}{x}} | agora é $\frac{\infty}{\infty}$: divida por $x$
\to \frac{3}{1} = 3 | confira em $x = 1.000$: $\frac{3.000}{1.001} = 2,997$
```

**$\infty - \infty$: junte em um só.** Com frações, tire o denominador comum. Com raízes, use o conjugado:

```conta
Calcular $\lim_{x \to \infty} \left(\sqrt{x^2 + 6x} - x\right)$
\frac{(\sqrt{x^2 + 6x} - x)(\sqrt{x^2 + 6x} + x)}{\sqrt{x^2 + 6x} + x} | multiplique e divida pelo conjugado
= \frac{x^2 + 6x - x^2}{\sqrt{x^2 + 6x} + x} = \frac{6x}{\sqrt{x^2 + 6x} + x} | diferença de quadrados; o $x^2$ cancela
= \frac{6x}{x\sqrt{1 + \frac{6}{x}} + x} | tire $x^2$ de dentro da raiz: sai como $x$, que é positivo
= \frac{6}{\sqrt{1 + \frac{6}{x}} + 1} \to \frac{6}{1 + 1} = 3 | corte o $x$; $\frac{6}{x}$ some
```

**$1^\infty$, $0^0$ e $\infty^0$: use o logaritmo.** Ele tira a variável do expoente. Dê um nome ao limite, $y = f^g$, e calcule:

$$
\ln y = g \cdot \ln f
$$

Isso vira $0 \cdot \infty$, que vira fração. No fim, volte com $y = e^{(\ldots)}$.

```conta
Calcular $\lim_{x \to \infty} x^{\frac{1}{x}}$, que é $\infty^0$
y = x^{\frac{1}{x}} \Rightarrow \ln y = \frac{1}{x} \cdot \ln x = \frac{\ln x}{x} | o expoente desce e multiplica
\frac{\ln x}{x} \to 0 | o logaritmo é o mais lento de todos: o de baixo vence
\ln y \to 0 \Rightarrow y \to e^0 = 1 | volte com a exponencial
1.000^{0,001} = 1,0069 | confira em $x = 1.000$
```

## O caso mais famoso: 1 elevado a infinito

$\left(1 + \frac{1}{n}\right)^n$ é o rendimento de quem divide os juros em $n$ partes. A base vai para 1. O expoente, para infinito.

- “1 elevado a qualquer coisa é 1”, puxa um lado.
- “Mais que 1, multiplicado sem fim, explode”, puxa o outro.

| $n$ | $1$ | $10$ | $1000$ | $1.000.000$ |
| --- | --- | --- | --- | --- |
| resultado | $2$ | $2,594$ | $2,717$ | $2,71828$ |

Empatam em $e \approx 2,71828$.

> [!nao] “$\infty - \infty = 0$”
>
> $x^2 - x$ é $\infty - \infty$ e vai para o infinito. $(x + 5) - x$ também é, e vai para 5. Infinito não é um número que se cancela. É uma **direção**.

> [!nao] “$\frac{0}{0} = 1$, porque é igual em cima e embaixo”
>
> $\frac{0}{0}$ aqui nem é uma divisão. É um **resumo** de para onde vão o de cima e o de baixo.

## Indo mais fundo: montar a resposta que quiser

Peça um número, por exemplo 17. Eu fabrico um $\frac{0}{0}$ com esse limite: $\frac{17x}{x}$, com $x \to 0$. Pode pedir infinito: $\frac{x}{x^3}$. Pode pedir um que não exista:

$$
\lim_{x \to 0} \frac{x \operatorname{sen}\frac{1}{x}}{x} = \lim_{x \to 0} \operatorname{sen}\frac{1}{x}
$$

Em cima vai a zero. Embaixo, também. E o resultado oscila para sempre.

É esse o sentido exato da palavra: a forma $\frac{0}{0}$ **não determina** o limite, porque existe um exemplo para cada resposta imaginável. Já $\frac{1}{\infty}$ determina, porque nenhum exemplo escapa de dar 0.

## Treine

**1.** Quais são indeterminações: $\frac{\infty}{0^+}$, $0 \cdot \infty$, $\infty + 3$, $\infty^0$?

> [!resposta] Ver a resposta
>
> $0 \cdot \infty$ e $\infty^0$: nelas, cada lado puxa para um canto.
>
> Em $\frac{\infty}{0^+}$, gigante dividido por quase nada é mais gigante ainda: $\infty$. Ex.: $\frac{1.000}{0,001} = 1.000.000$.
>
> Em $\infty + 3$, o 3 não muda nada: $\infty$.

**2.** $\lim_{x \to 1} \left(\frac{1}{x - 1} - \frac{2}{x^2 - 1}\right)$

> [!resposta] Ver a resposta
>
> É $\infty - \infty$. Mesmo denominador: $x^2 - 1 = (x - 1)(x + 1)$.
>
> $$
> \frac{x + 1}{(x - 1)(x + 1)} - \frac{2}{(x - 1)(x + 1)} = \frac{x - 1}{(x - 1)(x + 1)} = \frac{1}{x + 1}
> $$
>
> Com $x \to 1$: **$\frac{1}{2}$**.

**3.** Pelo desenho do cabo de guerra, quem ganha em $\lim_{x \to 0^+} \frac{x^3}{x^2}$?

> [!resposta] Ver a resposta
>
> O de cima zera mais rápido: em $x = 0,1$, $x^3 = 0,001$ e $x^2 = 0,01$.
>
> $$
> \frac{x^3}{x^2} = x \to 0
> $$
