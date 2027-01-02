> [!definicao]
>
> A equação $M\, dx + N\, dy = 0$ é **exata** se $M$ e $N$ são as [derivadas parciais](/conceitos/derivadas-parciais) de uma mesma função $F$. Então, a solução é:

$$
F(x, y) = C
$$

> [!analogia] Andar sem subir nem descer
>
> Você anda por um morro e a regra é: “nunca mude de altura”. A cada passo, o que sobe por ir para o leste é compensado pelo que desce por ir para o norte: $F_x\, dx + F_y\, dy = 0$. O caminho que você faz é uma **curva de nível**. A equação exata é essa regra, sem contar qual é o morro. Resolver é descobrir o morro.

```figura
titulo: As soluções são curvas de nível
plano: -3 3 -2.4 2.4
altura: igual
nivel neutro: x^2*y+x+y^3 -6 -3 -1 1 3 6
controle: c -5 5 2 0.5
leitura: x²y + x + y³ = {c}
nivel verde: x^2*y+x+y^3 c
```

## O teste

$$
\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}
$$

É o mesmo teste dos [campos conservativos](/conceitos/campos-conservativos), pelo mesmo motivo.

```conta
Por que a solução é $F = C$, e de onde vem o teste
F(x,\, y(x)) = C | suponha que a solução é uma curva de nível
F_x + F_y\, y' = 0 | derive em $x$, com a regra da cadeia
F_x\, dx + F_y\, dy = 0 | multiplique por $dx$: é a forma da equação
M = F_x \qquad N = F_y | compare com $M\,dx + N\,dy = 0$
M_y = F_{xy} = F_{yx} = N_x | a ordem das derivadas não importa: eis o teste
```

## O roteiro

**$(2xy + 1)\, dx + (x^2 + 3y^2)\, dy = 0$.**

### 1. Teste

$M_y = 2x$ e $N_x = 2x$. Exata

### 2. Integre M em x

$F = x^2 y + x + g(y)$

### 3. Derive em y e compare com N

$x^2 + g'(y) = x^2 + 3y^2$

### 4. Ache g

$g = y^3$

### 5. Responda

$x^2 y + x + y^3 = C$

```conta
Montar o morro, peça por peça
M_y = 2x \qquad N_x = 2x | o teste: derive $2xy + 1$ em $y$ e $x^2 + 3y^2$ em $x$
F = \int (2xy + 1)\, dx = x^2y + x + \ambar{g(y)} | em $x$; o que “some” pode depender de $y$
F_y = x^2 + 0 + \ambar{g'(y)} | derive em $y$
x^2 + \ambar{g'(y)} = x^2 + 3y^2 | tem de ser igual a $N$
\ambar{g'(y)} = 3y^2 \Rightarrow \ambar{g(y)} = y^3 | o $x^2$ cancela; integre em $y$
x^2y + x + y^3 = C | a curva de nível
```

```conta
A prova real
2xy + x^2y' + 1 + 3y^2y' = 0 | derive a resposta em $x$; o $y$ é função de $x$
(2xy + 1) + (x^2 + 3y^2)y' = 0 | junte os termos com $y'$
(2xy + 1)\, dx + (x^2 + 3y^2)\, dy = 0 | multiplique por $dx$: voltou a equação do começo
```

Se o enunciado dá um ponto, ele escolhe o $C$. Passando por $(1, 2)$: $C = 2 + 1 + 8 = 11$.

> [!nao] Responder só F
>
> A solução é a **equação** $F = C$, e não a função $F$.

> [!nao] Esquecer o sinal ao arrumar
>
> $y' = \frac{x}{y}$ vira $x\, dx - y\, dy = 0$, com $N = -y$. Passe tudo para o mesmo lado antes de testar.

## Quando não é exata: consertar

Às vezes, multiplicar por uma função resolve. **$y\, dx + 2x\, dy = 0$:** $M_y = 1$, $N_x = 2$. Não é exata. Multiplique por $y$:

$$
y^2\, dx + 2xy\, dy = 0
$$

```conta
Agora passa no teste
M_y = 2y \qquad N_x = 2y | derive $y^2$ em $y$ e $2xy$ em $x$
F = \int y^2\, dx = xy^2 + g(y) | integre $M$ em $x$
F_y = 2xy + g'(y) = 2xy \Rightarrow g' = 0 | compare com $N$: não falta nada
xy^2 = C | a solução
y^2 + 2xy\,y' = 0 \Rightarrow y + 2x\,y' = 0 | prova: derive e divida por $y$; voltou a original
```

| Se depende só de | Fator |
| --- | --- |
| $x$: $\;\frac{M_y - N_x}{N}$ | $e^{\int \cdots dx}$ |
| $y$: $\;\frac{N_x - M_y}{M}$ | $e^{\int \cdots dy}$ |

```conta
De onde vem o fator que só depende de $x$
(\mu M)_y = (\mu N)_x | depois de multiplicar por $\mu(x)$, o teste tem de passar
\mu M_y = \mu' N + \mu N_x | $\mu$ não tem $y$: sai da derivada; à direita, regra do produto
\mu' N = \mu(M_y - N_x) | passe $\mu N_x$ para o outro lado
\frac{\mu'}{\mu} = \frac{M_y - N_x}{N} | separe: à esquerda só há $x$, então à direita também tem de ser assim
\mu = e^{\int \frac{M_y - N_x}{N}\, dx} | integre e aplique a exponencial
```

O outro sai do mesmo jeito, trocando os papéis. No exemplo de cima: $\frac{N_x - M_y}{M} = \frac{2 - 1}{y} = \frac{1}{y}$, só de $y$. Fator: $e^{\int \frac{1}{y} dy} = e^{\ln y} = y$. É o que usamos.

Se nenhum dos dois casos ocorre, tente outro método.

## Parentesco

| Tipo | Vista como exata |
| --- | --- |
| [separável](/conceitos/equacoes-separaveis) | $M$ só de $x$, $N$ só de $y$: sempre exata |
| [linear](/conceitos/equacoes-lineares-de-primeira-ordem) | vira exata com o fator integrante |

> [!atencao] Vale a pena isolar y?
>
> Quase nunca. $x^2 y + x + y^3 = C$ é uma resposta completa. O gráfico são as curvas de nível.

## Indo mais fundo: o conserto que descobriu a entropia

No século XIX, a engenharia das máquinas a vapor esbarrou em um problema. O calor $\delta Q$ que um gás recebe **não é exato**: depende do caminho. Aquecer e depois expandir gasta uma quantidade; expandir e depois aquecer, outra. Então não existe “a quantidade de calor dentro” de um gás, por mais que a frase pareça natural.

Mas há um **fator integrante**. Multiplique por $\frac{1}{T}$, o inverso da temperatura absoluta, e a expressão $\frac{\delta Q}{T}$ vira exata, em processos reversíveis. E, quando algo é exato, existe uma função por trás. Em 1865, Rudolf Clausius deu nome a ela: **entropia**. A grandeza que explica por que o café esfria, por que não há moto-perpétuo e por que o tempo parece ter uma direção foi encontrada como quem conserta uma equação que não passava no teste.

## Treine

**1.** $(3x^2 + y)\, dx + (x + 2y)\, dy = 0$ é exata? Resolva.

> [!resposta] Ver a resposta
>
> $M_y = 1$ e $N_x = 1$: **sim**.
>
> $F = \int (3x^2 + y)\, dx = x^3 + xy + g(y)$.
>
> $F_y = x + g'(y) = x + 2y$, então $g' = 2y$ e $g = y^2$.
>
> **$x^3 + xy + y^2 = C$**.

**2.** $y\, dx - x\, dy = 0$ é exata?

> [!resposta] Ver a resposta
>
> $M = y$ dá $M_y = 1$. $N = -x$ dá $N_x = -1$.
>
> $1 \ne -1$: **não**.

**3.** Multiplique a anterior por $\frac{1}{y^2}$ e resolva.

> [!resposta] Ver a resposta
>
> Fica $\frac{1}{y}\, dx - \frac{x}{y^2}\, dy = 0$.
>
> $M_y = -\frac{1}{y^2}$ e $N_x = -\frac{1}{y^2}$: agora é exata.
>
> $F = \int \frac{1}{y}\, dx = \frac{x}{y} + g(y)$, e $F_y = -\frac{x}{y^2} + g' = N$, então $g' = 0$.
>
> **$\frac{x}{y} = C$**: retas pela origem.
