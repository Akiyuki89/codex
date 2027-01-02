> [!definicao]
>
> Uma **porta lógica** é uma peça de circuito que recebe bits (0 ou 1) e devolve um bit, seguindo um conectivo: **E** (AND), **OU** (OR), **NÃO** (NOT), **OU exclusivo** (XOR), **NÃO-E** (NAND).

> [!analogia] Blocos de montar
>
> Uma peça sozinha não é nada. Com milhares, você faz um castelo. A porta lógica é a pecinha mais simples que existe: olha dois fios e decide um. Junte algumas, e você tem uma soma. Junte bilhões, e você tem um celular.

```figura
titulo: O meio somador soma dois bits
plano: 0 10 0 6
altura: 260
eixos: nenhum
texto neutro: 0.5 4.8 | A
texto neutro: 0.5 3.8 | B
segmento neutro: 0.9 4.8 4 4.8
segmento neutro: 0.9 3.8 4 3.8
retangulo verde: 4 3.3 2.4 2 | XOR
segmento verde: 6.4 4.3 7.6 4.3
texto verde: 8.7 4.3 | soma
segmento neutro: 2.6 4.8 2.6 1.8
segmento neutro: 1.8 3.8 1.8 0.9
segmento neutro: 2.6 1.8 4 1.8
segmento neutro: 1.8 0.9 4 0.9
retangulo ambar: 4 0.4 2.4 2 | AND
segmento ambar: 6.4 1.4 7.6 1.4
texto ambar: 8.7 1.4 | vai um
ponto neutro: 2.6 4.8
ponto neutro: 1.8 3.8
```

## A tabela de todas

$$
\begin{array}{cc|cccc} A & B & \text{AND} & \text{OR} & \text{XOR} & \text{NAND} \\ \hline 0 & 0 & 0 & 0 & 0 & 1 \\ 0 & 1 & 0 & 1 & 1 & 1 \\ 1 & 0 & 0 & 1 & 1 & 1 \\ 1 & 1 & 1 & 1 & 0 & 0 \end{array}
$$

## Somar com lógica

Somar dois bits: $0 + 0 = 0$, $0 + 1 = 1$, $1 + 0 = 1$ e $1 + 1 = 10$ (dois, em binário).

Olhe os dois algarismos do resultado:

- O da direita é 1 quando os bits são **diferentes**: é o **XOR**.
- O “vai um” é 1 quando os dois são 1: é o **AND**.

Duas portas, e o circuito sabe somar. Ele se chama **meio somador**.

## Com o “vai um” que chega

Na coluna seguinte há três bits: $A$, $B$ e o que veio, $C$. O **somador completo** usa dois meios somadores:

- soma $= A \oplus B \oplus C$
- vai um: quando pelo menos dois são 1

$$
\begin{array}{ccc|cc} A & B & C & \text{soma} & \text{vai um} \\ \hline 0 & 0 & 0 & 0 & 0 \\ 0 & 0 & 1 & 1 & 0 \\ 0 & 1 & 0 & 1 & 0 \\ 0 & 1 & 1 & 0 & 1 \\ 1 & 0 & 0 & 1 & 0 \\ 1 & 0 & 1 & 0 & 1 \\ 1 & 1 & 0 & 0 & 1 \\ 1 & 1 & 1 & 1 & 1 \end{array}
$$

**Somar $3 + 1$ em binário: $11 + 01$.**

```conta
Da direita para a esquerda
1 + 1:\; \text{soma } 1 \oplus 1 = 0 | coluna da direita: os bits são iguais
\text{vai um } 1 \cdot 1 = 1 | os dois são 1: sobe um para a próxima coluna
1 + 0 + \ambar{1}:\; \text{soma } 1 \oplus 0 \oplus 1 = 0 | próxima coluna, com o que veio
\text{vai um} = 1 | dois dos três são 1
11 + 01 = 100 | em decimal: $3 + 1 = 4$ ✓
```

Ponha 64 em fila, cada um passando o seu “vai um” adiante, e você tem a soma de um computador atual.

## A porta que faz todas

A **NAND** é o “não” do “e”. Só com ela:

- NÃO: $\overline{A \cdot A} = \overline{A}$
- E: NAND seguida de NÃO
- OU: $\overline{\overline{A} \cdot \overline{B}} = A + B$, por De Morgan

```conta
As três, com contas
\overline{A \cdot A} = \overline{A} | NÃO: ligue o mesmo fio nas duas entradas; $A \cdot A = A$
\overline{\overline{A \cdot B}} = A \cdot B | E: um NÃO depois da NAND desfaz a barra
\overline{\overline{A} \cdot \overline{B}} = \overline{\overline{A}} + \overline{\overline{B}} | OU: De Morgan troca o produto pela soma
= A + B | duas barras se cancelam
A = 1, B = 0:\; \overline{0 \cdot 1} = \overline{0} = 1 | testando o OU em um caso: $1 + 0 = 1$ ✓
```

Uma fábrica que saiba fazer **uma** peça consegue fazer qualquer circuito.

> [!sim] De onde vêm as peças
>
> Cada porta é feita de alguns transistores, que são interruptores ligados e desligados por eletricidade. O “V ou F” da lógica virou “tem corrente ou não tem”.

## Treine

**1.** $A = 1$ e $B = 0$. Quanto dá $A$ NAND $B$?

> [!resposta] Ver a resposta
>
> $\overline{1 \cdot 0} = \overline{0} = 1$

**2.** Um alarme toca se a porta abrir **e** o alarme estiver armado. Que porta?

> [!resposta] Ver a resposta
>
> **AND**

**3.** No somador completo, $A = 1$, $B = 1$, $C = 1$. Quais as saídas?

> [!resposta] Ver a resposta
>
> Soma: $1 \oplus 1 \oplus 1 = 0 \oplus 1 = 1$.
>
> Vai um: pelo menos dois são 1, então **1**.
>
> Em binário, $1 + 1 + 1 = 11$, que é 3.
