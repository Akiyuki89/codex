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

## Por que o reflexo troca só o sinal

O espelho obedece a duas regras: o ponto fica à **mesma distância** dele, do **outro lado**, em linha reta. Siga a conta para o espelho no eixo $x$:

```conta
O reflexo de $(x, y)$ no eixo $x$
(x, 0) | o pé do ponto no espelho: desça reto até o eixo, sem andar de lado
y - 0 = y | do pé até o ponto, a subida é $y$
0 - y = -y | do outro lado, ande a mesma medida ao contrário
(x, -y) | o $x$ ficou, e o $y$ trocou de sinal
```

E a diagonal $y = x$, por que troca os números de lugar? Confira com $(3, 2)$ e $(2, 3)$:

```conta
Por que $(2, 3)$ é o reflexo de $(3, 2)$ em $y = x$
\left(\frac{3+2}{2},\; \frac{2+3}{2}\right) = (2,5;\; 2,5) | o meio entre os dois: $x$ igual a $y$, então está **no espelho**
(2 - 3,\; 3 - 2) = (-1, 1) | a seta de um ponto ao outro: 1 para a esquerda, 1 para cima
\frac{1}{-1} = -1 | inclinação da seta: subida dividida pelo passo de lado
-1 \cdot 1 = -1 | o espelho tem inclinação 1; produto $-1$ quer dizer que fazem **ângulo reto**
```

O meio está no espelho e a seta o cruza de frente. É exatamente o que um reflexo faz.

Juntando dois espelhos, sai o da origem: $(3, 2)$ vira $(3, -2)$ no eixo $x$ e, no eixo $y$, vira $(-3, -2)$. Trocaram os dois sinais.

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

Confira: com $k = 2$, o ponto é $(2 - 2,\; 5) = (0, 5)$. O $x$ é zero, então está no eixo $y$.

Uma pista pode pedir mais de uma coordenada. **O ponto $(a + 1,\; 7)$ é o reflexo de $(4,\; b)$ no eixo $x$. Ache $a$ e $b$.**

```conta
Duas pistas, duas equações
(4, b) \to (4, -b) | reflexo no eixo $x$: o $x$ fica, o $y$ troca de sinal
a + 1 = 4 | os dois pontos são o mesmo, então os $x$ são iguais
a = 3 | passe o 1 subtraindo
-b = 7 | os $y$ também são iguais
b = -7 | troque o sinal dos dois lados
```

Confira: o ponto $(4, -7)$ refletido dá $(4, 7)$, que é $(3 + 1,\; 7)$.

O desenho deu a pista, e a pista virou uma equação. Esse movimento se repete o módulo inteiro.

## Treine

**1.** Em que quadrante está $(-4, 7)$?

> [!resposta] Ver a resposta
>
> O $x$ é $-4$, negativo: o ponto está à **esquerda**.
>
> O $y$ é $7$, positivo: está **em cima**.
>
> Esquerda e em cima é o **segundo** quadrante.

**2.** Qual é o reflexo de $(5, -1)$ no eixo $x$?

> [!resposta] Ver a resposta
>
> Espelho no eixo $x$: o $x$ fica, o $y$ troca de sinal.
>
> $$
> (5, -1) \to (5, -(-1)) = (5, 1)
> $$
>
> O reflexo é **$(5, 1)$**.

**3.** O ponto $(6,\; 2m + 8)$ está no eixo $x$. Quanto vale $m$?

> [!resposta] Ver a resposta
>
> No eixo $x$, o $y$ é zero: $2m + 8 = 0$.
>
> Passe o 8: $2m = -8$.
>
> Divida por 2: **$m = -4$**.
>
> Confira: $2 \cdot (-4) + 8 = 0$.
