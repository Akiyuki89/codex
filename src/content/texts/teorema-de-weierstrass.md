> [!definicao]
>
> Se $f$ é **contínua** em um intervalo **fechado** $[a, b]$, então ela **tem** um valor máximo e um valor mínimo nesse intervalo.

> [!analogia] A caminhada na serra
>
> Você caminha por uma trilha, do quilômetro 0 ao 10, com as duas pontas incluídas. Em algum lugar esteve no ponto **mais alto** do passeio, e, em outro, no **mais baixo**. Parece óbvio. E é, desde que a trilha não tenha buracos sem fundo e que você ande por ela **toda**, até as pontas.

```figura
titulo: O ponto mais alto pode estar no meio ou na ponta
plano: -0.5 6 -0.5 5.5
altura: 270
passo: Máximo no meio e mínimo na ponta esquerda.
curva verde: 4.5-0.4*(x-3.5)^2 1 5
ponto ambar: 3.5 4.5 | máximo @ 3.5 5.1
ponto lilas: 1 2 | mínimo @ 1 1.4
passo: Aqui os dois estão nas pontas.
curva verde: 0.7*x+0.6 1 5
ponto ambar: 5 4.1 | máximo @ 4.9 4.8
ponto lilas: 1 1.3 | mínimo @ 1.1 0.6
passo: Aqui há dois empatados no topo. O valor máximo é um só.
curva verde: 2.8+1.5*cos(pi*(x-1)) 1 5
ponto ambar: 3 4.3
ponto ambar: 1 4.3
ponto ambar: 5 4.3 | máximo @ 3 5
ponto lilas: 2 1.3
ponto lilas: 4 1.3 | mínimo @ 3 0.6
```

## As duas exigências

São duas condições. Se faltar **uma**, a garantia acaba:

```figura
titulo: O que dá errado quando falta uma condição
plano: -0.5 5 -0.5 5
altura: 270
passo: Sem a ponta: a função sobe em direção ao 4 e nunca o alcança.
curva erro: x 0.5 4
ponto verde: 0.5 0.5
aberto erro: 4 4 | não alcança @ 2.6 4.2
passo: Com explosão no meio: sobe sem parar. Não há máximo.
curva erro: 0.4/(x-2.5)^2 0.5 2.2
curva erro: 0.4/(x-2.5)^2 2.8 4.5
tracejado neutro: 2.5 0 2.5 5
passo: Com o topo arrancado: o ponto que seria o máximo caiu.
curva erro: 4-0.6*(x-2.5)^2 0.5 4.5
aberto erro: 2.5 4
ponto erro: 2.5 1
```

- **Intervalo fechado:** as pontas fazem parte. Em $f(x) = x$ com $0 < x < 4$, os valores chegam tão perto de 4 quanto se queira, e nenhum é o **maior**. Dê um candidato, $3,99$, e eu respondo $3,995$.
- **Contínua:** sem buracos nem paredes.

> [!nao] “Se falta uma condição, não há máximo”
>
> Pode haver. O teorema só deixa de **garantir**. $4 - x^2$ em $-1 < x < 1$ tem máximo em 0, mesmo com o intervalo aberto.

## Para que serve

Ele não diz onde está o máximo. Diz que **existe**, e isso muda o jogo. Quando você procurar a caixa de maior volume ou o preço de maior lucro, a busca não será em vão. E o método fica curto:

1. Weierstrass garante que o máximo existe.
2. As [derivadas](/conceitos/maximos-e-minimos) dão uma lista pequena de **candidatos**.
3. As duas **pontas** entram na lista.
4. Compare os valores. O maior da lista **é** o máximo.

**Exemplo.** $f(x) = x^2 - 4x$ em $[0, 5]$. O vértice está em $x = 2$. Candidatos:

| $x$ | $0$ | $2$ | $5$ |
| --- | --- | --- | --- |
| $f(x)$ | $0$ | $-4$ | $5$ |

Mínimo $-4$, no vértice. Máximo $5$, na **ponta**.

> [!atencao] Valor e lugar
>
> O **máximo** é a altura: 5. O **ponto de máximo** é onde ela ocorre: $x = 5$. O enunciado costuma pedir um dos dois.

## Indo mais fundo: juntando com o valor intermediário

Weierstrass diz que há um menor valor $m$ e um maior $M$. O [valor intermediário](/conceitos/teorema-do-valor-intermediario) diz que a função passa por tudo entre eles. Juntos:

$$
f \text{ contínua em } [a, b] \quad\Rightarrow\quad \text{a imagem é exatamente } [m, M]
$$

A sombra de um intervalo fechado, por uma função contínua, é **outro intervalo fechado**. Não se rasga, não perde as pontas, não foge para o infinito. Quase todos os teoremas grandes do Cálculo, do [valor médio](/conceitos/teorema-do-valor-medio) ao [fundamental](/conceitos/teorema-fundamental-do-calculo), usam esse fato em algum passo da prova.

## Treine

**1.** $f(x) = \frac{1}{x}$ tem máximo em $[1, 4]$? E em $]0, 4]$?

> [!resposta] Ver a resposta
>
> Em $[1, 4]$, sim: contínua e fechado; o máximo é 1. Em $]0, 4]$, não: perto do zero ela explode.

**2.** Ache o máximo e o mínimo de $f(x) = 2x + 1$ em $[-1, 3]$.

> [!resposta] Ver a resposta
>
> Reta que sobe: mínimo $-1$ em $x = -1$, máximo $7$ em $x = 3$.

**3.** A temperatura de hoje, da 0 h às 24 h, teve um valor máximo? Por quê?

> [!resposta] Ver a resposta
>
> Teve. Ela varia sem pular, e o dia inclui as duas pontas.
