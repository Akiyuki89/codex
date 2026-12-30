> [!definicao]
>
> A **correção de Bessel** troca $n$ por $n - 1$ na [variância](/conceitos/variancia) amostral, porque

$$
E\left[\sum(x_i - \bar{x})^2\right] = (n-1)\,\sigma^2
$$

> [!analogia] O ladrão e a testemunha
>
> Você quer medir a que distância as casas ficam do **centro da cidade**, mas não sabe onde é. Então usa como centro o meio das casas **que você visitou**. É claro que elas ficam perto dele: ele foi escolhido por elas! O centro verdadeiro está em outro lugar, e as distâncias até ele são maiores.

```figura
titulo: A média da amostra é sempre o centro mais favorável
plano: -0.6 10.6 -0.9 9.4
altura: 260
eixos: x
marcas: 1 0
controle: m 2 8 6 0.5
leitura: dados 2, 4 e 6: soma dos quadrados até {m} é {(2-m)^2+(4-m)^2+(6-m)^2}. Até a média (4) é 8
curva verde: ((2-x)^2+(4-x)^2+(6-x)^2)/8 0 10.6
ponto lilas: 2 0
ponto lilas: 4 0
ponto lilas: 6 0
ponto ambar: m ((2-m)^2+(4-m)^2+(6-m)^2)/8
tracejado ambar: m 0 m ((2-m)^2+(4-m)^2+(6-m)^2)/8
```

A curva é a soma dos quadrados (dividida por 8, para caber). O ponto mais baixo é a média **da amostra**. Se a verdadeira média estiver em qualquer outro lugar, a soma certa é maior.

## Ver acontecer

**Uma população de três valores: 0, 3, 6.** Média 3, variância $\frac{9 + 0 + 9}{3} = 6$. Todas as amostras de 2, com reposição:

| Amostra | Soma | ÷ 2 | ÷ 1 |
| --- | --- | --- | --- |
| 3 pares iguais | 0 | 0 | 0 |
| 0 e 3 (2 vezes) | 4,5 | 2,25 | 4,5 |
| 3 e 6 (2 vezes) | 4,5 | 2,25 | 4,5 |
| 0 e 6 (2 vezes) | 18 | 9 | 18 |

### 1. Média dividindo por n

$\frac{2(2{,}25 + 2{,}25 + 9)}{9} = 3$: metade do certo

### 2. Média dividindo por n − 1

$\frac{2(4{,}5 + 4{,}5 + 18)}{9} = 6$ ✓

## A prova

$$
\sum(x_i - \bar{x})^2 = \sum(x_i - \mu)^2 - n(\bar{x} - \mu)^2
$$

Tire a média dos dois lados. O primeiro termo dá $n\sigma^2$. O segundo, $n \cdot \frac{\sigma^2}{n} = \sigma^2$ (é a variância da média). Sobra $(n - 1)\sigma^2$.

O que falta é exatamente **uma** variância: o preço de não conhecer o $\mu$.

## Pelos graus de liberdade

Os $n$ desvios somam zero. Sabendo $n - 1$ deles, o último está decidido. Há só $n - 1$ informações independentes sobre o espalhamento, e então a média se faz por $n - 1$. Em uma [reta de regressão](/conceitos/residuos-da-regressao), que estima duas coisas, divide-se por $n - 2$.

> [!nao] Com um dado só
>
> $n = 1$ dá $\frac{0}{0}$. Faz sentido: com uma medida, não se sabe **nada** sobre o espalhamento. A divisão por $n$ diria “zero”, o que é mentira.

> [!atencao] Quando usar n
>
> Se você tem a **população inteira** (as notas de todos os alunos da turma, e só interessa essa turma), divida por $n$. As planilhas têm duas funções diferentes para isso.

> [!sim] Precisa brigar por isso?
>
> Com $n = 100$, a diferença na variância é de 1%. Com $n = 5$, é de 25%. Se a sua conclusão muda por causa do $n - 1$, o problema é ter poucos dados.

## Treine

**1.** Soma dos quadrados dos desvios 40, com 9 dados. Variância amostral?

> [!resposta] Ver a resposta
>
> $\frac{40}{8} = 5$.

**2.** Se o verdadeiro $\mu$ for **conhecido** e usado no lugar de $\bar{x}$, divide-se por quanto?

> [!resposta] Ver a resposta
>
> Por $n$: nada foi estimado.

**3.** A variância com $n$ deu 9, com 10 dados. Com $n - 1$?

> [!resposta] Ver a resposta
>
> $9 \cdot \frac{10}{9} = 10$.
