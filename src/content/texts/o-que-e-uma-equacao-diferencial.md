> [!definicao]
>
> Uma **equação diferencial** relaciona uma função com as próprias **derivadas**. Resolver é descobrir a função:

$$
y' = 2x \qquad\qquad y' = y \qquad\qquad y'' + 4y = 0
$$

> [!analogia] O detetive e as pegadas
>
> Você não viu a pessoa passar, mas conhece a **regra** dos passos dela: “ande sempre para onde a grama está mais baixa”. Com a regra e um **ponto de partida**, dá para reconstruir o caminho inteiro. A equação diferencial é a regra. O ponto de partida é a condição inicial. O caminho é a solução.

```figura
titulo: Uma regra, muitas soluções. O ponto escolhe uma
plano: -2.4 2.4 -3 4
altura: 300
controle: c -2 2 0.5 0.25
leitura: y = x² + ({c}), que passa por (0; {c})
direcoes neutro: 2*x 0.4
curva neutro: x^2-2
curva neutro: x^2-1
curva neutro: x^2
curva neutro: x^2+1
curva verde: x^2+c
ponto ambar: 0 c
```

## Equação comum e equação diferencial

| | Comum | Diferencial |
| --- | --- | --- |
| exemplo | $x^2 = 9$ | $y' = y$ |
| incógnita | número | **função** |
| resposta | $3$ e $-3$ | $y = Ce^x$ |

## Conferir uma solução

Conferir é muito mais fácil do que resolver. **$y = e^{-2x}$ é solução de $y' + 2y = 0$?**

### 1. Derive

$y' = -2e^{-2x}$

### 2. Substitua

$-2e^{-2x} + 2e^{-2x}$

### 3. Compare

$0 = 0$. É solução

```conta
A prova real, aberta
y = e^{\verde{-2x}} | a função que se quer testar
y' = e^{\verde{-2x}} \cdot (\verde{-2}) = -2e^{-2x} | cadeia: a exponencial se repete, vezes a derivada do expoente
y' + 2y = \underbrace{-2e^{-2x}}_{y'} + \underbrace{2e^{-2x}}_{2y} | ponha $y'$ e $y$ no lado esquerdo da equação
= 0 | os dois são opostos e se cancelam: igual ao lado direito
```

```conta
E um candidato que **não** serve: $y = x^2$
y' = 2x | derive
y' + 2y = 2x + 2x^2 | ponha na mesma equação
x = 1: \; 2 + 2 = 4 \ne 0 | um ponto em que falha já derruba
```

Nunca entregue uma resposta sem fazer isso. É de graça.

## De onde vem a constante

Toda equação de primeira ordem deixa **uma** constante. De segunda ordem, **duas**. Cada integral traz a sua:

```conta
Uma integral, uma constante
y' = 2x | a inclinação em cada ponto
\int y'\, dx = \int 2x\, dx | integre os dois lados: à esquerda, a derivada se desfaz
y = x^2 + C | qualquer $C$ serve, porque a derivada dele é zero
```

```conta
Duas integrais, duas constantes
y'' = 6x | agora se conhece a derivada da derivada
y' = 3x^2 + C_1 | primeira integral
y = x^3 + C_1 x + C_2 | segunda integral: a constante $C_1$ vira $C_1x$, e nasce outra
y'' = (3x^2 + C_1)' = 6x | prova real: derive duas vezes
```

- **Solução geral:** com as constantes. É a família inteira.
- **Solução particular:** com números no lugar delas.

## O ponto de partida

Equação mais condição inicial é um **problema de valor inicial**, ou PVI.

```conta
Resolver $y' = 2x$, com $y(1) = 5$
y = x^2 + C | a solução geral, integrando
5 = 1^2 + C | use a condição: quando $x = 1$, $y$ vale 5
C = 4 | passe o 1 para o outro lado
y = x^2 + 4 | a solução particular
y' = 2x \quad \text{e} \quad y(1) = 1 + 4 = 5 | prova real: a equação **e** a partida
```

> [!atencao] Quantas condições?
>
> Uma para cada ordem. Para saber onde a bola cai, você precisa de **onde** ela saiu e com que **velocidade**: duas informações, porque a lei do movimento é de segunda ordem.

## Classificar

| Palavra | Pergunta | Exemplo |
| --- | --- | --- |
| ordem | qual a maior derivada? | $y'' + y = 0$: 2 |
| linear | $y$ e derivadas só somadas? | $y' + xy = 1$ |
| não linear | tem $y^2$ ou $yy'$? | $y' = y^2$ |
| autônoma | sem $x$ sozinho? | $y' = 3y$ |
| parcial | várias variáveis? | $u_t = u_{xx}$ |

Classificar é escolher a ferramenta: cada tipo tem o seu método, nos próximos tópicos.

> [!nao] Confundir ordem com expoente
>
> $(y')^3 + y = 0$ é de **primeira** ordem: a maior derivada é a primeira. O cubo só a torna não linear.

> [!nao] Pôr + C no fim
>
> A constante nasce **na hora de integrar**, e não no final. Em $y' = y$, a resposta é $Ce^x$, e não $e^x + C$. Confira: derivando $e^x + C$, falta o $C$.

## Por que o mundo fala essa língua

Quase nenhuma lei diz **quanto vale** uma coisa. Diz **como ela muda**:

| Fenômeno | Regra |
| --- | --- |
| café esfriando | $T' = -k(T - A)$ |
| população | $P' = kP$ |
| queda | $y'' = -g$ |
| mola | $x'' = -\frac{k}{m}x$ |

## Indo mais fundo: o segredo que Newton escreveu em código

Em 1676, Newton quis registrar a sua maior descoberta sem contá-la ao rival Leibniz. Mandou então uma carta com letras embaralhadas: *6accdae13eff7i3l9n4o4qrr4s8t12ux*. Seis letras “a”, dois “c”, um “d”, e assim por diante. Desembaralhada, em latim, a frase diz, em linhas gerais: “dada uma equação com quantidades que variam, achar as taxas de variação, e **vice-versa**”.

Em bom português: **vale a pena resolver equações diferenciais**. Newton percebera que as leis da natureza ficam simples quando escritas com derivadas. A órbita da Lua é complicada. A **regra** da órbita cabe em uma linha. Desde então, prever o tempo, projetar pontes, simular epidemias e lançar foguetes começa igual: escreva como a coisa muda e resolva.

## Treine

**1.** Qual é a ordem de $y''' + (y')^5 = x$?

> [!resposta] Ver a resposta
>
> A maior derivada é $y'''$, a terceira. O expoente 5 não conta: ele está em cima de $y'$.
>
> Ordem **3**.

**2.** $y = 3e^{5x}$ resolve $y' = 5y$?

> [!resposta] Ver a resposta
>
> Lado esquerdo: $y' = 3 \cdot 5e^{5x} = 15e^{5x}$.
>
> Lado direito: $5y = 5 \cdot 3e^{5x} = 15e^{5x}$.
>
> Iguais: **sim**.

**3.** Resolva $y' = \cos x$, $y(0) = 2$.

> [!resposta] Ver a resposta
>
> Integre: $y = \operatorname{sen} x + C$.
>
> Em $x = 0$: $\operatorname{sen} 0 + C = 2$, então $C = 2$.
>
> **$y = \operatorname{sen} x + 2$**. Confira: $y' = \cos x$ e $y(0) = 2$.
