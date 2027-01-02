> [!definicao]
>
> Uma **relação** de $A$ para $B$ é um **subconjunto de $A \times B$**: uma lista de pares $(a, b)$ que “combinam”. Escreve-se $a\,R\,b$.

> [!analogia] Quem segue quem
>
> Em uma rede social, pense em todos os pares possíveis de pessoas. Alguns existem: Ana segue Beto. Outros, não. A lista dos “segue” **é** a relação. Não precisa ter lógica, nem ser justa: Beto pode não seguir Ana de volta.

```figura
titulo: “É divisor de”, de três jeitos
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
passo: Com setas
seta verde: 2.42 4.6 7.54 4.6
seta verde: 2.4 4.48 7.56 2.93
seta verde: 2.36 4.38 7.6 1.24
seta verde: 2.4 2.92 7.56 4.47
seta verde: 2.42 2.8 7.54 2.8
seta verde: 2.42 1 7.54 1
disco verde: 2 4.6 0.42 | 2
disco verde: 2 2.8 0.42 | 4
disco verde: 2 1 0.42 | 3
disco ambar: 8 4.6 0.42 | 4
disco ambar: 8 2.8 0.42 | 8
disco ambar: 8 1 0.42 | 6
passo: Com uma tabela de sim (1) e não (0)
texto ambar: 4.4 4.8 | 4
texto ambar: 6 4.8 | 8
texto ambar: 7.6 4.8 | 6
texto verde: 2.8 3.7 | 2
texto verde: 2.8 2.5 | 4
texto verde: 2.8 1.3 | 3
retangulo verde: 3.6 3.1 1.6 1.2
texto verde: 4.4 3.7 | 1
retangulo verde: 5.2 3.1 1.6 1.2
texto verde: 6 3.7 | 1
retangulo verde: 6.8 3.1 1.6 1.2
texto verde: 7.6 3.7 | 1
retangulo verde: 3.6 1.9 1.6 1.2
texto verde: 4.4 2.5 | 1
retangulo verde: 5.2 1.9 1.6 1.2
texto verde: 6 2.5 | 1
retangulo neutro: 6.8 1.9 1.6 1.2
texto neutro: 7.6 2.5 | 0
retangulo neutro: 3.6 0.7 1.6 1.2
texto neutro: 4.4 1.3 | 0
retangulo neutro: 5.2 0.7 1.6 1.2
texto neutro: 6 1.3 | 0
retangulo verde: 6.8 0.7 1.6 1.2
texto verde: 7.6 1.3 | 1
```

```conta
Montar a relação, linha por linha
2:\; 4 \div 2 = 2,\; 8 \div 2 = 4,\; 6 \div 2 = 3 | as três são exatas: três pares
4:\; 4 \div 4 = 1,\; 8 \div 4 = 2 | duas exatas; $6 \div 4$ deixa resto
3:\; 6 \div 3 = 2 | só esta; 4 e 8 deixam resto
3 + 2 + 1 = 6 \text{ pares} | de $3 \cdot 3 = 9$ possíveis
```

A lista de pares: $(2, 4), (2, 8), (2, 6), (4, 4), (4, 8), (3, 6)$.

## Relações que você já conhece

| Relação | Exemplo |
| --- | --- |
| Menor que | $3 < 7$ |
| Igual a | $5 = 5$ |
| Divide | $4 \mid 12$ |
| É irmão de | Ana e Leo |
| Mora em | Bia e Recife |

O sinal $<$ é uma relação: a lista infinita de todos os pares em que o primeiro é menor.

## Em um conjunto só

Quando $A = B$, dizemos relação **em** $A$. “É amigo de”, “é mais alto que”: gente com gente. O desenho com setas vira um [grafo dirigido](/conceitos/grafos-dirigidos).

## Quantas existem?

Com $m$ e $n$ elementos, há $mn$ pares possíveis. Cada um entra ou não: $2^{mn}$ relações. Em um conjunto de 3 pessoas, $2^9 = 512$ jeitos de “seguir”.

```conta
De onde vem $2^{mn}$
A = \{1, 2\}, \quad B = \{x\} | um caso pequeno: $2 \cdot 1 = 2$ pares possíveis
(1, x):\; \text{entra ou não} | 2 escolhas
(2, x):\; \text{entra ou não} | mais 2 escolhas
2 \cdot 2 = 2^2 = 4 | as relações: nenhum par, só o primeiro, só o segundo, os dois
```

## Relação e função

Uma [função](/conceitos/o-que-e-uma-funcao-matematica) é uma relação **exigente**: cada $a$ tem exatamente **uma** seta saindo. “É mãe biológica de alguém” sai com várias setas; “tem como mãe biológica” sai com uma só: essa é função.

> [!sim] Inverter
>
> Vire todas as setas e você tem a **relação inversa**: “segue” vira “é seguido por”, $<$ vira $>$.

## Treine

**1.** Escreva os pares de “$a + b = 4$” com $a, b \in \{1, 2, 3\}$.

> [!resposta] Ver a resposta
>
> $a = 1$ pede $b = 3$. $a = 2$ pede $b = 2$. $a = 3$ pede $b = 1$.
>
> **$(1, 3), (2, 2), (3, 1)$**

**2.** Quantas relações há de um conjunto de 2 em um de 3?

> [!resposta] Ver a resposta
>
> Pares possíveis: $2 \cdot 3 = 6$. Cada um entra ou não: $2^6 =$ **$64$**.

**3.** “$x^2 = y$” é função de $x$? E “$x = y^2$”?

> [!resposta] Ver a resposta
>
> A primeira **sim**. A segunda **não**: $x = 4$ teria $y = 2$ e $y = -2$.
