> [!definicao]
>
> A **interseção** de duas retas é o ponto $(x, y)$ que está **nas duas**. Então ele tem de obedecer às duas equações ao mesmo tempo: é a solução de um [sistema](/conceitos/sistemas-de-equacoes).

> [!analogia] Quando os planos empatam
>
> O plano A custa 20 reais mais 1 por hora. O B custa 5 mais 4 por hora. Para pouco uso, B ganha. Para muito uso, A ganha. Em algum ponto eles **empatam**: mesma quantidade de horas, mesmo preço. No gráfico, é onde as retas se cruzam, e é ali que a sua escolha muda.

```figura
titulo: Onde os dois planos empatam
plano: -0.6 11 -3 46
altura: 280
passo: Plano A: 20 reais mais 1 por hora.
curva verde: 20+x 0 11 | A @ 10.3 34
passo: Plano B: 5 reais mais 4 por hora.
curva verde: 20+x 0 11 | A @ 10.3 34
curva lilas: 5+4*x 0 11 | B @ 9.2 45
passo: Empate em 5 horas: 25 reais nos dois.
curva verde: 20+x 0 11 | A @ 10.3 34
curva lilas: 5+4*x 0 11 | B @ 9.2 45
tracejado neutro: 5 0 5 25
ponto ambar: 5 25 | (5, 25) @ 3.8 28
```

## Igualar

**$y = x + 20$ e $y = 4x + 5$.**

### 1. Os y são iguais

$x + 20 = 4x + 5$

### 2. Junte

$15 = 3x$

### 3. Ache x

$x = 5$

### 4. Ache y

$y = 5 + 20 = 25$

Teste na outra: $4 \cdot 5 + 5 = 25$. Certo.

> [!nao] Falta o y
>
> A resposta é um **ponto**, com dois números. Muita gente acha $x = 5$, comemora e entrega pela metade.

## Com a forma geral

**$2x + 3y = 13$ e $5x - y = 7$.**

```conta
Isolar e substituir
y = 5x - 7 | na segunda, o $y$ já está quase sozinho
2x + 3(5x - 7) = 13 | ponha esse $y$ na primeira, com parênteses
2x + 15x - 21 = 13 | o 3 multiplica os dois de dentro
17x = 34 | junte os $x$ e passe o $-21$
x = 2 | divida por 17
y = 5 \cdot 2 - 7 = 3 | volte para achar o $y$: o ponto é $(2, 3)$
```

Outra opção é somar as duas de um jeito que o $y$ suma:

```conta
Somar para sumir o $y$
15x - 3y = 21 | a segunda equação, vezes 3
2x + 3y = 13 | a primeira, como está
17x = 34 | some as duas: $-3y$ cancela com $+3y$
x = 2 | o mesmo $x$
```

Escolha o caminho com menos fração.

## Os três finais possíveis

| O que sobra na conta | As retas | Pontos comuns |
| --- | --- | --- |
| $x = $ um número | concorrentes | um |
| $0 = 5$, uma mentira | paralelas | nenhum |
| $0 = 0$, uma verdade | a mesma | infinitos |

```figura
titulo: Um, nenhum ou infinitos
plano: -4 4 -3 3
altura: igual
passo: Inclinações diferentes: sempre se cruzam, uma única vez.
curva verde: x-0.5
curva lilas: -0.5*x+1
ponto ambar: 1 0.5
passo: Mesma inclinação, alturas diferentes: nunca.
curva verde: 0.7*x+1
curva lilas: 0.7*x-1
passo: Mesma reta escrita de dois jeitos: em todo lugar.
curva verde: 0.7*x+0.5
```

> [!sim] Olhe as inclinações antes
>
> Se os $m$ são diferentes, há exatamente **um** cruzamento, nem que seja a dez quilômetros daqui. Retas não se cruzam duas vezes.

## Uma fórmula pronta

Para $a_1 x + b_1 y = c_1$ e $a_2 x + b_2 y = c_2$, com $D = a_1 b_2 - a_2 b_1$:

$$
x = \frac{c_1 b_2 - c_2 b_1}{D} \qquad y = \frac{a_1 c_2 - a_2 c_1}{D}
$$

```conta
De onde vem o $x$ da fórmula
a_1b_2\,x + b_1b_2\,y = c_1b_2 | a primeira equação, vezes $b_2$
a_2b_1\,x + b_1b_2\,y = c_2b_1 | a segunda, vezes $b_1$: agora o $y$ tem o mesmo número nas duas
(a_1b_2 - a_2b_1)\,x = c_1b_2 - c_2b_1 | subtraia: o $y$ some
x = \frac{c_1b_2 - c_2b_1}{D} | divida por $D$, se ele não for zero
```

O $y$ sai do mesmo jeito, multiplicando por $a_2$ e $a_1$ para sumir o $x$.

```conta
No exemplo: $2x + 3y = 13$ e $5x - y = 7$
D = 2 \cdot (-1) - 5 \cdot 3 = -17 | a conta em xis dos números das letras
x = \frac{13 \cdot (-1) - 7 \cdot 3}{-17} = \frac{-34}{-17} = 2 | em cima, os números sozinhos tomam o lugar dos $a$
y = \frac{2 \cdot 7 - 5 \cdot 13}{-17} = \frac{-51}{-17} = 3 | em cima, tomam o lugar dos $b$
```

Se $D = 0$, são paralelas ou iguais. É a [regra de Cramer](/conceitos/regra-de-cramer), e é o que o computador faz.

## Segmentos não são retas

Dois **segmentos** podem não se tocar, mesmo que as retas deles se cruzem mais adiante. Para saber, use a [forma paramétrica](/conceitos/equacoes-parametricas-da-reta) nos dois: o cruzamento só conta se **os dois** parâmetros ficarem entre 0 e 1.

```conta
De $(0, 0)$ a $(2, 2)$ e de $(0, 6)$ a $(6, 0)$
(2t,\; 2t) | o primeiro segmento, com $t$ de 0 a 1
(6s,\; 6 - 6s) | o segundo, com $s$ de 0 a 1
2t = 6s \quad\text{e}\quad 2t = 6 - 6s | iguale os $x$ e os $y$
6s = 6 - 6s \;\Rightarrow\; s = 0,5 | os dois lados valem $2t$; então $12s = 6$
2t = 3 \;\Rightarrow\; t = 1,5 | passou de 1: o cruzamento fica **fora** do primeiro segmento
```

As retas se cruzam em $(3, 3)$, mas o primeiro segmento para em $(2, 2)$. Não se tocam.

> [!atencao] Cruzamento de lado
>
> Retas quase paralelas se cruzam muito longe, e um errinho de medida joga o ponto para outro bairro. Sistemas assim se chamam **mal condicionados**.

## Treine

**1.** $y = 2x - 1$ e $y = -x + 8$.

> [!resposta] Ver a resposta
>
> Iguale: $2x - 1 = -x + 8$.
>
> $3x = 9$, então $x = 3$.
>
> $y = 2 \cdot 3 - 1 = 5$. Na outra: $-3 + 8 = 5$.
>
> Em **$(3, 5)$**.

**2.** $x + y = 10$ e $x - y = 4$.

> [!resposta] Ver a resposta
>
> Some as duas: $2x = 14$, então $x = 7$.
>
> Na primeira: $7 + y = 10$, então $y = 3$.
>
> Em **$(7, 3)$**. Na segunda: $7 - 3 = 4$.

**3.** $y = 3x + 2$ e $6x - 2y = 1$.

> [!resposta] Ver a resposta
>
> Ponha $y = 3x + 2$ na segunda: $6x - 2(3x + 2) = 1$.
>
> $6x - 6x - 4 = 1$, e sobra $-4 = 1$.
>
> Mentira: são **paralelas**, sem ponto comum.
