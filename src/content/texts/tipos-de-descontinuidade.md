> [!definicao]
>
> Uma **descontinuidade** é um ponto em que a função quebra. Os **limites laterais** dizem de que tipo é a quebra, e só um dos tipos tem conserto.

> [!analogia] O asfalto
>
> Um **buraco** pequeno se tapa com um pouco de piche. Um **degrau** entre duas pistas não: seria preciso levantar metade da estrada. Um **penhasco** sem fundo, menos ainda. E um trecho que **treme** o tempo todo nem se sabe onde está.

```figura
titulo: Os quatro tipos
plano: -3 3 -3 3
altura: 280
passo: Removível: só falta um ponto. Os dois lados concordam.
curva verde: 0.4*x+1
aberto ambar: 1 1.4
passo: Salto: cada lado chega em uma altura.
curva verde: 0.4*x-1 -3 1
curva lilas: 0.4*x+1 1 3
aberto verde: 1 -0.6
ponto lilas: 1 1.4
passo: Infinita: a função dispara ao lado de uma parede.
curva erro: 0.7/(x-1) -3 0.8
curva erro: 0.7/(x-1) 1.2 3
tracejado neutro: 1 -3 1 3
passo: Oscilante: treme cada vez mais e não se decide.
curva ambar: 2*sen(1/(x-1)) -3 0.96
curva ambar: 2*sen(1/(x-1)) 1.04 3
```

## Como descobrir o tipo

Calcule os dois laterais e compare:

| Laterais | Tipo | Tem conserto? |
| --- | --- | --- |
| iguais, mas diferentes de $f(a)$ | removível | **sim** |
| números diferentes | salto | não |
| algum é $\pm\infty$ | infinita | não |
| algum não existe, sem ser infinito | oscilante | não |

## Removível

$f(x) = \frac{x^2 - 4}{x - 2}$ em $x = 2$. Os dois lados vão para 4, e a função não existe ali. **Conserto:** defina $f(2) = 4$. Pronto, ficou contínua.

O sinal típico é um fator que se **corta**.

## Salto

$f(x) = \frac{\lvert x \rvert}{x}$ em $x = 0$. Esquerda $-1$, direita $1$. O **tamanho** do salto é $1 - (-1) = 2$. Nenhum valor em $x = 0$ agrada aos dois lados.

Aparece em preços por faixa, tarifas, arredondamentos, chaves que ligam e desligam.

## Infinita

$f(x) = \frac{1}{x - 1}$ em $x = 1$. O sinal típico é um fator que **sobra** no denominador depois de cortar tudo.

## Oscilante

$f(x) = \operatorname{sen}\frac{1}{x}$ em $x = 0$. Os valores vão de $-1$ a $1$ infinitas vezes, em qualquer vizinhança do zero.

## Classificar uma função inteira

**$f(x) = \frac{x^2 - x}{x^3 - x}$.** Fatore: $\frac{x(x - 1)}{x(x - 1)(x + 1)}$. Embaixo zera em $0$, $1$ e $-1$.

- $x = 0$: cortou. Limite $\frac{1}{0 + 1} = 1$. **Removível.**
- $x = 1$: cortou. Limite $\frac{1}{2}$. **Removível.**
- $x = -1$: sobrou. **Infinita.**

> [!nao] “Se a função não existe no ponto, é infinita”
>
> Não existir no ponto só diz que há uma quebra. Os **vizinhos** dizem qual é. Buraco e parede têm, os dois, um ponto faltando.

## Indo mais fundo: uma função quebrada em todos os pontos

Defina $D(x) = 1$ se $x$ é uma fração, e $D(x) = 0$ se não é. Entre dois números quaisquer há sempre frações e não frações. Então, por mais perto que se chegue de um ponto, há valores 0 e valores 1. Ela não tem limite em **lugar nenhum**: é descontínua em todos os pontos.

É a **função de Dirichlet**, de 1829. Ela mostrou que “função” era uma ideia muito mais larga do que “curva que se desenha”, e obrigou os matemáticos a definir tudo com mais cuidado.

## Treine

**1.** Classifique a quebra de $\frac{x - 3}{x^2 - 9}$ em $x = 3$ e em $x = -3$.

> [!resposta] Ver a resposta
>
> $\frac{1}{x + 3}$ depois do corte. Em 3, removível (limite $\frac{1}{6}$). Em $-3$, infinita.

**2.** Um estacionamento cobra 10 reais até 1 hora e 16 reais até 2 horas. Que quebra há em 1 hora?

> [!resposta] Ver a resposta
>
> Um **salto** de 6 reais.

**3.** Dá para consertar $\frac{\operatorname{sen} x}{x}$ em 0?

> [!resposta] Ver a resposta
>
> Sim, é removível. Defina o valor **1**.
