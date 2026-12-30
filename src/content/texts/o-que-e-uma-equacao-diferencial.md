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

Nunca entregue uma resposta sem fazer isso. É de graça.

## De onde vem a constante

$y' = 2x$ é só uma integral: $y = x^2 + C$. Toda equação de primeira ordem deixa **uma** constante. De segunda ordem, **duas**.

- **Solução geral:** com as constantes. É a família inteira.
- **Solução particular:** com números no lugar delas.

## O ponto de partida

Equação mais condição inicial é um **problema de valor inicial**, ou PVI.

**$y' = 2x$, $y(1) = 5$.** Geral: $y = x^2 + C$. Em $x = 1$: $1 + C = 5$, logo $C = 4$. Resposta: $y = x^2 + 4$.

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
> 3.

**2.** $y = 3e^{5x}$ resolve $y' = 5y$?

> [!resposta] Ver a resposta
>
> Sim: $y' = 15e^{5x} = 5 \cdot 3e^{5x}$.

**3.** Resolva $y' = \cos x$, $y(0) = 2$.

> [!resposta] Ver a resposta
>
> $y = \operatorname{sen} x + 2$.
