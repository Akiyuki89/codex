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

**$2x + 3y = 13$ e $5x - y = 7$.** Da segunda, $y = 5x - 7$. Ponha na primeira:

$$
2x + 3(5x - 7) = 13 \quad\Rightarrow\quad 17x = 34 \quad\Rightarrow\quad x = 2,\; y = 3
$$

Outra opção é multiplicar a segunda por 3 e somar, para o $y$ sumir. Escolha o caminho com menos fração.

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

No exemplo, $D = 2 \cdot (-1) - 5 \cdot 3 = -17$ e $x = \frac{-13 - 21}{-17} = 2$. Se $D = 0$, são paralelas ou iguais. É a [regra de Cramer](/conceitos/regra-de-cramer), e é o que o computador faz.

## Segmentos não são retas

Dois **segmentos** podem não se tocar, mesmo que as retas deles se cruzem mais adiante. Para saber, use a [forma paramétrica](/conceitos/equacoes-parametricas-da-reta) nos dois: o cruzamento só conta se **os dois** parâmetros ficarem entre 0 e 1.

> [!atencao] Cruzamento de lado
>
> Retas quase paralelas se cruzam muito longe, e um errinho de medida joga o ponto para outro bairro. Sistemas assim se chamam **mal condicionados**.

## Treine

**1.** $y = 2x - 1$ e $y = -x + 8$.

> [!resposta] Ver a resposta
>
> $3x = 9$: em $(3, 5)$.

**2.** $x + y = 10$ e $x - y = 4$.

> [!resposta] Ver a resposta
>
> Somando, $2x = 14$: em $(7, 3)$.

**3.** $y = 3x + 2$ e $6x - 2y = 1$.

> [!resposta] Ver a resposta
>
> $6x - 6x - 4 = 1$, ou $-4 = 1$. Mentira: **paralelas**.
