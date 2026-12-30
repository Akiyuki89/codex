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

É o mesmo teste dos [campos conservativos](/conceitos/campos-conservativos), pelo mesmo motivo: $F_{xy} = F_{yx}$.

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

Agora, $2y = 2y$. Exata, com $F = xy^2$. Solução: $xy^2 = C$.

| Se depende só de | Fator |
| --- | --- |
| $x$: $\;\frac{M_y - N_x}{N}$ | $e^{\int \cdots dx}$ |
| $y$: $\;\frac{N_x - M_y}{M}$ | $e^{\int \cdots dy}$ |

No exemplo: $\frac{2 - 1}{y} = \frac{1}{y}$, só de $y$. Fator: $e^{\ln y} = y$. Confere.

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
> $1 = 1$, sim. $x^3 + xy + y^2 = C$.

**2.** $y\, dx - x\, dy = 0$ é exata?

> [!resposta] Ver a resposta
>
> $1 \ne -1$: não.

**3.** Multiplique a anterior por $\frac{1}{y^2}$ e resolva.

> [!resposta] Ver a resposta
>
> $\frac{x}{y} = C$.
