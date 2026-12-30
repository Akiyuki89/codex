> [!definicao]
>
> Os dois gráficos contam a mesma história em línguas diferentes. A **inclinação** da função em $x$ é a **altura** da derivada em $x$.

> [!analogia] A trilha e o caderno do guia
>
> Um guia sobe e desce a serra. Em cada ponto, anota no caderno um número: **quão íngreme** está. Subindo forte, $+3$. No topo, $0$. Descendo, $-2$. O gráfico das anotações é a derivada. Ele não diz a que altura você está. Diz como está o **chão embaixo do pé**.

```figura
titulo: A função em cima, a derivada embaixo
plano: -0.4 6.4 -7 6
altura: 330
marcas: 0 0
curva verde: 3.2+1.8*sen(x)
curva lilas: -4+1.8*cos(x)
segmento neutro: 0 -4 6.4 -4
texto verde: 5.6 4.4 | função
texto lilas: 3.6 -6.6 | derivada
passo: No topo, a função está plana. A derivada vale zero.
ponto ambar: pi/2 5
ponto ambar: pi/2 -4
tracejado ambar: pi/2 5 pi/2 -4
passo: Na descida mais forte, a derivada chega ao ponto mais baixo.
ponto ambar: pi 3.2
ponto ambar: pi -5.8
tracejado ambar: pi 3.2 pi -5.8
passo: No vale, plana de novo. Zero outra vez.
ponto ambar: 3*pi/2 1.4
ponto ambar: 3*pi/2 -4
tracejado ambar: 3*pi/2 1.4 3*pi/2 -4
```

## O dicionário

| Na função | Na derivada |
| --- | --- |
| sobe | acima do eixo |
| desce | abaixo do eixo |
| topo ou vale | cruza o zero |
| trecho reto | altura constante |
| ponto mais íngreme | topo ou vale |
| quina | salto |

## Desenhar em quatro passos

### 1. Ache os planos

Topos e vales: marque **zero** na derivada, nos mesmos $x$.

### 2. Ponha os sinais

Entre os zeros, veja se a função sobe (acima) ou desce (abaixo).

### 3. Ache os mais íngremes

Ali a derivada tem um topo ou um vale.

### 4. Ligue

Com uma linha suave, se a função for lisa.

## Dois exemplos

```figura
titulo: Função em verde, derivada em lilás
plano: -3 3 -4 4.5
altura: 280
passo: A parábola x²/2: desce, para, sobe. A derivada é a reta x.
curva verde: x^2/2
curva lilas: x
passo: O módulo: inclinação −1 e depois 1. A derivada é um degrau.
curva verde: abs(x)
curva lilas: -1 -3 0
curva lilas: 1 0 3
aberto lilas: 0 -1
aberto lilas: 0 1
```

## Ao contrário: ler a função pela derivada

Se você recebe o gráfico de $f'$, traduza cada altura em inclinação:

- $f'$ acima do eixo: $f$ sobe.
- $f'$ cruza de **cima para baixo**: $f$ subia e passa a descer. É um **topo**.
- $f'$ cruza de **baixo para cima**: é um **vale**.

> [!nao] O topo da derivada não é o topo da função
>
> No topo de $f'$, a função está subindo **mais depressa** do que nunca. O topo de $f$ está onde $f'$ vale **zero**.

> [!atencao] A altura inicial se perde
>
> $x^2$ e $x^2 + 10$ têm a mesma derivada. Pelo gráfico de $f'$ dá para desenhar a **forma** de $f$, mas não a que altura ela está. Esse é o “mais C” das [antiderivadas](/conceitos/antiderivadas).

## Cada derivada desce um degrau

A derivada de um polinômio tem um grau a menos:

| Função | Derivada |
| --- | --- |
| cúbica, em S | parábola |
| parábola | reta inclinada |
| reta inclinada | reta deitada |
| reta deitada | zero |

E o seno vira cosseno, a mesma onda, um quarto de volta adiantada.

## Indo mais fundo: ler uma epidemia

Imagine o gráfico do **total** de casos de uma doença. Ele só sobe, porque casos não somem do total. A derivada são os **casos novos por dia**.

```figura
titulo: Total de casos e casos por dia
plano: 0 12 -0.6 6
altura: 240
marcas: 0 0
curva verde: 5/(1+exp(-(x-6)))
curva ambar: 5*exp(-(x-6))/(1+exp(-(x-6)))^2*2.4
tracejado neutro: 6 0 6 5.6
texto verde: 10 5.5 | total
texto ambar: 8.8 2.2 | por dia
```

O “pico” do noticiário é o topo da curva **âmbar**. Na verde, esse dia não é um topo. É o ponto **mais íngreme**, e metade dos casos ainda está por vir. Quem olha só o total acha que nada melhorou. Quem olha a derivada vê a virada **antes**.

## Treine

**1.** Uma função sobe até $x = 2$, desce até $x = 5$ e sobe depois. Descreva $f'$.

> [!resposta] Ver a resposta
>
> Positiva até 2, zero em 2, negativa entre 2 e 5, zero em 5, positiva depois.

**2.** O gráfico de $f'$ é a reta horizontal $y = -3$. Como é $f$?

> [!resposta] Ver a resposta
>
> Uma reta que desce 3 a cada 1.

**3.** $f'$ cruza o eixo em $x = 1$, de cima para baixo. O que há em $f$?

> [!resposta] Ver a resposta
>
> Um topo, isto é, um máximo.
