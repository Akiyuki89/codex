> [!definicao]
>
> Em um intervalo, se $f'(x) > 0$, a função **cresce**; se $f'(x) < 0$, ela **decresce**. O **sinal** da derivada conta o caminho todo.

> [!analogia] A placa na estrada
>
> Na serra, placas avisam: “aclive”, “declive”. Quem tem a lista de placas, com o quilômetro de cada uma, sabe o perfil da estrada **sem ter passado por ela**. O sinal da derivada é a placa de cada trecho. E uma placa só muda onde a estrada fica plana.

```figura
titulo: O sinal da derivada em cada trecho
plano: -3 5 -28 12
altura: 290
marcas: 1 10
curva neutro: x^3-3*x^2-9*x+5
passo: Antes de −1, f' é positiva: sobe.
curva verde: x^3-3*x^2-9*x+5 -3 -1
ponto ambar: -1 10
texto verde: -2 -14 | f' > 0
passo: Entre −1 e 3, negativa: desce.
curva erro: x^3-3*x^2-9*x+5 -1 3
ponto ambar: -1 10
ponto ambar: 3 -22
texto erro: 0.1 -14 | f' < 0
passo: Depois de 3, positiva de novo.
curva verde: x^3-3*x^2-9*x+5 3 5
ponto ambar: 3 -22
texto verde: 4.3 -25 | f' > 0
```

## Por que o sinal decide

```conta
De uma derivada positiva a uma subida
x_1 < x_2 | dois pontos quaisquer do intervalo
f(x_2) - f(x_1) = f'(c)(x_2 - x_1) | teorema do valor médio, com $c$ entre os dois
f'(c) > 0 \qquad x_2 - x_1 > 0 | a derivada é positiva no intervalo todo
f(x_2) - f(x_1) > 0 | positivo vezes positivo: o da direita é mais alto
```

## O método

**$f(x) = x^3 - 3x^2 - 9x + 5$.**

```conta
Derivar, cortar, testar
f'(x) = 3x^2 - 6x - 9 = 3(x - 3)(x + 1) | derive e fatore: o sinal fica visível
x = -1 \text{ e } x = 3 | os zeros cortam a reta em três pedaços
f'(-2) = 3 \cdot (-5) \cdot (-1) = 15 | antes de $-1$: dois negativos, dá positivo. **Sobe**
f'(0) = 3 \cdot (-3) \cdot 1 = -9 | entre $-1$ e 3: um negativo só. **Desce**
f'(4) = 3 \cdot 1 \cdot 5 = 15 | depois de 3: tudo positivo. **Sobe**
```

| Intervalo | Teste | Sinal de $f'$ | $f$ |
| --- | --- | --- | --- |
| antes de $-1$ | $f'(-2) = 15$ | $+$ | sobe |
| de $-1$ a $3$ | $f'(0) = -9$ | $-$ | desce |
| depois de $3$ | $f'(4) = 15$ | $+$ | sobe |

> [!sim] Por que um teste basta
>
> Para passar de positiva a negativa, a derivada precisa cruzar o **zero** ou quebrar. Dentro de um pedaço, nada disso acontece. O sinal de um ponto é o de todos.

## O teste da primeira derivada

Nos pontos críticos, olhe o que muda:

| Sinal de $f'$ | No ponto há |
| --- | --- |
| $+$ para $-$ | **topo**: subia, passou a descer |
| $-$ para $+$ | **vale**: descia, passou a subir |
| não muda | nenhum dos dois: só uma pausa |

No exemplo: topo em $x = -1$, com valor $10$. Vale em $x = 3$, com valor $-22$.

## Um com denominador

**$f(x) = x + \frac{4}{x}$.**

```conta
A derivada e os cortes
f(x) = x + 4x^{-1} | a fração vira potência
f'(x) = 1 - 4x^{-2} = 1 - \frac{4}{x^2} | desce o $-1$
= \frac{x^2 - 4}{x^2} | uma fração só: o de baixo é positivo, o sinal é o de cima
x^2 - 4 = 0 \Rightarrow x = -2 \text{ ou } x = 2 | dois cortes; o terceiro é **0**, onde a função não existe
f'(1) = 1 - 4 = -3 \qquad f'(4) = 1 - \frac{4}{16} = 0,75 | dois testes; à esquerda do 0, os sinais se repetem
```

| Intervalo | Sinal | $f$ |
| --- | --- | --- |
| antes de $-2$ | $+$ | sobe |
| $-2$ a $0$ | $-$ | desce |
| $0$ a $2$ | $-$ | desce |
| depois de $2$ | $+$ | sobe |

```figura
titulo: x + 4/x: topo à esquerda, vale à direita
plano: -6 6 -10 10
altura: 280
curva verde: x+4/x -6 -0.3
curva verde: x+4/x 0.3 6
tracejado lilas: 0 -10 0 10
ponto ambar: -2 -4 | topo −4 @ -2.6 -2.4
ponto ambar: 2 4 | vale 4 @ 2.6 2.4
```

> [!atencao] O topo pode ser mais baixo que o vale
>
> Aqui o topo vale $-4$, e o vale, $4$. São extremos **locais**: comparam o ponto só com os vizinhos.

> [!nao] Juntar intervalos com “ou”
>
> Não diga “decresce em $[-2, 0) \cup (0, 2]$” como se fosse um trecho só. $f(-1) = -5$ e $f(1) = 5$: de um para o outro, **subiu**. Diga “decresce em cada um dos dois intervalos”.

> [!nao] Olhar o sinal de f em vez de f'
>
> Uma função pode ser **negativa** e estar **subindo**, como quem sobe a escada do porão.

## Provar desigualdades

**Mostre que $e^x \ge x + 1$ sempre.**

```conta
Passar tudo para um lado e achar o mínimo
g(x) = e^x - x - 1 | quero mostrar que isto nunca é negativo
g'(x) = e^x - 1 = 0 \Rightarrow x = 0 | o único ponto crítico
g'(-1) = 0,37 - 1 < 0 \qquad g'(1) = 2,72 - 1 > 0 | desce até 0 e sobe depois: é um vale
g(0) = 1 - 0 - 1 = 0 | o menor valor de todos
g(x) \ge 0 \Rightarrow e^x \ge x + 1 | se o menor é zero, nenhum é negativo
```

A receita serve para muitas desigualdades: passe tudo para um lado e ache o **mínimo**.

## Indo mais fundo: cresce e tem derivada zero

$f(x) = x^3$ é crescente em **toda** a reta, e $f'(0) = 0$. Não há contradição. Se $a < b$, então $a^3 < b^3$, sempre. A derivada zero em um ponto isolado é uma pausa instantânea, que não chega a interromper a subida.

Então a frase “derivada positiva implica crescente” vale, mas a volta, “crescente implica derivada positiva”, não. O certo é: crescente implica derivada $\ge 0$. Esse “ou igual” separa quem entendeu de quem decorou.

## Treine

**1.** Onde $f(x) = x^2 - 6x$ cresce?

> [!resposta] Ver a resposta
>
> $f' = 2x - 6$. Positiva quando $2x > 6$, isto é, **$x > 3$**.
>
> Teste: $f'(4) = 2$, sobe. $f'(0) = -6$, desce.

**2.** Onde $f(x) = x e^{-x}$ cresce? O que há em $x = 1$?

> [!resposta] Ver a resposta
>
> Produto com cadeia: $f' = 1 \cdot e^{-x} + x \cdot (-e^{-x}) = e^{-x}(1 - x)$.
>
> $e^{-x}$ é sempre positivo: o sinal é o de $1 - x$. **Cresce até 1** e decresce depois.
>
> Em $x = 1$ há um topo, de valor $1 \cdot e^{-1} = \frac{1}{e} \approx 0,37$.

**3.** $f'(x) = (x - 1)^2(x - 4)$. Classifique os pontos críticos.

> [!resposta] Ver a resposta
>
> Críticos: 1 e 4. Teste: $f'(0) = 1 \cdot (-4) < 0$; $f'(2) = 1 \cdot (-2) < 0$; $f'(5) = 16 \cdot 1 > 0$.
>
> Em **1**, de $-$ para $-$: nenhum dos dois. Em **4**, de $-$ para $+$: **vale**.
