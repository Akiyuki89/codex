> [!definicao]
>
> Uma função é **derivável** em um ponto quando o limite que define a derivada **existe** ali. Isso falha em três situações: onde há uma **quina**, onde há uma **quebra** e onde a curva fica **em pé**.

> [!analogia] O skate de novo
>
> A prancha se apoia na curva e mostra a inclinação. Em uma **quina**, como no alto de um telhado, ela balança: encosta de um lado ou do outro, sem posição certa. Em um **degrau**, cai. Em uma **parede**, fica na vertical, e “sobe quanto por metro” deixa de fazer sentido.

```figura
titulo: Os três jeitos de não ter derivada
plano: -3 3 -1 4
altura: 260
passo: Quina: à esquerda desce com −1, à direita sobe com 1.
curva verde: abs(x)
ponto ambar: 0 0
passo: Quebra: a função pula. Nem contínua ela é.
curva verde: 1+0.3*x -3 0
curva verde: 2.5+0.3*x 0 3
aberto ambar: 0 1
ponto ambar: 0 2.5
passo: Em pé: a curva sobe na vertical. Inclinação infinita.
curva verde: 1.5+raiz3(x)
tracejado lilas: 0 -1 0 4
ponto ambar: 0 1.5
```

## Quina

**$f(x) = \lvert x \rvert$ em 0.** Calcule a inclinação de cada lado:

```conta
A definição, um lado de cada vez
\frac{f(0 + h) - f(0)}{h} = \frac{\lvert h \rvert - 0}{h} = \frac{\lvert h \rvert}{h} | a taxa de 0 até $h$
h < 0: \; \frac{-h}{h} = -1 | à esquerda, o módulo troca o sinal
h > 0: \; \frac{h}{h} = 1 | à direita, não muda nada
-1 \neq 1 | sem acordo: **não há derivada** em 0
```

Em todos os outros pontos, há.

## Em pé

**$f(x) = \sqrt[3]{x}$ em 0.**

```conta
A definição em 0
\frac{\sqrt[3]{h} - 0}{h} = \frac{h^{\frac{1}{3}}}{h^1} | a taxa; raiz cúbica é expoente $\frac{1}{3}$
= h^{\frac{1}{3} - 1} = h^{-\frac{2}{3}} = \frac{1}{\sqrt[3]{h^2}} | divisão de potências: subtraia os expoentes
h = 0,001: \; \frac{1}{\sqrt[3]{0,000001}} = \frac{1}{0,01} = 100 | um teste
h \to 0 \Rightarrow +\infty | $h^2$ é positivo dos dois lados: explode para cima
```

Explode. A tangente existe como desenho, a reta $x = 0$, mas não tem inclinação.

## A relação com a continuidade

$$
\text{derivável} \;\Rightarrow\; \text{contínua}
$$

Se há prancha apoiada, não há degrau. A **volta** não vale: $\lvert x \rvert$ é contínua em 0 e não é derivável.

| | Sem quebra | Sem quina |
| --- | --- | --- |
| contínua | sim | talvez não |
| derivável | sim | sim |

> [!sim] Contínua é não rasgar. Derivável é não rasgar **nem amassar**
>
> A curva derivável é **lisa**.

**Por que derivável implica contínua:** escreva a diferença como uma multiplicação.

$$
f(a + h) - f(a) = \underbrace{\frac{f(a + h) - f(a)}{h}}_{\to\, f'(a)} \cdot \underbrace{h}_{\to\, 0} \;\to\; 0
$$

Os valores vizinhos vão para $f(a)$, e isso é ser contínua.

## Emendar funções sem deixar quina

**Que $a$ e $b$ deixam $f$ derivável em 1?**

$$
f(x) = \begin{cases} x^2 & \text{se } x \le 1 \\ ax + b & \text{se } x > 1 \end{cases}
$$

```conta
Casar altura e inclinação em $x = 1$
1^2 = a \cdot 1 + b \Rightarrow a + b = 1 | mesma altura: sem isso, há um salto
(x^2)' = 2x \Rightarrow 2 \cdot 1 = 2 | inclinação à esquerda, em 1
(ax + b)' = a | inclinação à direita: é uma reta
a = 2 | mesma inclinação: sem isso, há uma quina
2 + b = 1 \Rightarrow b = -1 | volte na primeira: a reta é $2x - 1$
```

```figura
titulo: Mude a inclinação e veja a quina aparecer
plano: -1.5 3.5 -2 7
altura: 280
controle: a -1 5 0 0.5
leitura: esquerda: 2   direita: {a}
curva verde: x^2 -1.5 1
curva lilas: a*(x-1)+1 1 3.5
ponto ambar: 1 1
```

> [!atencao] Confira a altura primeiro
>
> Se os valores não emendam, a função nem é contínua. Comparar as inclinações nesse caso não quer dizer nada.

> [!nao] “A derivada dos dois lados é igual, então é derivável”
>
> Com $f(x) = x$ para $x < 0$ e $f(x) = x + 5$ para $x \ge 0$, as inclinações são iguais, 1 e 1. Mas há um salto. Não é derivável em 0.

## Onde isso importa

- **Estradas e trilhos:** uma emenda com quina daria um tranco. Os trechos são ligados casando altura, inclinação e até curvatura.
- **Letras e desenhos no computador:** o ponto em que duas curvas se juntam é marcado como “suave” ou “de canto”.
- **Inteligência artificial:** uma função muito usada em redes neurais, a ReLU, é zero para negativos e $x$ para positivos. Tem uma quina em 0. Na prática, escolhe-se um valor para a derivada ali, e o treino segue.

## Indo mais fundo: contínua e sem derivada em lugar nenhum

Em 1872, **Weierstrass** apresentou uma função contínua em todos os pontos e derivável em **nenhum**. Ela é uma soma de ondas, cada uma menor e muito mais rápida que a anterior:

```figura
titulo: Some ondas cada vez mais rápidas
plano: 0 2 -2.2 2.2
altura: 250
marcas: 0 0
controle: n 0 6 0 1
leitura: ondas somadas: {n+1}
curva verde: soma(0.55^k*cos(4^k*pi*x),0,n)
```

Por mais zoom que se dê, ela **nunca** fica reta: há sempre mais quinas dentro das quinas. Muitos matemáticos da época a acharam um monstro. Hoje, curvas parecidas descrevem litorais, montanhas, o movimento de grãos na água e o preço de ações.

## Treine

**1.** Onde $f(x) = \lvert x - 4 \rvert$ não é derivável?

> [!resposta] Ver a resposta
>
> Em **$x = 4$**. Para $x < 4$ ela é $-(x - 4)$, inclinação $-1$. Para $x > 4$ é $x - 4$, inclinação $1$. Há uma quina.

**2.** Se $f$ é derivável em 7, pode ter um salto em 7?

> [!resposta] Ver a resposta
>
> Não. Derivável implica contínua.

**3.** $f(x) = x^2$ se $x < 2$, e $f(x) = 4x - 4$ se $x \ge 2$. É derivável em 2?

> [!resposta] Ver a resposta
>
> Alturas: $2^2 = 4$ e $4 \cdot 2 - 4 = 4$. Emenda.
>
> Inclinações: $2x = 4$ à esquerda e $4$ à direita. Sem quina.
>
> **É derivável**, e $f'(2) = 4$.
