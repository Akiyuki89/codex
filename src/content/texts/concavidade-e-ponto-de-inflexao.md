> [!definicao]
>
> A **concavidade** diz para que lado a curva entorta. Com $f'' > 0$, para **cima**, como uma tigela. Com $f'' < 0$, para **baixo**, como um boné. O ponto em que ela troca é o **ponto de inflexão**.

> [!analogia] O volante do carro
>
> Você dirige sobre a curva, visto de cima. Se o volante está virado para a **esquerda**, a curva é uma tigela. Para a **direita**, um boné. No instante em que troca um lado pelo outro, o volante passa pelo **centro**: as rodas estão retas por um momento. Esse é o ponto de inflexão.

```figura
titulo: O volante troca de lado
plano: -2.2 2.2 -3.4 3.4
altura: 280
passo: À esquerda de 0, a curva entorta para baixo: f'' negativa.
curva neutro: x^3-3*x
curva lilas: x^3-3*x -2.2 0
texto lilas: -1.1 0.9 | boné
passo: À direita, entorta para cima: f'' positiva.
curva neutro: x^3-3*x
curva verde: x^3-3*x 0 2.2
texto verde: 1.1 -0.9 | tigela
passo: A troca acontece em 0. A tangente ali atravessa a curva.
curva lilas: x^3-3*x -2.2 0
curva verde: x^3-3*x 0 2.2
segmento ambar: -1 3 1 -3
ponto ambar: 0 0
```

## Reconhecer pela tangente

- **Tigela:** a curva fica **acima** das suas tangentes.
- **Boné:** fica **abaixo**.
- **Inflexão:** a tangente **cruza** a curva no ponto.

## Achar a concavidade

**$f(x) = x^4 - 4x^3 + 10$.**

```conta
Derivar duas vezes e ler os sinais
f'(x) = 4x^3 - 12x^2 | primeira derivada
f''(x) = 12x^2 - 24x = 12x(x - 2) | segunda, já fatorada
12x(x - 2) = 0 \Rightarrow x = 0 \text{ ou } x = 2 | os lugares em que a troca é possível
f''(-1) = -12 \cdot (-3) = 36 | antes de 0: **tigela**
f''(1) = 12 \cdot (-1) = -12 | entre 0 e 2: **boné**
f''(3) = 36 \cdot 1 = 36 | depois de 2: **tigela**. Trocou nas duas vezes: duas inflexões
```

Os pontos: $f(0) = 0 - 0 + 10 = 10$ e $f(2) = 16 - 32 + 10 = -6$. Inflexões em $(0, 10)$ e $(2, -6)$.

> [!nao] “f'' = 0, então é inflexão”
>
> $x^4$ tem $f''(0) = 0$, e é uma tigela dos dois lados. Não troca, não é inflexão. **Confira o sinal** em volta.

## Subir e descer não é concavidade

São duas perguntas independentes. As quatro combinações existem:

| | $f'' > 0$ | $f'' < 0$ |
| --- | --- | --- |
| $f' > 0$ | sobe, acelerando | sobe, freando |
| $f' < 0$ | desce, freando | desce, acelerando |

$f'$ diz **para onde**. $f''$ diz **como a coisa evolui**.

## O que significa na prática

O ponto de inflexão é onde a **mudança** é mais rápida ou mais lenta. Em um gráfico de vendas em forma de S:

```figura
titulo: O S de tudo o que cresce até um limite
plano: 0 12 -0.4 6
altura: 250
marcas: 0 0
passo: No começo, cada mês vende mais que o anterior: tigela.
curva verde: 5/(1+exp(-(x-6))) 0 6
passo: Na inflexão, a venda por mês é a maior de todas.
curva verde: 5/(1+exp(-(x-6))) 0 6
ponto ambar: 6 2.5 | inflexão @ 4.2 2.9
passo: Depois ainda cresce, mas cada vez menos: boné. O mercado satura.
curva verde: 5/(1+exp(-(x-6))) 0 6
curva lilas: 5/(1+exp(-(x-6))) 6 12
ponto ambar: 6 2.5 | inflexão @ 4.2 2.9
```

Na inflexão, **nada parece errado**: as vendas batem recorde. Mas a segunda derivada já trocou de sinal. Quem só olha o total percebe tarde demais.

## O nome confunde

> [!atencao] Cada área usa uma palavra
>
> Em livros de Cálculo no Brasil: “côncava para **cima**” e “côncava para **baixo**”. Em economia e computação, a de cima se chama **convexa**, e a de baixo, só **côncava**. Na dúvida, diga tigela ou boné, ou o sinal de $f''$.

## Indo mais fundo: por que a corda fica por cima

Em uma tigela, ligue dois pontos por um segmento: ele fica **acima** da curva. Em símbolos, para os pontos $a$ e $b$, no meio do caminho:

$$
f\left(\frac{a + b}{2}\right) \le \frac{f(a) + f(b)}{2}
$$

“A função da média é menor que a média da função.” É a **desigualdade de Jensen**, e explica coisas que parecem paradoxo.

Você faz um trajeto de 60 km. Em uma viagem, a 40 km/h. Em outra, a 60 km/h. A velocidade média é 50, e a 50 daria 1,2 hora. Mas as duas viagens somam $1,5 + 1 = 2,5$ horas, média de **1,25**. Mais que 1,2. O motivo: tempo é $\frac{60}{v} = 60v^{-1}$, e a segunda derivada é $\frac{120}{v^3}$, positiva. É uma **tigela**. A variação da velocidade sempre custa tempo. Andar constante é mais rápido do que alternar em torno da mesma média.

## Treine

**1.** Ache a inflexão de $f(x) = x^3 - 6x^2 + 5$.

> [!resposta] Ver a resposta
>
> $f' = 3x^2 - 12x$ e $f'' = 6x - 12$, zero em $x = 2$.
>
> $f''(1) = -6$ e $f''(3) = 6$: trocou. $f(2) = 8 - 24 + 5 = -11$.
>
> Inflexão em **$(2, -11)$**.

**2.** $f(x) = e^x$ tem inflexão?

> [!resposta] Ver a resposta
>
> Não. $f' = e^x$ e $f'' = e^x$, sempre positiva: nunca troca de sinal. É **tigela** em toda parte.

**3.** “O desemprego ainda sobe, mas cada vez menos.” Quais os sinais de $f'$ e $f''$?

> [!resposta] Ver a resposta
>
> “Ainda sobe”: $f' > 0$. “Cada vez menos”: a subida está perdendo força, $f'' < 0$.
>
> É o arco **boné** subindo.
