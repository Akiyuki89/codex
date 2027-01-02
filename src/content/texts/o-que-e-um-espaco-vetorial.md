> [!definicao]
>
> Um **espaço vetorial** é um conjunto de objetos que podem ser **somados** entre si e **multiplicados por números**, com o resultado sempre **dentro** do próprio conjunto. Os objetos se chamam **vetores**, sejam setas ou não.

> [!analogia] O jogo de Lego
>
> Junte duas peças de Lego: o resultado ainda é Lego. Repita dez vezes: ainda é Lego. Você nunca, juntando Lego, obtém uma cadeira de madeira. Um mundo fechado nas próprias regras. No espaço vetorial, as jogadas são duas, somar e esticar, e por mais que você jogue, **não sai do tabuleiro**.

```figura
titulo: Fica dentro ou escapa?
plano: -4.4 5 -2.4 4.4
altura: igual
passo: O plano inteiro: some quaisquer duas setas e continua no plano.
retangulo verde: -4 -2 8.6 6
seta lilas: 0 0 2 1
seta lilas: 0 0 1 2
seta ambar: 0 0 3 3
passo: Só o primeiro quadrante: a soma fica dentro…
retangulo verde: 0 0 4.6 4
seta lilas: 0 0 2 1
seta lilas: 0 0 1 2
seta ambar: 0 0 3 3
passo: …mas multiplicar por −1 escapa. Não é espaço vetorial.
retangulo verde: 0 0 4.6 4
seta lilas: 0 0 2 1
seta erro: 0 0 -2 -1
```

## Os mais conhecidos

| Espaço | O que mora nele |
| --- | --- |
| $\mathbb{R}^2$ | pares: o plano |
| $\mathbb{R}^3$ | trios: o espaço |
| $\mathbb{R}^n$ | listas de $n$ números |

$\mathbb{R}^{100}$ não se desenha, e não faz mal. Um vetor dele é uma lista de 100 números, e somar duas listas é somar casa com casa. As contas não percebem que você não está enxergando.

## O teste rápido

Um conjunto de vetores só pode ser espaço vetorial se passar em três perguntas:

1. O **zero** está lá?
2. A **soma** de dois quaisquer está lá?
3. Um **múltiplo** qualquer, inclusive negativo, está lá?

## Testar alguns

**Os pares com $x + y = 0$.** Comece com números: $(1, -1) + (3, -3) = (4, -4)$, e $4 - 4 = 0$. Um exemplo que funciona ainda não prova. Com letras, vale para todos:

```conta
Os pares com $x + y = 0$ passam no teste
0 + 0 = 0 | o **zero** $(0, 0)$ está lá
x_1 + y_1 = 0 \quad x_2 + y_2 = 0 | pegue dois pares quaisquer do conjunto
(x_1 + x_2) + (y_1 + y_2) | a conta do par **somado**, $(x_1 + x_2,\; y_1 + y_2)$
= (x_1 + y_1) + (x_2 + y_2) = 0 + 0 = 0 | troque a ordem: a soma continua dentro
kx_1 + ky_1 = k(x_1 + y_1) = k \cdot 0 = 0 | o **múltiplo** também continua dentro
```

**É** espaço vetorial: uma reta pela origem.

**Os pares com $x + y = 1$.** Aqui a mesma conta quebra:

```conta
Os pares com $x + y = 1$ não passam
0 + 0 = 0 \neq 1 | o zero não está lá: já reprovou
(1, 0) + (0, 1) = (1, 1) | dois pares do conjunto, somados
1 + 1 = 2 \neq 1 | a soma também escapou
```

**Não é.** A primeira linha já bastava para reprovar.

**Os pares de números inteiros.** Zero: sim. Soma: sim. Vezes $\frac{1}{2}$: $(1, 1)$ vira $(0,5;\; 0,5)$, que não é inteiro. **Não é.**

**As matrizes $2 \times 2$.** Zero: a nula. Soma e múltiplo: continuam $2 \times 2$, como em $2\begin{pmatrix} 1 & 0 \\ 3 & 1 \end{pmatrix} + \begin{pmatrix} 0 & 5 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 5 \\ 7 & 3 \end{pmatrix}$. **É!** Matrizes também são “vetores”, neste sentido.

> [!nao] O zero reprova depressa
>
> Uma reta ou um plano que **não passa pela origem** nunca é espaço vetorial. É a primeira coisa a olhar.

## Por que inventar isso?

Porque a mesma prova serve para tudo. Setas, polinômios, sons, imagens, soluções de equações: se passam no teste, **todo** resultado da álgebra linear vale para eles. Você aprende uma vez, com setas desenhadas, e usa em lugares que nunca imaginou.

```figura
titulo: Somar sons é somar vetores
plano: -0.4 12.8 -3.4 3.4
altura: 260
eixos: x
controle: a -1.5 1.5 1 0.25
controle: b -1.5 1.5 0.5 0.25
leitura: {a}·(som grave) + {b}·(som agudo)
curva neutro: sen(x)
curva lilas: sen(3*x)
curva verde: a*sen(x)+b*sen(3*x)
```

Duas ondas somadas dão outra onda. Uma onda com o dobro da altura ainda é onda. O conjunto dos sons é um espaço vetorial, e a mesa de mixagem faz [combinações lineares](/conceitos/combinacao-linear).

```conta
Misturar dois sons, medidos em quatro instantes
\vec{v} = (0, 4, 0, -4) | a voz: a altura da onda em cada instante
\vec{g} = (2, 2, -2, -2) | o violão, nos mesmos instantes
1\,\vec{v} + 0,5\,\vec{g} | voz inteira, violão pela metade
= (0, 4, 0, -4) + (1, 1, -1, -1) | estique o violão primeiro
= (1, 5, -1, -5) | some instante por instante: é o som que sai da caixa
```

## Números, quais números?

Aqui os números que multiplicam são os **reais**. Podem ser também os [complexos](/conceitos/numeros-complexos), e em criptografia são só o 0 e o 1. A lista de regras é a mesma. Esses números se chamam **escalares**.

> [!atencao] O menor de todos
>
> O conjunto que só tem o zero, $\{\vec{0}\}$, é um espaço vetorial. Somar zero com zero dá zero. Sem graça, e legítimo.

## Treine

**1.** Os pares com $y = 3x$ formam espaço vetorial?

> [!resposta] Ver a resposta
>
> Zero: $0 = 3 \cdot 0$, está lá.
>
> Soma: se $y_1 = 3x_1$ e $y_2 = 3x_2$, então $y_1 + y_2 = 3(x_1 + x_2)$. Múltiplo: $ky_1 = 3(kx_1)$.
>
> **Sim**: reta pela origem.

**2.** E os com $y = x^2$?

> [!resposta] Ver a resposta
>
> $(1, 1)$ e $(2, 4)$ estão lá, porque $1 = 1^2$ e $4 = 2^2$.
>
> A soma é $(3, 5)$. Ela precisaria de $y = 3^2 = 9$, e tem 5.
>
> **Não** é: a soma escapou.

**3.** As listas de 5 números com o segundo igual a zero?

> [!resposta] Ver a resposta
>
> A lista nula tem o segundo igual a zero.
>
> Soma: o segundo dá $0 + 0 = 0$. Múltiplo: $k \cdot 0 = 0$.
>
> **Sim.**
