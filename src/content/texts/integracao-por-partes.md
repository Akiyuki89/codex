> [!definicao]
>
> A **integração por partes** troca a integral de um produto por outra, em que um fator foi **derivado** e o outro, **integrado**:

$$
\int \verde{u}\, \lilas{dv} = \verde{u}\,\lilas{v} - \int \lilas{v}\, \verde{du}
$$

> [!analogia] Trocar de tarefa com um colega
>
> Você tem uma caixa pesada para carregar e um relatório. Um colega troca: ele leva a caixa, e você faz duas coisas menores. O trabalho não **sumiu**, mudou de forma. Partes é uma troca. Ela só vale a pena se o que você recebe em troca for **mais fácil** do que o que entregou.

```figura
titulo: O retângulo grande menos um pedaço
plano: -0.6 7.4 -0.8 5.6
altura: 280
marcas: 0 0
curva neutro: 0.6*x+0.05*x^2 0 6.6
passo: O retângulo inteiro tem área u·v.
retangulo neutro: 0 0 6 5.4 | u · v
passo: Embaixo da curva está ∫ v du.
retangulo neutro: 0 0 6 5.4
area lilas: 0.6*x+0.05*x^2 0 6
texto lilas: 4.2 1.2 | ∫ v du
passo: O que sobra em cima é ∫ u dv.
retangulo neutro: 0 0 6 5.4
area lilas: 0.6*x+0.05*x^2 0 6
entre verde: 5.4 0.6*x+0.05*x^2 0 6
texto lilas: 4.2 1.2 | ∫ v du
texto verde: 1.7 3.8 | ∫ u dv
```

## De onde vem a fórmula

Ela é a [regra do produto](/conceitos/regra-do-produto) lida de trás para a frente.

```conta
A regra do produto, ao contrário
(uv)' = u'v + uv' | a derivada de um produto, que já conhecemos
\int (uv)'\, dx = \int u'v\, dx + \int uv'\, dx | integre os dois lados, pedaço por pedaço
uv = \int u'v\, dx + \int uv'\, dx | integrar desfaz a derivada: $\int (uv)'\, dx$ volta a ser $uv$
\int uv'\, dx = uv - \int u'v\, dx | passe $\int u'v\, dx$ para o outro lado, com o sinal trocado
\int u\, dv = uv - \int v\, du | escreva $dv$ no lugar de $v'\,dx$ e $du$ no lugar de $u'\,dx$
```

Não há nada novo na fórmula. Ela só arruma a regra do produto para deixar sozinha a integral que queremos.

## O roteiro

**$\int x e^x\, dx$.**

### 1. Escolha

$u = x$ e $dv = e^x\, dx$

### 2. Derive u, integre dv

$du = dx$ e $v = e^x$

### 3. Monte

$x e^x - \int e^x\, dx$

### 4. Termine

$x e^x - e^x + C$

Agora **confira**, derivando de volta. Tem de aparecer $x e^x$:

```conta
A prova real
\left(x e^x - e^x + C\right)' | derive cada pedaço do resultado
= (x e^x)' - (e^x)' + 0 | a derivada da constante $C$ é zero
= (1 \cdot e^x + x \cdot e^x) - e^x | regra do produto em $x e^x$; a derivada de $e^x$ é $e^x$
= x e^x | o $e^x$ do começo cancela com o $-e^x$ do fim
```

Essa conferência vale para **qualquer** integral. Leva um minuto e mostra se houve erro de sinal.

A integral que sobrou é mais fácil que a original: a troca valeu.

## Quem é o u? LIATE

Dos dois fatores, chame de $u$ o que aparece **primeiro** nesta lista:

| Letra | Tipo | Exemplo |
| --- | --- | --- |
| **L** | logaritmo | $\ln x$ |
| **I** | inversa trigonométrica | $\arctg x$ |
| **A** | algébrica | $x$, $x^2$ |
| **T** | trigonométrica | $\operatorname{sen} x$ |
| **E** | exponencial | $e^x$ |

A lógica: os de cima ficam **mais simples** ao derivar. Os de baixo são fáceis de integrar.

> [!nao] Escolher ao contrário
>
> Com $u = e^x$ e $dv = x\, dx$, viria $\int \frac{x^2}{2}e^x\, dx$. **Pior** que o começo. Se piorou, volte e troque.

## Logaritmo sozinho

**$\int \ln x\, dx$.** Onde está o produto? Ele está escondido: $\ln x \cdot 1$.

```conta
A integral de $\ln x$
u = \ln x \qquad dv = 1\, dx | o logaritmo é o primeiro da lista LIATE
du = \frac{1}{x}\, dx \qquad v = x | derive $u$ e integre $dv$
\int \ln x\, dx = x\ln x - \int x \cdot \frac{1}{x}\, dx | monte $uv - \int v\, du$
= x\ln x - \int 1\, dx | $x$ vezes $\frac{1}{x}$ dá 1: a parte difícil sumiu
= x\ln x - x + C | a integral de 1 é $x$
```

Com números: a área embaixo de $\ln x$ entre 1 e $e$ é $(e \cdot 1 - e) - (1 \cdot 0 - 1) = 0 + 1 = 1$.

O mesmo truque resolve $\int \arctg x\, dx$ e $\int \arcsen x\, dx$.

## Repetir

**$\int x^2 e^x\, dx$.** Cada volta baixa o expoente em 1:

```conta
Partes, duas vezes
u = x^2,\; dv = e^x dx \Rightarrow du = 2x\, dx,\; v = e^x | primeira volta: derive $x^2$, integre $e^x$
\int x^2 e^x\, dx = x^2 e^x - \int e^x \cdot 2x\, dx | monte $uv - \int v\, du$
= x^2 e^x - 2\int x e^x\, dx | o 2 sai da integral; o expoente caiu de 2 para 1
\int x e^x\, dx = x e^x - e^x | segunda volta: é a conta que fizemos no roteiro
= x^2 e^x - 2(x e^x - e^x) + C | ponha o resultado no lugar, **com parênteses**
= x^2 e^x - 2x e^x + 2e^x + C | o $-2$ multiplica os dois: menos com menos dá mais
```

Para polinômios, organize em **tabela**. À esquerda, derive até zerar. À direita, integre. Multiplique na diagonal, alternando os sinais:

| Sinal | Derive | Integre |
| --- | --- | --- |
| $+$ | $x^2$ | $\operatorname{sen} x$ |
| $-$ | $2x$ | $-\cos x$ |
| $+$ | $2$ | $-\operatorname{sen} x$ |
| | $0$ | $\cos x$ |

Cada linha multiplica pelo **integrado da linha de baixo**:

$$
\int x^2\operatorname{sen} x\, dx = -x^2\cos x + 2x\operatorname{sen} x + 2\cos x + C
$$

## Quando ela volta para você

**$I = \int e^x \cos x\, dx$.** Nenhum dos dois fatores some ao derivar. Siga mesmo assim:

```conta
Primeira volta
u = \cos x \qquad dv = e^x\, dx | na lista LIATE, trigonométrica vem antes de exponencial
du = -\operatorname{sen} x\, dx \qquad v = e^x | a derivada do cosseno é **menos** seno
I = e^x\cos x - \int e^x(-\operatorname{sen} x)\, dx | monte $uv - \int v\, du$
I = e^x\cos x + \int e^x\operatorname{sen} x\, dx | menos com menos dá mais
```

```conta
Segunda volta, na integral que sobrou
u = \operatorname{sen} x \qquad dv = e^x\, dx | o mesmo papel de antes: a exponencial é integrada
\int e^x\operatorname{sen} x\, dx = e^x\operatorname{sen} x - \int e^x\cos x\, dx | a derivada do seno é o cosseno
I = e^x\cos x + e^x\operatorname{sen} x - \erro{I} | a integral que sobrou é a **original**: escreva $I$
2I = e^x(\cos x + \operatorname{sen} x) | some $I$ dos dois lados e ponha $e^x$ em evidência
I = \frac{e^x(\cos x + \operatorname{sen} x)}{2} + C | divida por 2
```

Não calculamos a integral: montamos uma **equação** em que ela é a incógnita, e resolvemos.

> [!atencao] Mantenha a escolha
>
> Na segunda volta, a exponencial precisa ter o **mesmo papel** da primeira. Se trocar, tudo se cancela e sobra $I = I$.

## Com limites

$$
\int_a^b u\, dv = \big[u v\big]_a^b - \int_a^b v\, du
$$

```conta
Calcular $\int_0^{\pi} x\operatorname{sen} x\, dx$
u = x,\; dv = \operatorname{sen} x\, dx \Rightarrow du = dx,\; v = -\cos x | o $x$ é algébrico: fica com o $u$
= \big[-x\cos x\big]_0^{\pi} + \int_0^{\pi} \cos x\, dx | menos $\int v\, du$, com $v$ negativo, vira mais
\big[-x\cos x\big]_0^{\pi} = -\pi\cos\pi - (-0\cos 0) | ponta de cima menos ponta de baixo
= -\pi \cdot (-1) - 0 = \pi | $\cos\pi$ vale $-1$
\int_0^{\pi} \cos x\, dx = \operatorname{sen}\pi - \operatorname{sen} 0 = 0 | o seno é zero nas duas pontas
\int_0^{\pi} x\operatorname{sen} x\, dx = \pi + 0 = \pi | junte as duas partes
```

## Indo mais fundo: o fatorial escondido em uma integral

Aplique partes em $I_n = \int_0^{\infty} x^n e^{-x}\, dx$:

```conta
Uma integral que chama a anterior
u = x^n,\; dv = e^{-x} dx \Rightarrow du = n x^{n-1} dx,\; v = -e^{-x} | derive a potência, integre a exponencial
I_n = \big[-x^n e^{-x}\big]_0^{\infty} + n\int_0^{\infty} x^{n-1} e^{-x}\, dx | monte a fórmula; o $n$ sai da integral
\big[-x^n e^{-x}\big]_0^{\infty} = 0 - 0 | em 0, $x^n$ é 0; no infinito, $e^{-x}$ cai mais rápido do que $x^n$ sobe
I_n = n \cdot I_{n-1} | a integral que sobrou é a mesma, com um a menos
I_0 = \int_0^{\infty} e^{-x}\, dx = 1 | o começo da fila
I_4 = 4 \cdot 3 \cdot 2 \cdot 1 \cdot I_0 = 24 | desça de um em um até chegar em $I_0$
```

São os **fatoriais**:

$$
n! = \int_0^{\infty} x^n e^{-x}\, dx
$$

E a fórmula da direita aceita $n$ quebrado. Quanto é “meio fatorial”? $\left(\frac{1}{2}\right)! = \frac{\sqrt{\pi}}{2} \approx 0,886$. Uma conta que era de contar filas passa a ter resposta para números que não contam nada, com um $\pi$ que ninguém chamou. É a **função gama**, de Euler, e a estatística a usa todos os dias.

## Treine

**1.** $\int x\cos x\, dx$

> [!resposta] Ver a resposta
>
> $u = x$ e $dv = \cos x\, dx$, então $du = dx$ e $v = \operatorname{sen} x$.
>
> $$
> x\operatorname{sen} x - \int \operatorname{sen} x\, dx
> $$
>
> A integral do seno é $-\cos x$, e menos com menos dá mais: **$x\operatorname{sen} x + \cos x + C$**.

**2.** $\int x\ln x\, dx$

> [!resposta] Ver a resposta
>
> $u = \ln x$ e $dv = x\, dx$, então $du = \frac{1}{x}dx$ e $v = \frac{x^2}{2}$.
>
> $$
> \frac{x^2}{2}\ln x - \int \frac{x^2}{2}\cdot\frac{1}{x}\, dx
> $$
>
> Um $x$ cancela, e sobra $\int \frac{x}{2}\, dx = \frac{x^2}{4}$.
>
> Resultado: **$\frac{x^2}{2}\ln x - \frac{x^2}{4} + C$**.

**3.** $\int_0^1 x e^{2x}\, dx$

> [!resposta] Ver a resposta
>
> $u = x$ e $dv = e^{2x}dx$, então $du = dx$ e $v = \frac{e^{2x}}{2}$.
>
> $$
> \left[\frac{x e^{2x}}{2}\right]_0^1 - \int_0^1 \frac{e^{2x}}{2}\, dx = \left[\frac{x e^{2x}}{2} - \frac{e^{2x}}{4}\right]_0^1
> $$
>
> Em 1: $\frac{e^2}{2} - \frac{e^2}{4} = \frac{e^2}{4}$. Em 0: $0 - \frac{1}{4}$.
>
> Cima menos baixo: **$\frac{e^2 + 1}{4}$**, perto de 2,1.
