> [!analogia] A receita ao contrário
>
> Fazer um bolo é seguir a receita: tanto de farinha, tanto de ovo. Um sistema linear é provar o bolo pronto e **descobrir a receita**. As colunas são os ingredientes, o lado direito é o bolo, e as letras são as quantidades que você procura.

```figura
titulo: Mistura de duas setas
plano: -1 7 -2 5
altura: igual
controle: a 0 3 1 0.5
leitura: {a} da verde e 1 da âmbar: ({2*a+1}, {a-1})
seta verde: 0 0 2*a a
seta ambar: 2*a a 2*a+1 a-1
seta lilas: 0 0 2*a+1 a-1
```

## Fácil

**1.** A conta de luz é R\$ 0,90 por kWh, sem taxa fixa. O dobro do consumo dá o dobro da conta? E com uma taxa fixa de R\$ 20?

> [!resposta] Ver a resolução
>
> Sem taxa: **sim**, é linear.
>
> Com taxa, não: 100 kWh dão 110, e 200 kWh dão 200.

**2.** Calcule $4(2, -1) + (-3, 5)$.

> [!resposta] Ver a resolução
>
> $(8, -4) + (-3, 5) = (5, 1)$

**3.** Escalar, vetor ou matriz: a temperatura agora; as notas de 30 alunos em 4 provas; a posição no GPS?

> [!resposta] Ver a resolução
>
> **Escalar** (um número), **matriz** ($30 \times 4$) e **vetor** (dois números em ordem).

**4.** $(3, 1)$ resolve $x - 2y = 1$ e $2x + y = 7$?

> [!resposta] Ver a resolução
>
> $3 - 2 = 1$ e $6 + 1 = 7$. **Sim**, nas duas.

**5.** $x^2 + y = 3$ é uma equação linear? E $\frac{x}{2} + 5y = 3$?

> [!resposta] Ver a resolução
>
> A primeira **não**: a letra está ao quadrado.
>
> A segunda **sim**: $\frac{x}{2}$ é $x$ vezes $0,5$.

## Médio

**6.** Escreva $(7, 1)$ como mistura de $(1, 1)$ e $(2, -1)$.

> [!resposta] Ver a resolução
>
> $a + 2b = 7$ e $a - b = 1$.
>
> Subtraia: $3b = 6$, então $b = 2$ e $a = 3$.

**7.** Escreva a matriz aumentada de $x - z = 4$, $\ 2y + z = 1$, $\ x + y = 0$.

> [!resposta] Ver a resolução
>
> Letra que falta vira zero: $\left(\begin{array}{rrr|r} 1 & 0 & -1 & 4 \\ 0 & 2 & 1 & 1 \\ 1 & 1 & 0 & 0 \end{array}\right)$

**8.** Que sistema é $\left(\begin{array}{rr|r} 1 & 3 & 5 \\ 0 & 2 & 4 \end{array}\right)$? Resolva.

> [!resposta] Ver a resolução
>
> $x + 3y = 5$ e $2y = 4$.
>
> De baixo para cima: $y = 2$ e $x = -1$.

**9.** Um suco tem 20% de polpa, e outro, 50%. Quanto de cada para 1 litro com 30%?

> [!resposta] Ver a resolução
>
> $a + b = 1$ e $0,2a + 0,5b = 0,3$.
>
> Troque $a = 1 - b$: $0,3b = 0,1$.
>
> $b = \frac{1}{3}$ L e $a = \frac{2}{3}$ L.

**10.** Resolva $x\begin{pmatrix} 2 \\ 1 \end{pmatrix} + y\begin{pmatrix} -1 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \\ 5 \end{pmatrix}$. Que duas leituras isso tem?

> [!resposta] Ver a resolução
>
> $2x - y = 1$ e $x + y = 5$: some, $3x = 6$. $x = 2$ e $y = 3$.
>
> Leitura 1: duas **retas** que se cruzam em $(2, 3)$. Leitura 2: 2 da primeira seta mais 3 da segunda chegam em $(1, 5)$.

## Difícil

**11.** $(4, 1, 7)$ é mistura de $(1, 0, 2)$ e $(1, 1, 1)$?

> [!resposta] Ver a resolução
>
> A segunda casa diz $b = 1$. A primeira: $a = 3$.
>
> Confira a terceira: $2 \cdot 3 + 1 = 7$. **Sim.**

**12.** $f$ é linear, com $f(1, 0) = 3$ e $f(0, 1) = -2$. Quanto é $f(5, 4)$?

> [!resposta] Ver a resolução
>
> $(5, 4) = 5(1, 0) + 4(0, 1)$.
>
> $f = 5 \cdot 3 + 4 \cdot (-2) = 7$. Dois valores contam a função inteira.

**13.** Ana e Bia somam 30 anos; Bia e Caio, 40; Ana e Caio, 36. Que idade tem cada um?

> [!resposta] Ver a resolução
>
> Some as três: $2(A + B + C) = 106$, então o total é 53.
>
> Tire cada dupla: Caio 23, Ana 13, Bia 17.

**14.** Que valor de $c$ faz $(1, 2, c)$ ser mistura de $(1, 0, 1)$ e $(0, 1, 1)$?

> [!resposta] Ver a resolução
>
> As duas primeiras casas obrigam 1 da primeira e 2 da segunda.
>
> $c = 1 + 2 = 3$. As misturas formam o plano $z = x + y$.

**15.** Um galo custa 5 moedas, uma galinha, 3, e três pintinhos, 1. Compre 100 aves com 100 moedas, com pelo menos um galo.

> [!resposta] Ver a resolução
>
> $x + y + z = 100$ e $5x + 3y + \frac{z}{3} = 100$.
>
> Multiplique a segunda por 3 e tire a primeira: $7x + 4y = 100$.
>
> $x$ tem de ser múltiplo de 4: $(4, 18, 78)$, $(8, 11, 81)$ e $(12, 4, 84)$. Três respostas, de um problema chinês de 1.500 anos.

## Muito difícil

**16.** Que figura formam as misturas $a\vec{u} + b\vec{v}$ com $a, b \ge 0$ e $a + b = 1$? E com $0 \le a, b \le 1$?

> [!resposta] Ver a resolução
>
> A primeira: $\vec{v} + a(\vec{u} - \vec{v})$, com $a$ de 0 a 1. É o **segmento** entre as pontas.
>
> A segunda: some livremente até um de cada. É o **paralelogramo** cheio.

**17.** Escreva $(2, 3)$ como mistura de $(1, 0)$, $(0, 1)$ e $(1, 1)$. Quantos jeitos há? Qual usa menos no total, sem números negativos?

> [!resposta] Ver a resolução
>
> $(2 - t)(1, 0) + (3 - t)(0, 1) + t(1, 1)$: **infinitos**.
>
> O total é $5 - t$: quanto maior $t$, melhor. Sem negativos, $t$ vai até 2.
>
> $0$, $1$ e $2$: total 3. Escolher a melhor entre infinitas é o começo da otimização.

**18.** Uma foto de $2 \times 2$ tem pixels $a, b$ em cima e $c, d$ embaixo. As linhas somam 5 e 9; as colunas, 6 e 8. Dá para achar a foto? E sabendo que $a + d = 7$?

> [!resposta] Ver a resolução
>
> $b = 5 - a$, $c = 6 - a$, $d = 3 + a$: sobra uma letra livre. **Não dá.**
>
> Com a diagonal: $3 + 2a = 7$, então $a = 2$, $b = 3$, $c = 4$, $d = 5$.
>
> É assim que a tomografia funciona: soma em várias direções até o sistema ter uma resposta só.

**19.** Em um quadrado mágico $3 \times 3$, linhas, colunas e diagonais somam $S$. Mostre que o centro é $\frac{S}{3}$.

> [!resposta] Ver a resolução
>
> Some a linha do meio, a coluna do meio e as duas diagonais: $4S$.
>
> Cada casa aparece uma vez, e o centro, **quatro** vezes. Então $4S = 3S + 3e$ (as nove casas somam $3S$).
>
> $e = \frac{S}{3}$. Quatro linhas de um sistema enorme bastaram.

**20.** Quatro lâmpadas em fila estão apagadas. Apertar uma muda ela **e** as vizinhas. Que botões acendem todas?

> [!resposta] Ver a resolução
>
> Apertar duas vezes não faz nada: cada botão vale 0 ou 1, e $1 + 1 = 0$.
>
> $p_1 + p_2 = 1$; $\ p_1 + p_2 + p_3 = 1$; $\ p_2 + p_3 + p_4 = 1$; $\ p_3 + p_4 = 1$.
>
> As duas primeiras: $p_3 = 0$. As duas últimas: $p_2 = 0$. Sobram $p_1 = p_4 = 1$.
>
> Aperte a **primeira e a última**.

## Errou algum? Volte aqui

- **1 e 5:** [Por que estudar álgebra linear](/conceitos/por-que-estudar-algebra-linear)
- **3:** [Escalares, vetores, matrizes e tensores](/conceitos/escalares-vetores-matrizes-e-tensores)
- **2, 6, 11, 12, 14, 16 e 17:** [Combinação linear](/conceitos/combinacao-linear)
- **18:** [Onde aparece: gráficos, busca e IA](/conceitos/onde-aparece-a-algebra-linear)
- **4, 9, 13, 15, 19 e 20:** [O que é um sistema linear](/conceitos/o-que-e-um-sistema-linear)
- **7, 8 e 10:** [Escrever um sistema como matriz](/conceitos/sistema-como-matriz)
