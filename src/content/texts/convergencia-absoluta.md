> [!definicao]
>
> Uma série converge **absolutamente** se $\sum \lvert a_n \rvert$ converge. Converge **condicionalmente** se $\sum a_n$ converge, mas $\sum \lvert a_n \rvert$ diverge.

> [!analogia] Pagar as contas
>
> Uma pessoa gasta pouco: mesmo que todos os créditos virassem dívidas, ela sobreviveria. Outra vive no limite: só não quebra porque cada dívida é coberta por um crédito que chega **na hora certa**. As duas estão no azul. Mas, se alguém mudar a **ordem** dos pagamentos, só a segunda corre perigo.

```figura
titulo: Com sinais, as duas param. Sem sinais, só uma.
plano: 0 26 -0.4 4.2
altura: 260
marcas: 5 1
passo: Com sinais: 1/n² e 1/n, alternadas. As duas convergem.
pontos verde: pi^2/12-(-1)^k/(2*k^2+2*k+1) 1 25
pontos lilas: ln(2)-(-1)^k/(2*k+1) 1 25
passo: Sem sinais: a de 1/n² ainda para. A de 1/n dispara.
pontos verde: 1.6449-1/k+1/(2*k^2)-1/(6*k^3) 1 25
pontos lilas: ln(k)+0.5772+1/(2*k) 1 25
```

## Classificar

### 1. Ponha módulo

Estude $\sum \lvert a_n \rvert$

### 2. Converge?

**Absoluta**. Acabou

### 3. Diverge?

Volte aos sinais: Leibniz

### 4. Com sinais converge?

**Condicional**. Senão, diverge

| Série | Com módulo | Resultado |
| --- | --- | --- |
| $\sum \frac{(-1)^n}{n^2}$ | converge | absoluta |
| $\sum \frac{(-1)^n}{n}$ | diverge | condicional |
| $\sum \frac{(-1)^n}{\sqrt{n}}$ | diverge | condicional |
| $\sum \frac{\operatorname{sen} n}{n^2}$ | converge | absoluta |
| $\sum (-1)^n$ | diverge | diverge |

```conta
Três linhas da tabela, com a conta
\left\lvert \frac{(-1)^n}{n^2} \right\rvert = \frac{1}{n^2} | o módulo apaga o sinal: série p com $p = 2$, converge. **Absoluta**
\left\lvert \frac{(-1)^n}{n} \right\rvert = \frac{1}{n} | harmônica: diverge. Mas, com os sinais, $\frac{1}{n}$ desce até 0: Leibniz. **Condicional**
\left\lvert \frac{\sen n}{n^2} \right\rvert \le \frac{1}{n^2} | o seno nunca passa de 1: presa embaixo de uma que converge. **Absoluta**
```

## Absoluta implica convergente

$$
\sum \lvert a_n \rvert \text{ converge} \quad\Rightarrow\quad \sum a_n \text{ converge}
$$

A razão: os sinais só podem **ajudar**. Se a soma é finita com todos remando para o mesmo lado, é finita com alguns remando contra.

```conta
A prova
0 \le a_n + \lvert a_n \rvert \le 2\lvert a_n \rvert | se $a_n$ é positivo, dá o dobro; se é negativo, dá zero
\sum \big(a_n + \lvert a_n \rvert\big) \text{ converge} | comparação: termos positivos, presos embaixo de $2\sum \lvert a_n \rvert$
a_n = \big(a_n + \lvert a_n \rvert\big) - \lvert a_n \rvert | some e tire o módulo
\sum a_n \text{ converge} | diferença de duas séries que convergem
```

Com números: $\sum \frac{1}{n^2} = 1,645$. Com sinais trocados, $1 - \frac{1}{4} + \frac{1}{9} - \ldots = 0,822$. Menor, e finita.

> [!sim] Para que serve
>
> Séries com sinais **desorganizados**, como $\sum \frac{\operatorname{sen} n}{n^2}$, não são alternadas, e Leibniz não se aplica. O módulo resolve: vira série de termos positivos, e todos os testes voltam a valer.

> [!nao] “Não é absoluta, então diverge”
>
> Não. Pode ser condicional. Módulo divergente só elimina a primeira opção.

## A ordem importa

A harmônica alternada vale $\ln 2$. Agora some os **mesmos termos** em outra ordem: um positivo, dois negativos.

$$
1 - \frac{1}{2} - \frac{1}{4} + \frac{1}{3} - \frac{1}{6} - \frac{1}{8} + \ldots = \frac{\ln 2}{2}
$$

**Metade.** Nenhum termo a mais, nenhum a menos.

```conta
Por que dá metade
\left(1 - \frac{1}{2}\right) - \frac{1}{4} + \left(\frac{1}{3} - \frac{1}{6}\right) - \frac{1}{8} + \ldots | junte cada positivo com o primeiro negativo do grupo
1 - \frac{1}{2} = \frac{1}{2} \qquad \frac{1}{3} - \frac{1}{6} = \frac{1}{6} | cada parêntese vira um termo só
= \frac{1}{2} - \frac{1}{4} + \frac{1}{6} - \frac{1}{8} + \ldots | reescreva
= \frac{1}{2}\left(1 - \frac{1}{2} + \frac{1}{3} - \frac{1}{4} + \ldots\right) | ponha $\frac{1}{2}$ em evidência: é a série original
= \frac{1}{2}\ln 2 \approx 0,347 | **metade** do valor
```

Nas absolutamente convergentes, isso nunca acontece: qualquer ordem dá o mesmo.

## Indo mais fundo: escolha o resultado que quiser

**Bernhard Riemann** provou algo mais chocante. Se a série converge **condicionalmente**, você pode reordenar os termos para que ela dê **qualquer número**: 7, $-\pi$, um milhão, ou até divergir.

O método é infantil. Quer 7? Some positivos até passar de 7. Então some negativos até voltar para baixo. Positivos de novo.

```conta
Fabricar 1,5 com a harmônica alternada
1 + \frac{1}{3} + \frac{1}{5} = 1,533 | some positivos até passar de 1,5
1,533 - \frac{1}{2} = 1,033 | um negativo: ficou abaixo
1,033 + \frac{1}{7} + \frac{1}{9} + \frac{1}{11} + \frac{1}{13} + \frac{1}{15} = 1,522 | positivos de novo, até passar
1,522 - \frac{1}{4} = 1,272 | outro negativo. Continue para sempre: os exageros encolhem
```

Nunca faltam termos: separados, os positivos somam infinito, e os negativos também. E, como os termos encolhem até zero, os exageros também encolhem. Você oscila em torno de 7 e pousa nele.

A mesma lista de números “soma” o que se desejar. É por isso que físicos e engenheiros conferem a convergência absoluta antes de reorganizar uma soma infinita. E ela dá a dimensão exata da palavra **condicional**: o valor existe sob a *condição* de ninguém mexer na fila.

## Treine

Classifique.

**1.** $\sum \frac{(-1)^n}{n^3 + 1}$

> [!resposta] Ver a resposta
>
> Com módulo: $\frac{1}{n^3 + 1} < \frac{1}{n^3}$, e $p = 3$ converge.
>
> Presa embaixo de uma convergente: **absoluta**.

**2.** $\sum \frac{(-1)^n}{2n + 1}$

> [!resposta] Ver a resposta
>
> Com módulo: $\frac{1}{2n + 1} \div \frac{1}{n} = \frac{n}{2n + 1} \to \frac{1}{2}$. Mesmo destino da harmônica: diverge.
>
> Com sinais: $\frac{1}{2n + 1}$ diminui e vai a zero, e Leibniz garante que converge.
>
> É **condicional**.

**3.** $\sum \frac{(-3)^n}{4^n}$

> [!resposta] Ver a resposta
>
> Com módulo: $\frac{3^n}{4^n} = \left(\frac{3}{4}\right)^n$, geométrica com razão menor que 1.
>
> Converge até sem os sinais: **absoluta**.
