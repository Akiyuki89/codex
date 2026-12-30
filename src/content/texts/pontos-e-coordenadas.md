> [!definicao]
>
> Um **ponto** do plano é um par de números em ordem, $(x, y)$. O $x$, ou **abscissa**, diz quanto andar **de lado**. O $y$, ou **ordenada**, diz quanto **subir ou descer**.

> [!analogia] A cadeira do cinema
>
> O ingresso diz “poltrona 5, fila 2”. Se você trocar e sentar na poltrona 2 da fila 5, vai brigar com alguém. São os mesmos números, em **ordem diferente**, e o lugar é outro. Com coordenadas é igual: $(5, 2)$ e $(2, 5)$ são duas cadeiras.

```figura
titulo: Ande de lado, depois suba
plano: -5 5 -4 4
altura: igual
controle: a -4 4 3 1
controle: b -3 3 2 1
leitura: o ponto é ({a}, {b})
seta verde: 0 0 a 0
seta lilas: a 0 a b
ponto ambar: a b
texto neutro: 4.4 3.5 | I
texto neutro: -4.4 3.5 | II
texto neutro: -4.4 -3.5 | III
texto neutro: 4.4 -3.5 | IV
```

Mexa nos dois controles. A seta verde é o $x$, a lilás é o $y$, e o ponto fica no fim do caminho.

## Os quatro quadrantes

Os dois eixos cortam a folha em quatro pedaços, contados no sentido **contrário** ao do relógio:

| Quadrante | $x$ | $y$ | Exemplo |
| --- | --- | --- | --- |
| I | $+$ | $+$ | $(3, 2)$ |
| II | $-$ | $+$ | $(-3, 2)$ |
| III | $-$ | $-$ | $(-3, -2)$ |
| IV | $+$ | $-$ | $(3, -2)$ |

Quem está **em cima de um eixo** não pertence a nenhum quadrante. No eixo $x$, o $y$ é zero: $(4, 0)$. No eixo $y$, o $x$ é zero: $(0, 4)$.

> [!nao] O zero confunde
>
> $(0, 4)$ está no eixo **vertical**, e não no horizontal. O zero diz “não ande de lado”. Sobrou só subir.

## Refletir um ponto

Refletir é olhar no espelho. O ponto vai para o outro lado, na mesma distância.

```figura
titulo: O ponto (3, 2) e os seus reflexos
plano: -5 5 -4 4
altura: igual
ponto ambar: 3 2 | (3, 2)
passo: Espelho no eixo x: troca o sinal de y.
tracejado neutro: 3 2 3 -2
ponto verde: 3 -2 | (3, −2) @ 3 -2.7
passo: Espelho no eixo y: troca o sinal de x.
tracejado neutro: 3 2 -3 2
ponto lilas: -3 2 | (−3, 2)
passo: Pela origem: troca os dois. É meia-volta.
tracejado neutro: 3 2 -3 -2
ponto erro: -3 -2 | (−3, −2) @ -3 -2.7
passo: Na diagonal y = x: os números trocam de lugar.
tracejado neutro: -3.8 -3.8 3.8 3.8
tracejado neutro: 3 2 2 3
ponto verde: 2 3 | (2, 3)
```

| Espelho | $(x, y)$ vira |
| --- | --- |
| eixo $x$ | $(x, -y)$ |
| eixo $y$ | $(-x, y)$ |
| origem | $(-x, -y)$ |
| reta $y = x$ | $(y, x)$ |

> [!sim] Quem fica parado?
>
> O nome do eixo é a coordenada que **não muda**. Espelho no eixo $x$: o $x$ fica, o $y$ troca de sinal.

## Mover um ponto

Para empurrar um ponto, **some**. Mover $(3, 2)$ quatro casas para a esquerda e uma para cima dá

$$
(3 - 4,\; 2 + 1) = (-1, 3)
$$

Isso é tudo o que um jogo faz quando você aperta a seta do teclado: soma um número pequeno em uma das coordenadas.

> [!atencao] Na tela, o y cresce para baixo
>
> Em quase toda tela de computador, a origem fica no canto de **cima**, à esquerda, e $y$ aumenta **descendo**. As contas são iguais, mas o desenho sai de cabeça para baixo se você esquecer.

## Achar um ponto com uma pista

**O ponto $(k - 2,\; 5)$ está no eixo $y$. Quanto vale $k$?**

### 1. O que o eixo y exige

$x = 0$

### 2. Escreva

$k - 2 = 0$

### 3. Resolva

$k = 2$

O desenho deu a pista, e a pista virou uma equação. Esse movimento se repete o módulo inteiro.

## Treine

**1.** Em que quadrante está $(-4, 7)$?

> [!resposta] Ver a resposta
>
> No **segundo**: $x$ negativo, $y$ positivo.

**2.** Qual é o reflexo de $(5, -1)$ no eixo $x$?

> [!resposta] Ver a resposta
>
> $(5, 1)$. O $x$ fica.

**3.** O ponto $(6,\; 2m + 8)$ está no eixo $x$. Quanto vale $m$?

> [!resposta] Ver a resposta
>
> No eixo $x$, $y = 0$. Então $2m + 8 = 0$ e $m = -4$.
